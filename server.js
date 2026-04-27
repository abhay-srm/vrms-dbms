const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ── DB CONFIG ── change these to match your MySQL setup ──────────────────────
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: 'Veneab08#',          // <-- your MySQL root password
  database: 'vehiclerentalmanagementsystem'
};
// ─────────────────────────────────────────────────────────────────────────────

let pool;
async function getPool() {
  if (!pool) pool = await mysql.createPool(dbConfig);
  return pool;
}

// ── Generic table list ────────────────────────────────────────────────────────
const TABLES = [
  'customer', 'vehicle', 'vehicle_model', 'vehicle_status',
  'rental_booking', 'payment', 'invoice', 'pricing_plan',
  'license', 'maintenance', 'inspection', 'damage_report', 'repair', 'staff'
];

// GET /api/tables  – list of table names
app.get('/api/tables', (req, res) => res.json(TABLES));

// GET /api/:table  – fetch all rows
app.get('/api/:table', async (req, res) => {
  const table = req.params.table;
  if (!TABLES.includes(table)) return res.status(400).json({ error: 'Invalid table' });
  try {
    const db = await getPool();
    const [rows] = await db.query(`SELECT * FROM \`${table}\``);
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/:table  – insert a row
app.post('/api/:table', async (req, res) => {
  const table = req.params.table;
  if (!TABLES.includes(table)) return res.status(400).json({ error: 'Invalid table' });
  const data = req.body;
  const keys = Object.keys(data);
  const vals = Object.values(data);
  try {
    const db = await getPool();
    const sql = `INSERT INTO \`${table}\` (${keys.map(k => `\`${k}\``).join(',')}) VALUES (${keys.map(() => '?').join(',')})`;
    const [result] = await db.query(sql, vals);
    res.json({ success: true, insertId: result.insertId });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// PUT /api/:table/:id  – update a row (first PK column = id)
app.put('/api/:table/:id', async (req, res) => {
  const table = req.params.table;
  const id = req.params.id;
  if (!TABLES.includes(table)) return res.status(400).json({ error: 'Invalid table' });
  const data = req.body;
  const pkCol = req.query.pk || Object.keys(data)[0] + '_id';
  // exclude the PK column from the SET clause
  const updateData = Object.fromEntries(Object.entries(data).filter(([k]) => k !== pkCol));
  const sets = Object.keys(updateData).map(k => `\`${k}\` = ?`).join(', ');
  const vals = [...Object.values(updateData), id];
  try {
    const db = await getPool();
    const sql = `UPDATE \`${table}\` SET ${sets} WHERE \`${pkCol}\` = ?`;
    await db.query(sql, vals);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// DELETE /api/:table/:id  – delete a row
app.delete('/api/:table/:id', async (req, res) => {
  const table = req.params.table;
  const id = req.params.id;
  const pkCol = req.query.pk;
  if (!TABLES.includes(table) || !pkCol) return res.status(400).json({ error: 'Invalid request' });
  try {
    const db = await getPool();
    await db.query(`DELETE FROM \`${table}\` WHERE \`${pkCol}\` = ?`, [id]);
    res.json({ success: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// GET /api/view/available_vehicles
app.get('/api/view/available_vehicles', async (req, res) => {
  try {
    const db = await getPool();
    const [rows] = await db.query('SELECT * FROM available_vehicles');
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/view/booking_payment_details
app.get('/api/view/booking_payment_details', async (req, res) => {
  try {
    const db = await getPool();
    const [rows] = await db.query('SELECT * FROM booking_payment_details');
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// GET /api/view/customer_revenue
app.get('/api/view/customer_revenue', async (req, res) => {
  try {
    const db = await getPool();
    const [rows] = await db.query('SELECT * FROM customer_revenue');
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

const PORT = 3000;
app.listen(PORT, () => console.log(`VRMS running at http://localhost:${PORT}`));