# Scan & Save demo

Mobile web demo for the CUSTL 2027 pitch: a 3D store map with product search and directions, product comparison, a 3-question feedback form with a coupon, and an insight dashboard.

- Customer page: `/` (QR code and NFC tag point here)
- Dashboard: `/#dashboard`
- Printable QR poster: `/#qr`

Data: every visitor's events are sent to a Google Sheet through the Apps Script in `apps-script.gs`. Set `SHEET_URL` in `index.html` to the web app URL. Store name, brands and prices are fictional demo data.
