# VRMS Frontend — Setup Guide
### Vehicle Rental Management System · 21CSC205P DBMS Mini Project

---

## Prerequisites
- Node.js (v16+) installed
- MySQL running locally with the `vehiclerentalmanagementsystem` database imported

---

## Step 1 — Import the database
Open MySQL Workbench or your terminal and run:
```
mysql -u root -p < vrms.sql
```

---

## Step 2 — Configure DB credentials
Open `server.js` and update the `dbConfig` block at the top:

```js
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'YOUR_PASSWORD_HERE',   // ← change this
  database: 'vehiclerentalmanagementsystem'
};
```

---

## Step 3 — Install dependencies
In the `vrms-app/` folder, run:
```
npm install
```

---

## Step 4 — Start the server
```
npm start
```

Then open your browser and go to:
```
http://localhost:3000
```

---

## Features
- **Dashboard** — live stats (customers, vehicles, revenue, active bookings)
- **All 14 tables** — browse, search, add, edit, delete rows
- **3 DB Views** — Available Vehicles, Booking+Payment Details, Customer Revenue
- **Add / Edit modal** — fields auto-generated from the table schema
- **Delete with confirm** — safe deletion with FK error feedback
- **Search / filter** — client-side instant search across any column
- **Status badges** — colour-coded status values (Completed, Pending, Cancelled…)

---

## File structure
```
vrms-app/
├── server.js          ← Express backend (REST API)
├── package.json
└── public/
    └── index.html     ← Full frontend (HTML + CSS + JS, no build tools)
```

The frontend is a single HTML file — no framework, no build step needed.