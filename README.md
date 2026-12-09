# Casa Calmaris Goleta — Direct Booking Website

Official direct-booking site for **Casa Calmaris Goleta** (Goleta / Santa Barbara, CA · STR Permit `#2023-0442`), featuring:
- Live availability automatically synced every **30 minutes** from Airbnb & Vrbo iCal feeds via GitHub Actions (with zero reservation PII stored publicly).
- Interactive 2-month calendar with accurate same-day morning check-out / afternoon check-in turnover handling.
- Zero-backend booking inquiry builder pre-filling **Email**, **Gmail Web**, **Text / SMS**, **WhatsApp**, and **Copy Text**.
- Search-engine optimized metadata (`VacationRental` JSON-LD, `sitemap.xml`, `robots.txt`) built around the unique brand phrase **"Casa Calmaris Goleta"**.

Live URL: `https://gaurav811.github.io/casa-calmaris-goleta/`

---

## Owner Setup Checklist (3 Quick Steps)

### 1. Connect Your Airbnb & Vrbo Calendars (2 minutes)
Your `.ics` calendar export links stay completely secret inside GitHub Repository Secrets:

1. Grab your **Export Calendar (`.ics`)** link from **Airbnb** (*Listing → Pricing & Availability → Calendar Sync → Export calendar*) and from **Vrbo** (*Calendar → Import/Export → Export*).
   *(Note: Because PriceLabs stays synced with your Airbnb & Vrbo calendars, your direct-booking site automatically reflects PriceLabs/OTA blocks too.)*
2. Open your repository on GitHub → **Settings → Secrets and variables → Actions → New repository secret**:
   - Name: `AIRBNB_ICAL_URL` → Value: your Airbnb `.ics` link
   - Name: `VRBO_ICAL_URL` → Value: your Vrbo `.ics` link
   *(Optional: `EXTRA_ICAL_URLS` for comma-separated extra feeds.)*
3. Go to the **Actions** tab → **Sync Availability & Deploy Pages** → **Run workflow**.

### 2. Optional: Update Photos or Listing Details Anytime
- **Photos:** Replace or add JPEG files inside [`images/`](images/) and update the `photos` list in [`site-config.js`](site-config.js).
- **Text, Contact, or Rules:** Edit [`site-config.js`](site-config.js).

### 3. Rank #1 on Google (2 minutes)
1. Open [Google Search Console](https://search.google.com/search-console) and add URL prefix `https://gaurav811.github.io/casa-calmaris-goleta/`.
2. Choose **HTML tag** verification, paste the `<meta name="google-site-verification" ...>` tag into `index.html`, push to `main`, and click **Verify**.
3. Submit `sitemap.xml` inside Search Console and click **Request Indexing** on the homepage.
4. Put **"Casa Calmaris Goleta"** naturally in your Airbnb/Vrbo listing title or description (without adding URLs or soliciting off-platform links, respecting OTA policies) so guests who search the house name find your site at the top.

---

## Local Development & Tests

Run the iCal parser unit tests locally:

```bash
python3 -m unittest discover -s tests -v
```

Preview locally:

```bash
python3 -m http.server 8765
```
