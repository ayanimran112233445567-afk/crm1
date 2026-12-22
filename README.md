# Al-Rehman Heavy Machinery Ops — Executive Imported Machinery ERP & CRM

**Live Production Demo:** https://crm1-lovat.vercel.app

A ready-to-sell, white-label, role-based operations suite built for imported machinery businesses (China, Germany, Turkey, Japan → Pakistan / UAE), covering foreign procurement, port customs & landed cost calculation, serialized QR warehouse inventory, local sales CRM, WhatsApp quotations, installment statements, commissioning warranties, and executive P&L analytics.

## Commercial Selling Highlights
- **White-Label Branding Engine**: Rebrand the entire platform (Company Name, Hub, Address, Phone, NTN) live from **Company Branding** — instantly updates headers, Rate Sheets, QR Stickers, Payment Receipts, and CSV exports.
- **5 Role-Based Logins + Strict Privacy Lock**: Boss/Owner, Import Manager, Warehouse Keeper, Sales Executive, and Service Engineer — backed by role-enforced [firestore.rules](firestore.rules).
- **Live Institutional FX & Ops Ticker Bar**: Real-time USD/CNY/EUR to PKR desk + active port container & warehouse telemetry.
- **Guided Executive Action Queue**: Tells the business owner exact daily next steps (overdue collections, port clearance advances, pending setups, low spare parts) with 1-click actions.
- **6-Month Financial Trend Analytics & Live Staff Audit Log**: Interactive Jul–Dec Revenue vs Landed Cost vs Net Profit chart, Cash Collection Rate, CSV Financial Export, and complete staff activity accountability trail.
- **1-Click WhatsApp Rate Sheets & Printable Statements of Account**: Official PDF quotations and itemized customer payment receipts.
- **Executive Dark Mode (Dubai Obsidian & Gold) & Light Mode (Executive Ivory)**.

## Quick Start
```bash
npm install
npm run dev
```
Connect live Firebase (Auth + Firestore + Storage) by copying `.env.example` to `.env.local` and deploying `firestore.rules`.
