(function () {
  "use strict";

  const cfg = window.SITE_CONFIG;
  if (!cfg) return;

  const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const SHORT_MONTHS = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];
  const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  const now = new Date();
  const todayISO = toLocalISO(now);
  const startYear = now.getFullYear();
  const startMonth = now.getMonth();

  const state = {
    bookedNights: new Set(),
    syncData: null,
    viewYear: startYear,
    viewMonth: startMonth,
    checkIn: "",
    checkOut: "",
    guests: 4,
    pets: "no",
    petCount: "1",
    petNotes: "",
    guestName: "",
    guestNotes: "",
    lightboxIndex: 0
  };

  // DOM helpers
  const $ = (id) => document.getElementById(id);

  function toLocalISO(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function parseISO(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  }

  function addDaysISO(iso, days) {
    const dt = parseISO(iso);
    dt.setUTCDate(dt.getUTCDate() + days);
    return dt.toISOString().slice(0, 10);
  }

  function diffNights(startIso, endIso) {
    if (!startIso || !endIso) return 0;
    const ms = parseISO(endIso) - parseISO(startIso);
    return Math.round(ms / 86400000);
  }

  function formatDisplayDate(iso) {
    if (!iso) return "";
    const dt = parseISO(iso);
    return `${SHORT_MONTHS[dt.getUTCMonth()]} ${dt.getUTCDate()}, ${dt.getUTCFullYear()}`;
  }

  function rangeHasBookedNight(startIso, endIso) {
    if (!startIso || !endIso || endIso <= startIso) return false;
    let cur = startIso;
    let guard = 0;
    while (cur < endIso && guard < 600) {
      if (state.bookedNights.has(cur)) return true;
      cur = addDaysISO(cur, 1);
      guard += 1;
    }
    return false;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Render static sections from SITE_CONFIG
  function renderPropertySections() {
    const sleepGrid = $("sleep-grid");
    if (sleepGrid) {
      sleepGrid.innerHTML = cfg.sleepingArrangements
        .map(
          (item) => `
          <article class="sleep-card">
            <img src="${escapeHtml(item.photo)}" alt="${escapeHtml(item.room + " — " + item.beds)}" loading="lazy" />
            <div class="sleep-card-body">
              <h3>${escapeHtml(item.room)}</h3>
              <p class="beds">${escapeHtml(item.beds)}</p>
              <p class="note">${escapeHtml(item.note)}</p>
            </div>
          </article>
        `
        )
        .join("");
    }

    const amenitiesGrid = $("amenities-grid");
    if (amenitiesGrid) {
      amenitiesGrid.innerHTML = cfg.amenityGroups
        .map(
          (grp) => `
          <div class="amenity-group">
            <h3>${escapeHtml(grp.title)}</h3>
            <ul>
              ${grp.items.map((it) => `<li>${escapeHtml(it)}</li>`).join("")}
            </ul>
          </div>
        `
        )
        .join("");
    }

    const rulesGrid = $("rules-grid");
    if (rulesGrid) {
      rulesGrid.innerHTML = cfg.houseRules
        .map(
          (rule) => `
          <div class="rule-card">
            <strong>${escapeHtml(rule.label)}</strong>
            <p>${escapeHtml(rule.detail)}</p>
          </div>
        `
        )
        .join("");
    }

    const ratingBars = $("rating-bars");
    if (ratingBars) {
      ratingBars.innerHTML = cfg.rating.categories
        .map(
          (c) => `
          <div class="rating-bar-item">
            <div class="rating-bar-top">
              <span>${escapeHtml(c.label)}</span>
              <span>${escapeHtml(c.score)}</span>
            </div>
            <div class="bar-track"><div class="bar-fill" style="width:${c.pct}%"></div></div>
          </div>
        `
        )
        .join("");
    }

    const reviewsGrid = $("reviews-grid");
    if (reviewsGrid) {
      reviewsGrid.innerHTML = cfg.reviews
        .map(
          (rev) => `
          <article class="review-card">
            <div class="review-head">
              <strong>${escapeHtml(rev.guest)}</strong>
              <span class="review-meta">${escapeHtml(rev.meta)}</span>
            </div>
            <p>“${escapeHtml(rev.quote)}”</p>
          </article>
        `
        )
        .join("");
    }

    const hostBio = $("host-bio");
    if (hostBio) {
      hostBio.textContent = cfg.host.bio;
    }

    const locationGrid = $("location-grid");
    if (locationGrid) {
      locationGrid.innerHTML = cfg.locationHighlights
        .map(
          (loc) => `
          <div class="location-card">
            <h3>${escapeHtml(loc.title)}</h3>
            <p>${escapeHtml(loc.detail)}</p>
          </div>
        `
        )
        .join("");
    }
  }

  // Lightbox Modal
  function openLightbox(index) {
    const photos = cfg.photos;
    if (!photos.length) return;
    state.lightboxIndex = (index + photos.length) % photos.length;
    updateLightboxView();
    $("lightbox").hidden = false;
    document.body.style.overflow = "hidden";
    $("lightbox-close").focus();
  }

  function closeLightbox() {
    $("lightbox").hidden = true;
    document.body.style.overflow = "";
  }

  function updateLightboxView() {
    const photos = cfg.photos;
    const item = photos[state.lightboxIndex];
    $("lightbox-img").src = item.src;
    $("lightbox-img").alt = `${item.room}: ${item.caption}`;
    $("lightbox-room").textContent = item.room;
    $("lightbox-caption").textContent = item.caption;
    $("lightbox-counter").textContent = `${state.lightboxIndex + 1} / ${photos.length}`;
  }

  function setupGallery() {
    document.querySelectorAll("[data-photo-index]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-photo-index")) || 0;
        openLightbox(idx);
      });
    });

    $("open-gallery-btn").addEventListener("click", () => openLightbox(0));
    $("lightbox-close").addEventListener("click", closeLightbox);
    $("lightbox-backdrop").addEventListener("click", closeLightbox);
    $("lightbox-prev").addEventListener("click", () => openLightbox(state.lightboxIndex - 1));
    $("lightbox-next").addEventListener("click", () => openLightbox(state.lightboxIndex + 1));

    document.addEventListener("keydown", (e) => {
      if ($("lightbox").hidden) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") openLightbox(state.lightboxIndex - 1);
      if (e.key === "ArrowRight") openLightbox(state.lightboxIndex + 1);
    });
  }

  // Calendar Rendering & Interactions
  function monthOffsetFromStart(year, month) {
    return (year - startYear) * 12 + (month - startMonth);
  }

  function shiftMonth(year, month, delta) {
    const dt = new Date(Date.UTC(year, month + delta, 1, 12, 0, 0));
    return { year: dt.getUTCFullYear(), month: dt.getUTCMonth() };
  }

  function setCalendarFeedback(msg, isError) {
    const el = $("calendar-feedback");
    if (!el) return;
    el.textContent = msg || "";
    el.classList.toggle("is-error", Boolean(isError));
  }

  function handleCalendarDayClick(iso) {
    if (iso < todayISO) return;

    // Starting a new selection
    if (!state.checkIn || (state.checkIn && state.checkOut)) {
      if (state.bookedNights.has(iso)) {
        setCalendarFeedback("That night is already booked — please pick an available check-in date.", true);
        return;
      }
      state.checkIn = iso;
      state.checkOut = "";
      setCalendarFeedback(
        `Check-in set to ${formatDisplayDate(iso)}. Now select your check-out date.`,
        false
      );
      syncFormFromState();
      renderCalendars();
      return;
    }

    // Selecting check-out (or resetting check-in if <= checkIn)
    if (iso <= state.checkIn) {
      if (state.bookedNights.has(iso)) {
        setCalendarFeedback("That night is already booked — please pick an available check-in date.", true);
        return;
      }
      state.checkIn = iso;
      setCalendarFeedback(
        `Check-in updated to ${formatDisplayDate(iso)}. Now select your check-out date.`,
        false
      );
      syncFormFromState();
      renderCalendars();
      return;
    }

    if (rangeHasBookedNight(state.checkIn, iso)) {
      if (!state.bookedNights.has(iso)) {
        state.checkIn = iso;
        state.checkOut = "";
        setCalendarFeedback(
          `Those dates crossed unavailable nights — check-in moved to ${formatDisplayDate(iso)}.`,
          false
        );
        syncFormFromState();
        renderCalendars();
      } else {
        setCalendarFeedback("Selected span overlaps unavailable dates. Please choose open nights.", true);
      }
      return;
    }

    state.checkOut = iso;
    const nights = diffNights(state.checkIn, state.checkOut);
    setCalendarFeedback(
      `Selected ${nights} night${nights === 1 ? "" : "s"} (${formatDisplayDate(state.checkIn)} – ${formatDisplayDate(state.checkOut)}). Review and send your request!`,
      false
    );
    syncFormFromState();
    renderCalendars();
  }

  function renderMonthCard(year, month) {
    const firstDay = new Date(Date.UTC(year, month, 1, 12, 0, 0));
    const startWeekday = firstDay.getUTCDay();
    const daysInMonth = new Date(Date.UTC(year, month + 1, 0, 12, 0, 0)).getUTCDate();

    const card = document.createElement("div");
    card.className = "month-card";

    const title = document.createElement("div");
    title.className = "month-title";
    title.textContent = `${MONTHS[month]} ${year}`;
    card.appendChild(title);

    const weekdaysRow = document.createElement("div");
    weekdaysRow.className = "weekdays-row";
    WEEKDAYS.forEach((wd) => {
      const sp = document.createElement("span");
      sp.textContent = wd;
      weekdaysRow.appendChild(sp);
    });
    card.appendChild(weekdaysRow);

    const daysGrid = document.createElement("div");
    daysGrid.className = "days-grid";

    for (let i = 0; i < startWeekday; i += 1) {
      const empty = document.createElement("span");
      empty.className = "cal-empty";
      daysGrid.appendChild(empty);
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cal-day";
      btn.textContent = String(day);
      btn.setAttribute("data-date", iso);

      const isPast = iso < todayISO;
      const isBooked = state.bookedNights.has(iso);
      const isCheckoutCandidate =
        Boolean(state.checkIn) &&
        !state.checkOut &&
        iso > state.checkIn &&
        isBooked &&
        !rangeHasBookedNight(state.checkIn, iso);

      if (isPast) {
        btn.classList.add("is-past");
        btn.disabled = true;
        btn.setAttribute("aria-label", `${formatDisplayDate(iso)} (past date)`);
      } else if (isBooked && !isCheckoutCandidate) {
        btn.classList.add("is-booked");
        btn.setAttribute("aria-label", `${formatDisplayDate(iso)} (unavailable)`);
      } else if (isCheckoutCandidate) {
        btn.classList.add("is-booked", "is-checkout-candidate");
        btn.title = "Available for morning check-out (by 11:00 AM)";
        btn.setAttribute("aria-label", `${formatDisplayDate(iso)} (available for check-out)`);
      } else {
        btn.setAttribute("aria-label", `${formatDisplayDate(iso)} (available)`);
      }

      if (state.checkIn && iso === state.checkIn) {
        btn.classList.add("is-selected-start");
      }
      if (state.checkOut && iso === state.checkOut) {
        btn.classList.add("is-selected-end");
      }
      if (state.checkIn && state.checkOut && iso > state.checkIn && iso < state.checkOut) {
        btn.classList.add("is-in-range");
      }

      if (!isPast) {
        btn.addEventListener("click", () => handleCalendarDayClick(iso));
      }

      daysGrid.appendChild(btn);
    }

    card.appendChild(daysGrid);
    return card;
  }

  function renderCalendars() {
    const grid = $("calendars-grid");
    if (!grid) return;
    grid.innerHTML = "";
    const second = shiftMonth(state.viewYear, state.viewMonth, 1);
    grid.appendChild(renderMonthCard(state.viewYear, state.viewMonth));
    grid.appendChild(renderMonthCard(second.year, second.month));

    const offset = monthOffsetFromStart(state.viewYear, state.viewMonth);
    $("cal-prev-btn").disabled = offset <= 0;
    $("cal-next-btn").disabled = offset >= 16;
  }

  function formatSyncRelative(isoTimestamp) {
    if (!isoTimestamp) return "";
    const syncedDate = new Date(isoTimestamp);
    if (Number.isNaN(syncedDate.getTime())) return "";
    const mins = Math.max(0, Math.round((Date.now() - syncedDate.getTime()) / 60000));
    if (mins < 2) return "just now";
    if (mins < 60) return `${mins} minutes ago`;
    const hours = Math.round(mins / 60);
    if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
    return syncedDate.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  }

  async function loadAvailability() {
    const statusEl = $("sync-status-text");
    try {
      const resp = await fetch(`./data/availability.json?v=${Date.now()}`, { cache: "no-store" });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();
      state.syncData = data;
      state.bookedNights = new Set(Array.isArray(data.bookedNights) ? data.bookedNights : []);

      const sources = Array.isArray(data.sourcesConfigured) ? data.sourcesConfigured : [];
      const sourceText = sources.length
        ? sources.map((s) => s.charAt(0).toUpperCase() + s.slice(1)).join(" & ")
        : "Airbnb & Vrbo";
      const rel = formatSyncRelative(data.lastSynced);

      if (data.syncStatus === "live") {
        statusEl.textContent = `Live availability synced from ${sourceText}${rel ? ` (${rel})` : ""}.`;
      } else if (data.syncStatus === "degraded") {
        statusEl.textContent = data.syncWarning || `Showing latest cached availability${rel ? ` (${rel})` : ""}.`;
      } else {
        statusEl.textContent =
          "Calendar ready — select your preferred dates below and send a request directly to Gaurav to confirm.";
      }
    } catch (_err) {
      statusEl.textContent =
        "Select your preferred dates below and send a request directly to Gaurav to confirm availability.";
    }
    renderCalendars();
    updateInquiryOutputs();
  }

  // Inquiry Form & Pre-Filled Actions
  function syncFormFromState() {
    const inEl = $("checkin-input");
    const outEl = $("checkout-input");
    inEl.min = todayISO;
    inEl.value = state.checkIn;
    outEl.min = state.checkIn ? addDaysISO(state.checkIn, 1) : addDaysISO(todayISO, 1);
    outEl.value = state.checkOut;
    updateInquiryOutputs();
  }

  function validateSelectedDates() {
    if (!state.checkIn || !state.checkOut) {
      return { valid: false, error: "" };
    }
    if (state.checkIn < todayISO) {
      return { valid: false, error: "Check-in date cannot be in the past." };
    }
    if (state.bookedNights.has(state.checkIn)) {
      return { valid: false, error: "Selected check-in date is already booked." };
    }
    if (state.checkOut <= state.checkIn) {
      return { valid: false, error: "Check-out date must be after check-in date." };
    }
    if (rangeHasBookedNight(state.checkIn, state.checkOut)) {
      return { valid: false, error: "Selected date range overlaps an existing booking." };
    }
    return { valid: true, error: "" };
  }

  function buildMessagePayload() {
    const nights = diffNights(state.checkIn, state.checkOut);
    const inLabel = state.checkIn ? formatDisplayDate(state.checkIn) : "[Select check-in]";
    const outLabel = state.checkOut ? formatDisplayDate(state.checkOut) : "[Select check-out]";
    const subjectRange =
      state.checkIn && state.checkOut
        ? `${formatDisplayDate(state.checkIn)} – ${formatDisplayDate(state.checkOut)}`
        : "Dates Inquiry";

    const subject = `Direct Booking Request — ${cfg.propertyName} (${subjectRange})`;

    const petLine =
      state.pets === "yes"
        ? `Yes (${state.petCount}${state.petNotes.trim() ? ` — ${state.petNotes.trim()}` : ""})`
        : "No pets";

    const lines = [
      `Hi ${cfg.host.name},`,
      "",
      `I'd like to request a direct booking at ${cfg.propertyName}:`,
      `- Check-in: ${inLabel} (after 4:00 PM)`,
      `- Check-out: ${outLabel} (before 11:00 AM)`,
      `- Stay length: ${nights > 0 ? `${nights} night${nights === 1 ? "" : "s"}` : "[Select dates]"}`,
      `- Guests: ${state.guests} guest${state.guests === 1 ? "" : "s"}`,
      `- Pets: ${petLine}`
    ];

    if (state.guestName.trim()) {
      lines.push(`- Name: ${state.guestName.trim()}`);
    }
    if (state.guestNotes.trim()) {
      lines.push(`- Notes: ${state.guestNotes.trim()}`);
    }

    lines.push("", "Please let me know if these dates are available and share the direct rate. Thank you!");

    return { subject, body: lines.join("\n"), nights };
  }

  function setError(message) {
    const el = $("form-error");
    if (!el) return;
    if (message) {
      el.textContent = message;
      el.hidden = false;
    } else {
      el.textContent = "";
      el.hidden = true;
    }
  }

  function updateInquiryOutputs() {
    const validation = validateSelectedDates();
    const { subject, body, nights } = buildMessagePayload();

    $("message-preview").textContent = body;
    $("guests-display").textContent = String(state.guests);
    $("guests-minus").disabled = state.guests <= 1;
    $("guests-plus").disabled = state.guests >= cfg.specs.maxGuests;
    $("guests-extra-hint").hidden = state.guests <= 8;

    const pill = $("nights-pill");
    if (validation.valid && nights > 0) {
      pill.textContent = `${nights} night${nights === 1 ? "" : "s"}`;
    } else if (state.checkIn && !state.checkOut) {
      pill.textContent = "Pick check-out";
    } else {
      pill.textContent = "Select dates";
    }

    setError(validation.error);

    const enc = encodeURIComponent;
    const emailBtn = $("btn-email");
    const gmailBtn = $("btn-gmail");
    const smsBtn = $("btn-sms");
    const waBtn = $("btn-whatsapp");
    const readyHint = $("action-ready-hint");
    const allBtns = [emailBtn, gmailBtn, smsBtn, waBtn];

    if (validation.valid) {
      emailBtn.href = `mailto:${cfg.host.email}?subject=${enc(subject)}&body=${enc(body)}`;
      gmailBtn.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${enc(cfg.host.email)}&su=${enc(subject)}&body=${enc(body)}`;
      smsBtn.href = `sms:${cfg.host.phoneE164}?&body=${enc(body)}`;
      waBtn.href = `https://wa.me/${cfg.host.whatsappNumber}?text=${enc(body)}`;
      allBtns.forEach((b) => {
        b.classList.remove("is-disabled");
        b.setAttribute("aria-disabled", "false");
      });
      readyHint.textContent = `Ready! Choose how you'd like to send this ${nights}-night inquiry to ${cfg.host.name}.`;
    } else {
      allBtns.forEach((b) => {
        b.href = "#";
        b.classList.add("is-disabled");
        b.setAttribute("aria-disabled", "true");
      });
      readyHint.textContent = validation.error
        ? "Fix the dates above to enable sending."
        : "Pick check-in and check-out dates above or on the calendar to send your request.";
    }
  }

  function setupInquiryForm() {
    const inEl = $("checkin-input");
    const outEl = $("checkout-input");
    inEl.min = todayISO;
    outEl.min = addDaysISO(todayISO, 1);

    inEl.addEventListener("change", () => {
      state.checkIn = inEl.value;
      if (state.checkIn) {
        const dt = parseISO(state.checkIn);
        const y = dt.getUTCFullYear();
        const m = dt.getUTCMonth();
        const off = monthOffsetFromStart(y, m);
        if (off >= 0 && off <= 16) {
          state.viewYear = y;
          state.viewMonth = m;
        }
      }
      if (state.checkOut && state.checkOut <= state.checkIn) {
        state.checkOut = "";
      }
      syncFormFromState();
      renderCalendars();
    });

    outEl.addEventListener("change", () => {
      state.checkOut = outEl.value;
      syncFormFromState();
      renderCalendars();
    });

    $("guests-minus").addEventListener("click", () => {
      if (state.guests > 1) {
        state.guests -= 1;
        updateInquiryOutputs();
      }
    });

    $("guests-plus").addEventListener("click", () => {
      if (state.guests < cfg.specs.maxGuests) {
        state.guests += 1;
        updateInquiryOutputs();
      }
    });

    document.querySelectorAll("[data-pets]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.getAttribute("data-pets");
        state.pets = val;
        document.querySelectorAll("[data-pets]").forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", active ? "true" : "false");
        });
        $("pet-details-box").hidden = val !== "yes";
        updateInquiryOutputs();
      });
    });

    $("pet-count-select").addEventListener("change", (e) => {
      state.petCount = e.target.value;
      updateInquiryOutputs();
    });

    $("pet-notes-input").addEventListener("input", (e) => {
      state.petNotes = e.target.value;
      updateInquiryOutputs();
    });

    $("guest-name-input").addEventListener("input", (e) => {
      state.guestName = e.target.value;
      updateInquiryOutputs();
    });

    $("guest-notes-input").addEventListener("input", (e) => {
      state.guestNotes = e.target.value;
      updateInquiryOutputs();
    });

    document.querySelectorAll(".send-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        if (btn.getAttribute("aria-disabled") === "true") {
          e.preventDefault();
          const validation = validateSelectedDates();
          setError(validation.error || "Please select your check-in and check-out dates first.");
          if (!state.checkIn) {
            inEl.focus();
          } else {
            outEl.focus();
          }
        }
      });
    });

    $("copy-request-btn").addEventListener("click", async () => {
      const text = $("message-preview").textContent || "";
      const btn = $("copy-request-btn");
      let copied = false;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(text);
          copied = true;
        } catch (_err) {
          copied = false;
        }
      }
      if (!copied) {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try {
          copied = document.execCommand("copy");
        } catch (_err) {
          copied = false;
        }
        document.body.removeChild(ta);
      }
      btn.textContent = copied ? "Copied!" : "Select & Copy";
      setTimeout(() => {
        btn.textContent = "Copy Text";
      }, 2000);
    });
  }

  function setupCalendarControls() {
    $("cal-prev-btn").addEventListener("click", () => {
      const offset = monthOffsetFromStart(state.viewYear, state.viewMonth);
      if (offset <= 0) return;
      const prev = shiftMonth(state.viewYear, state.viewMonth, -1);
      state.viewYear = prev.year;
      state.viewMonth = prev.month;
      renderCalendars();
    });

    $("cal-next-btn").addEventListener("click", () => {
      const offset = monthOffsetFromStart(state.viewYear, state.viewMonth);
      if (offset >= 16) return;
      const next = shiftMonth(state.viewYear, state.viewMonth, 1);
      state.viewYear = next.year;
      state.viewMonth = next.month;
      renderCalendars();
    });

    $("cal-clear-btn").addEventListener("click", () => {
      state.checkIn = "";
      state.checkOut = "";
      setCalendarFeedback("", false);
      syncFormFromState();
      renderCalendars();
    });
  }

  function init() {
    renderPropertySections();
    setupGallery();
    setupCalendarControls();
    setupInquiryForm();
    syncFormFromState();
    renderCalendars();
    loadAvailability();
  }

  init();
})();
