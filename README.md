# PakMach — Imported Machinery & Godown Operations (Prototype + Firebase Ready)

A clickable, role-based web application prototype built directly from the **Imported Machinery Software Guide**, covering all 6 business areas and 5 team roles with realistic Pakistani machinery-import sample data.

## Instant Clickable Preview (Zero Install)
Open `preview.html` directly in Chrome/Edge to test all 5 roles, the Privacy Lock, Foreign Buying, Landed Cost Calculator, Godown QR Stickers, Sales CRM + WhatsApp Rate Sheet, Setup Checklist + Customer Digital Signature Pad + Warranty Timers, Owner Dashboard & Daily Ledger right away.

## Full React + Vite + Firebase Cloud App
1. Ensure at least ~1 GB free space on `C:` (or point npm cache/temp to `E:`).
2. Install & run:
   ```powershell
   npm install
   npm run dev
   ```
3. To connect live Firebase (Auth + Firestore + Storage):
   - Copy `.env.example` to `.env.local` and paste your Firebase Web App keys.
   - Deploy role-based security rules: `firebase deploy --only firestore:rules`
