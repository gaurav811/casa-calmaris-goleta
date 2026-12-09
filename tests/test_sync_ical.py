import json
import sys
import tempfile
import unittest
import urllib.error
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "scripts"))
import sync_ical  # noqa: E402


FIXED_NOW = datetime(2026, 12, 9, 8, 0, 0, tzinfo=timezone.utc)


class TestSyncIcal(unittest.TestCase):
    def test_turnover_day_and_date_formats(self):
        ics = "\r\n".join(
            [
                "BEGIN:VCALENDAR",
                "VERSION:2.0",
                "BEGIN:VEVENT",
                "DTSTART;VALUE=DATE:20261220",
                "DTEND;VALUE=DATE:20261223",
                "SUMMARY:Reserved - Jane Doe (HM12345)",
                "DESCRIPTION:Email: jane.doe@example.com Phone: 555-0199",
                "END:VEVENT",
                "BEGIN:VEVENT",
                "DTSTART;TZID=America/Los_Angeles:20261223T160000",
                "DTEND;TZID=America/Los_Angeles:20261225T110000",
                "SUMMARY:Back-to-back Vrbo Guest",
                "END:VEVENT",
                "BEGIN:VEVENT",
                "DTSTART:20261228T230000Z",
                "DTEND:20261230T180000Z",
                "SUMMARY:UTC timestamp booking",
                "END:VEVENT",
                "END:VCALENDAR",
            ]
        )
        nights = sync_ical.parse_ical_events(ics)
        self.assertEqual(
            sorted(nights),
            [
                "2026-12-20",
                "2026-12-21",
                "2026-12-22",
                "2026-12-23",
                "2026-12-24",
                "2026-12-28",
                "2026-12-29",
            ],
        )
        # Checkout day 2026-12-25 and 2026-12-30 must remain open for same-day turnover
        self.assertNotIn("2026-12-25", nights)
        self.assertNotIn("2026-12-30", nights)

    def test_folded_lines_and_cancelled_ignored(self):
        ics = (
            "BEGIN:VCALENDAR\r\n"
            "BEGIN:VEVENT\r\n"
            "DTSTART;VALUE=\r\n"
            " DATE:20270110\r\n"
            "DTEND;VALU\r\n"
            "\tE=DATE:20270112\r\n"
            "SUMMARY:John Smith\r\n"
            "END:VEVENT\r\n"
            "BEGIN:VEVENT\r\n"
            "DTSTART;VALUE=DATE:20270115\r\n"
            "DTEND;VALUE=DATE:20270118\r\n"
            "STATUS:CANCELLED\r\n"
            "SUMMARY:Cancelled Guest\r\n"
            "END:VEVENT\r\n"
            "END:VCALENDAR\r\n"
        )
        nights = sync_ical.parse_ical_events(ics)
        self.assertEqual(sorted(nights), ["2027-01-10", "2027-01-11"])

    def test_multi_feed_merge_and_pii_stripping(self):
        airbnb_ics = (
            "BEGIN:VCALENDAR\n"
            "BEGIN:VEVENT\n"
            "UID:airbnb-res-999@airbnb.com\n"
            "DTSTART;VALUE=DATE:20261215\n"
            "DTEND;VALUE=DATE:20261217\n"
            "SUMMARY:Alice Wonderland (HM998877)\n"
            "DESCRIPTION:CHECKIN: 4PM\\nEMAIL: alice@wonderland.org\\nURL: https://airbnb.com/res/999\n"
            "END:VEVENT\n"
            "END:VCALENDAR\n"
        )
        vrbo_ics = (
            "BEGIN:VCALENDAR\n"
            "BEGIN:VEVENT\n"
            "UID:vrbo-res-456\n"
            "DTSTART;VALUE=DATE:20261216\n"
            "DTEND;VALUE=DATE:20261219\n"
            "SUMMARY:Bob Builder Reservation HA-4455\n"
            "END:VEVENT\n"
            "END:VCALENDAR\n"
        )
        feeds = {
            "https://airbnb.example.com/secret-ical-1.ics": airbnb_ics,
            "https://vrbo.example.com/secret-ical-2.ics": vrbo_ics,
        }

        with tempfile.TemporaryDirectory() as tmpdir:
            out_path = Path(tmpdir) / "availability.json"
            payload = sync_ical.sync_availability(
                output_path=out_path,
                env={
                    "AIRBNB_ICAL_URL": "https://airbnb.example.com/secret-ical-1.ics",
                    "VRBO_ICAL_URL": "https://vrbo.example.com/secret-ical-2.ics",
                },
                fetcher=lambda url: feeds[url],
                now_utc=FIXED_NOW,
            )

            self.assertEqual(payload["syncStatus"], "live")
            self.assertEqual(payload["sourcesConfigured"], ["airbnb", "vrbo"])
            self.assertEqual(
                payload["bookedNights"],
                ["2026-12-15", "2026-12-16", "2026-12-17", "2026-12-18"],
            )
            serialized = out_path.read_text(encoding="utf-8")
            for sensitive in [
                "Alice",
                "Wonderland",
                "HM998877",
                "alice@wonderland.org",
                "Bob Builder",
                "HA-4455",
                "secret-ical-1",
                "secret-ical-2",
                "airbnb-res-999",
            ]:
                self.assertNotIn(sensitive, serialized)

    def test_preserves_cached_nights_on_network_error(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            out_path = Path(tmpdir) / "availability.json"
            out_path.write_text(
                json.dumps(
                    {
                        "bookedNights": ["2026-12-20", "2026-12-21", "2025-01-01"],
                        "sourcesConfigured": ["airbnb", "vrbo"],
                        "lastSynced": "2026-12-08T00:00:00Z",
                        "syncStatus": "live",
                    }
                ),
                encoding="utf-8",
            )

            def failing_fetcher(url: str) -> str:
                if "vrbo" in url:
                    raise urllib.error.URLError("timeout")
                return (
                    "BEGIN:VCALENDAR\n"
                    "BEGIN:VEVENT\n"
                    "DTSTART;VALUE=DATE:20261225\n"
                    "DTEND;VALUE=DATE:20261227\n"
                    "END:VEVENT\n"
                    "END:VCALENDAR\n"
                )

            payload = sync_ical.sync_availability(
                output_path=out_path,
                env={
                    "AIRBNB_ICAL_URL": "https://airbnb.example.com/a.ics",
                    "VRBO_ICAL_URL": "https://vrbo.example.com/v.ics",
                },
                fetcher=failing_fetcher,
                now_utc=FIXED_NOW,
            )

            self.assertEqual(payload["syncStatus"], "degraded")
            self.assertIn("syncWarning", payload)
            # Preserves valid future cached nights + adds succeeded airbnb nights, drops stale 2025 date
            self.assertEqual(
                payload["bookedNights"],
                ["2026-12-20", "2026-12-21", "2026-12-25", "2026-12-26"],
            )

    def test_awaiting_ical_when_no_env_configured(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            out_path = Path(tmpdir) / "availability.json"
            payload = sync_ical.sync_availability(
                output_path=out_path,
                env={},
                now_utc=FIXED_NOW,
            )
            self.assertEqual(payload["syncStatus"], "awaiting_ical")
            self.assertEqual(payload["sourcesConfigured"], [])
            self.assertEqual(payload["bookedNights"], [])
            self.assertEqual(payload["lastSynced"], "2026-12-09T08:00:00Z")


if __name__ == "__main__":
    unittest.main()
