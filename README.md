# Olvane — Interactive Fashion E-Commerce Store

Bilingual (**English / Arabic RTL**) fashion storefront built with **HTML, CSS, and Vanilla JavaScript**, featuring an interactive runway lookbook, filterable collection, shopping bag with shipping calculation, and a serverless **Google Sheets + Google Apps Script** backend.

## Live Demo
`https://mohamedsalah2-ws.github.io/olvane-store/`

## Key Features
- **Interactive Runway Showcase:** Six curated looks with smooth drag/scroll navigation and direct piece previews.
- **Bilingual Support (EN / AR):** Instant language toggle with full RTL/LTR layout adaptation.
- **Collection & Filtering:** Live search, category filters, and dynamic product syncing from Google Sheets.
- **Shopping Bag & Checkout:** Size selector, quantity controls, governorate-based shipping fees, direct order submission, and WhatsApp order confirmation.
- **Server-Side Promo Validation:** Promo codes are verified via Google Apps Script (`checkPromo`) and never exposed in the frontend source code.
- **Secure Order Tracking:** Requires both **Order ID** and the **last 4 digits of the customer's phone number**, returning only order status, date, and total without exposing personal details.

## Tech Stack
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Backend / Database:** Google Sheets & Google Apps Script (`Code.gs`)
- **Hosting:** GitHub Pages

## Project Structure
```text
olvane-store/
├── index.html
├── css/
│   └── style.css
└── js/
    ├── config.js
    ├── engine.js
    └── app.js
