# Tallyo MVP: Indian kirana stores

## Goal
A shop owner can run a full day on Tallyo: bill customers, track udhaar (credit), see stock running low and know the day's takings.

## Users
- **Owner:** everything, including purchase prices, profit and reports.
- **Staff:** billing and udhaar entry only.

## In scope

| Module | Must do |
|---|---|
| Setup | Email sign-up, shop name and address, optional GSTIN, UPI ID |
| Products | Add, edit, search; barcode; unit (piece, kg, litre); sale price, MRP, purchase price, GST rate; CSV import |
| Billing | Search or scan, decimal quantities for loose goods, discount, cash / UPI / udhaar / split, hold bill, cancel with reason |
| Udhaar | Customer ledger, part payments, balance, WhatsApp reminder link |
| Stock | Reduces on sale, increases on purchase entry, manual adjustment, low-stock list |
| Expenses | Amount, category, note |
| Day summary | Sales by payment mode, udhaar given and collected, expenses, expected cash in drawer, estimated gross profit |
| Receipt | 58 mm / 80 mm browser print, shareable link for WhatsApp |

## Out of scope for now
Restaurant features (tables, kitchen tickets), GST return filing, e-invoicing, supplier ledger, multiple branches, loyalty, online ordering, payment gateway, native apps, UK and US tax rules.

## Rules that are expensive to change later
- Every business record carries a `shopId`, and every query filters by it.
- Money is stored as integer paise. Quantities are decimals with three places.
- A bill line copies name, price, cost and tax rate at the time of sale.
- Stock changes are recorded as movements, not by overwriting a number.
- Bills and ledger entries are never deleted, only cancelled or reversed.
- Bill numbers are unique per shop per financial year (April to March), at most 16 characters.
- Records created on the device get a client-generated ID, so syncing twice does not duplicate them.
- All screen text goes through translation files (English and Hindi first).

## Core data
Shop, Membership (users are in Neon Auth), Product, Customer, Sale, SaleItem, Payment, LedgerEntry, Purchase, PurchaseItem, StockMovement, Expense.

## Technical choices (proposed)
- Next.js (existing project), installable as a PWA
- PostgreSQL with Prisma
- Neon managed Better Auth, email and password (phone OTP can follow)
- IndexedDB on the device for the product list and unsynced bills

## Offline
Billing and udhaar entry must work with no internet and sync afterwards. Other screens may require a connection. With more than one billing device, each needs its own bill number series.

## Build order
1. Database, login, shop setup
2. Products and CSV import
3. Billing and receipts
4. Offline billing and sync
5. Udhaar
6. Purchases and stock
7. Expenses and day summary
8. Pilot with 3 to 5 shops

## Pilot success measures
- A three-item bill takes under 15 seconds.
- Shops still bill on Tallyo on at least 5 days a week in week four.
- No bills lost or duplicated by syncing.
- Day summary matches the cash drawer, or the difference can be explained.
- At least 2 shops say they would pay.

## Open questions
- Which phones, printers and barcode scanners do pilot shops use?
- Are they regular GST, composition scheme or unregistered? This changes the bill format.
- Which language do staff prefer?
- What price would they accept per year?

## Check before launch
- GST bill requirements with an accountant
- Whether shop owners will sign up by email, or need phone login
- Obligations for customer phone numbers under India's data protection law
