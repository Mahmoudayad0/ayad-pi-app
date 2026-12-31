# Ayad Shop Pro for Pi

A global, multilingual shop-management app built for the Pi Network ecosystem.

## Features
- Dashboard for sales, estimated profit, customers, pending orders, and low-stock alerts
- Products, customers, orders, invoices, reports, backup export/import
- 51 languages with automatic RTL/LTR layout
- Multiple display currencies, with Pi as the default
- Local-first shop data stored in the browser

## Security
- Pi sign-in starts only after an explicit user action through the official Pi SDK
- No wallet password, private key, or recovery phrase is requested
- Pi access tokens are not stored or logged
- Login attempts are single-flight, time-limited, and rate-limited locally
- Real Pi payments are disabled in this client-only build
- Production payments require a trusted backend that verifies the authenticated user, order, amount, recipient, payment status, and transaction before approval or completion
- Browser data is never treated as the financial source of truth

## Run locally
python -m http.server 8000

Then open http://127.0.0.1:8000
