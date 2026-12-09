#!/usr/bin/env python3
"""
Privacy-safe iCal availability sync for Casa Calmaris Goleta.

Reads Airbnb / Vrbo / extra iCal feed URLs strictly from environment variables,
expands VEVENT blocks into half-open overnight date strings [DTSTART, DTEND),
strips all reservation PII, and writes data/availability.json.
"""

from __future__ import annotations

import json
import os
import re
import sys
import urllib.error
import urllib.request
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Callable, Dict, Iterable, List, Optional, Set, Tuple

DEFAULT_OUTPUT_PATH = Path(__file__).resolve().parent.parent / "data" / "availability.json"
USER_AGENT = "CasaCalmarisGoleta-iCalSync/1.0 (+https://gaurav811.github.io/casa-calmaris-goleta/)"
DEFAULT_TIMEOUT_SECONDS = 25
LOOKBACK_DAYS = 1
LOOKAHEAD_DAYS = 540

_ICAL_DATE_RE = re.compile(r"^(\d{4})(\d{2})(\d{2})(?:T\d{6}Z?)?$")


def unfold_ical_lines(raw_text: str) -> List[str]:
    """Unfold RFC 5545 folded lines (CRLF/LF followed by single space or tab)."""
    normalized = raw_text.replace("\r\n", "\n").replace("\r", "\n")
    unfolded_lines: List[str] = []
    for line in normalized.split("\n"):
        if line.startswith((" ", "\t")) and unfolded_lines:
            unfolded_lines[-1] += line[1:]
        else:
            unfolded_lines.append(line)
    return unfolded_lines


def parse_ical_date(value: str) -> Optional[date]:
    """Parse an iCal date or datetime property value into a calendar date."""
    cleaned = value.strip()
    match = _ICAL_DATE_RE.match(cleaned)
    if not match:
        return None
    year, month, day = int(match.group(1)), int(match.group(2)), int(match.group(3))
    try:
        return date(year, month, day)
    except ValueError:
        return None


def parse_ical_events(
    raw_ics: str,
    window_start: Optional[date] = None,
    window_end: Optional[date] = None,
) -> Set[str]:
    """
    Parse VEVENT blocks from an iCalendar string and return occupied night dates (YYYY-MM-DD).

    Uses half-open overnight semantics [DTSTART, DTEND) so checkout day DTEND is not
    marked as an occupied night and stays open for same-day turnover check-in.
    """
    lines = unfold_ical_lines(raw_ics)
    occupied: Set[str] = set()
    in_event = False
    event_props: Dict[str, str] = {}

    def flush_event(props: Dict[str, str]) -> None:
        status = props.get("STATUS", "").strip().upper()
        if status == "CANCELLED":
            return
        dtstart_raw = props.get("DTSTART")
        if not dtstart_raw:
            return
        start_d = parse_ical_date(dtstart_raw)
        if start_d is None:
            return

        dtend_raw = props.get("DTEND")
        end_d = parse_ical_date(dtend_raw) if dtend_raw else None

        if end_d is None or end_d <= start_d:
            nights = [start_d]
        else:
            nights = []
            cur = start_d
            while cur < end_d:
                nights.append(cur)
                cur += timedelta(days=1)

        for night in nights:
            if window_start is not None and night < window_start:
                continue
            if window_end is not None and night > window_end:
                continue
            occupied.add(night.isoformat())

    for line in lines:
        stripped = line.strip()
        if stripped == "BEGIN:VEVENT":
            in_event = True
            event_props = {}
            continue
        if stripped == "END:VEVENT":
            if in_event:
                flush_event(event_props)
            in_event = False
            event_props = {}
            continue
        if not in_event or ":" not in line:
            continue

        prop_part, prop_val = line.split(":", 1)
        prop_name = prop_part.split(";", 1)[0].strip().upper()
        # Only capture date/status fields; discard SUMMARY, DESCRIPTION, UID, ATTENDEE, etc.
        if prop_name in ("DTSTART", "DTEND", "STATUS"):
            event_props[prop_name] = prop_val.strip()

    return occupied


def fetch_ical_feed(url: str, timeout: int = DEFAULT_TIMEOUT_SECONDS) -> str:
    """Fetch an iCalendar feed URL over HTTPS/HTTP."""
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": USER_AGENT,
            "Accept": "text/calendar, text/plain;q=0.9, */*;q=0.8",
        },
    )
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        charset = resp.headers.get_content_charset() or "utf-8"
        return resp.read().decode(charset, errors="replace")


def collect_configured_feeds(env: Optional[Dict[str, str]] = None) -> List[Tuple[str, str]]:
    """Return ordered list of (source_label, url) pairs from environment variables."""
    source_env = env if env is not None else os.environ
    feeds: List[Tuple[str, str]] = []

    airbnb_url = source_env.get("AIRBNB_ICAL_URL", "").strip()
    if airbnb_url:
        feeds.append(("airbnb", airbnb_url))

    vrbo_url = source_env.get("VRBO_ICAL_URL", "").strip()
    if vrbo_url:
        feeds.append(("vrbo", vrbo_url))

    extra_raw = source_env.get("EXTRA_ICAL_URLS", "").strip()
    if extra_raw:
        for idx, item in enumerate(extra_raw.split(","), start=1):
            cleaned = item.strip()
            if cleaned:
                feeds.append((f"extra_{idx}", cleaned))

    return feeds


def load_cached_nights(
    output_path: Path,
    window_start: date,
    window_end: date,
) -> Set[str]:
    """Load previously saved bookedNights within the rolling window as a failure fallback."""
    if not output_path.exists():
        return set()
    try:
        payload = json.loads(output_path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return set()

    raw_nights = payload.get("bookedNights", [])
    if not isinstance(raw_nights, list):
        return set()

    valid: Set[str] = set()
    for item in raw_nights:
        if not isinstance(item, str):
            continue
        try:
            d = date.fromisoformat(item)
        except ValueError:
            continue
        if window_start <= d <= window_end:
            valid.add(d.isoformat())
    return valid


def sync_availability(
    output_path: Path = DEFAULT_OUTPUT_PATH,
    env: Optional[Dict[str, str]] = None,
    fetcher: Callable[[str], str] = fetch_ical_feed,
    now_utc: Optional[datetime] = None,
) -> Dict[str, object]:
    """
    Sync configured iCal feeds, merge occupied nights, strip PII, and write availability JSON.
    """
    current_dt = now_utc or datetime.now(timezone.utc)
    today = current_dt.date()
    window_start = today - timedelta(days=LOOKBACK_DAYS)
    window_end = today + timedelta(days=LOOKAHEAD_DAYS)
    last_synced_str = current_dt.strftime("%Y-%m-%dT%H:%M:%SZ")

    feeds = collect_configured_feeds(env=env)
    sources_configured = [label for label, _ in feeds]

    if not feeds:
        result: Dict[str, object] = {
            "bookedNights": [],
            "sourcesConfigured": [],
            "lastSynced": last_synced_str,
            "syncStatus": "awaiting_ical",
        }
        output_path.parent.mkdir(parents=True, exist_ok=True)
        output_path.write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
        return result

    cached_nights = load_cached_nights(output_path, window_start, window_end)
    merged_nights: Set[str] = set()
    failed_sources: List[str] = []
    succeeded_sources: List[str] = []

    for label, url in feeds:
        try:
            raw_ics = fetcher(url)
            if "BEGIN:VCALENDAR" not in raw_ics:
                raise ValueError(f"Feed {label} did not return a valid VCALENDAR payload")
            parsed = parse_ical_events(raw_ics, window_start=window_start, window_end=window_end)
            merged_nights.update(parsed)
            succeeded_sources.append(label)
        except (urllib.error.URLError, TimeoutError, ValueError, OSError):
            # Never log URL secrets; record only the non-sensitive source label
            failed_sources.append(label)

    if failed_sources:
        # Preserve cached nights if any feed failed transiently so booked dates aren't wiped
        merged_nights.update(cached_nights)
        sync_status = "degraded"
        sync_warning = (
            f"Temporary sync issue for {', '.join(failed_sources)}; "
            "displaying latest confirmed blocks."
        )
    else:
        sync_status = "live"
        sync_warning = None

    result = {
        "bookedNights": sorted(merged_nights),
        "sourcesConfigured": sources_configured,
        "lastSynced": last_synced_str,
        "syncStatus": sync_status,
    }
    if sync_warning:
        result["syncWarning"] = sync_warning

    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
    return result


def main(argv: Iterable[str] | None = None) -> int:
    args = list(argv if argv is not None else sys.argv[1:])
    output_path = Path(args[0]) if args else DEFAULT_OUTPUT_PATH
    payload = sync_availability(output_path=output_path)
    print(
        f"Synced availability: status={payload['syncStatus']}, "
        f"sources={payload['sourcesConfigured']}, "
        f"nights={len(payload['bookedNights'])}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
