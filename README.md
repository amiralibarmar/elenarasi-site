# Dr. Elen Arasi — Website

A bilingual (Persian / English) marketing website for **Dr. Elen Arasi**, a business and management consultant based in Dubai. Live at [elenarasi.com](https://elenarasi.com).

Built by hand with plain **HTML, CSS and JavaScript**: no framework, no build step, no dependencies.

## Features

- **Two languages, one design.** Persian pages (right-to-left) at the site root and English pages (left-to-right) under `/en`, with a language switch in the header and `hreflang` tags for search engines.
- **Four pages per language:** home, services, about and booking.
- **Responsive layout** with a mobile menu, designed mobile-first.
- **Booking form** with client-side validation and per-language messages. It sends the request as JSON to an [n8n](https://n8n.io) webhook, which notifies the consultant.
- **Self-hosted fonts** (Vazirmatn for Persian, Cormorant Garamond for Latin text), so no third-party font requests.
- **Optimised photo** served as WebP with a JPEG fallback.
- Hosted on **Netlify**.

## Project structure

```
.
├── index.html, services.html, about.html, booking.html   Persian pages (RTL)
├── en/                                                    English pages (LTR)
├── automation/n8n-booking-workflow.json                   n8n workflow behind the booking form
└── assets/
    ├── css/style.css                                      Single shared stylesheet
    ├── js/main.js                                         Mobile menu and small UI behaviour
    ├── js/booking.js                                      Form validation and webhook request
    ├── fonts/                                             Self-hosted fonts and the font licence
    └── img/                                               Portrait photo (WebP and JPEG)
```

## Booking automation

The booking form is backed by an [n8n](https://n8n.io) workflow, exported to [`automation/n8n-booking-workflow.json`](automation/n8n-booking-workflow.json):

1. **Webhook** receives the form's JSON (CORS limited to the site's domain).
2. **Filter** drops submissions where the hidden anti-spam field is filled, or the name or email is missing.
3. **Respond OK** returns `{ "ok": true }` to the browser.
4. **Google Sheets** appends the request as a new row.
5. **Gmail** sends a notification email to the consultant, then a confirmation email to the client.

To reuse it: import the JSON into n8n, connect your own Google Sheets and Gmail credentials, set your Google Sheet ID in the Sheets node, and put the workflow's production webhook URL in `WEBHOOK_URL` at the top of `assets/js/booking.js`.

## Run it locally

There is nothing to install. Open `index.html` in a browser, or serve the folder with any static server:

```
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

The booking form posts to a live webhook, so submitting it from a local copy will send a real request.

## Credits

- Persian typeface: [Vazirmatn](https://github.com/rastikerdar/vazirmatn), licensed under the SIL Open Font License (see `assets/fonts/OFL-Vazirmatn.txt`).
- Design, development and English translation: Amir.

The text, photography and branding belong to Dr. Elen Arasi.
