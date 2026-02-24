const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Connect to SQLite database
const dbPath = path.resolve(__dirname, 'surya.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database ' + dbPath + ': ' + err.message);
    } else {
        console.log('Connected to the SQLite database.');
    }
});

// Initialize Tables
db.serialize(() => {
    // Inventory Table
    db.run(`CREATE TABLE IF NOT EXISTS inventory (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type TEXT NOT NULL, -- 'raw' or 'finished'
        name TEXT NOT NULL UNIQUE,
        quantity REAL DEFAULT 0,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Sales Table
    db.run(`CREATE TABLE IF NOT EXISTS sales (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        item_name TEXT NOT NULL,
        quantity REAL NOT NULL,
        amount REAL,
        date TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Job Work Inward Table
    db.run(`CREATE TABLE IF NOT EXISTS job_work_inward (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT NOT NULL,
        grade TEXT NOT NULL,
        quantity REAL NOT NULL,
        amount REAL NOT NULL, 
        bill_no TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Job Work Outward Table
    db.run(`CREATE TABLE IF NOT EXISTS job_work_outward (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT NOT NULL,
        grade TEXT NOT NULL,
        quantity REAL NOT NULL,
        amount REAL NOT NULL,
        payment_status TEXT CHECK(payment_status IN ('paid', 'unpaid')) DEFAULT 'unpaid',
        bill_no TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Manufacturing Table
    db.run(`CREATE TABLE IF NOT EXISTS manufacturing (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT NOT NULL,
        dana_name TEXT NOT NULL,
        quantity REAL NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    // Migration: Add bill_no if missing (Safe to run on every startup)
    const addBillNo = (table) => {
        db.all(`PRAGMA table_info(${table})`, (err, rows) => {
            if (!err && rows) {
                const hasBillNo = rows.some(r => r.name === 'bill_no');
                if (!hasBillNo) {
                    // Check if 'amount' column exists for Inward (some old versions didn't have it in prompt but my code has it)
                    // Ignoring amount check, focusing on bill_no
                    db.run(`ALTER TABLE ${table} ADD COLUMN bill_no TEXT`, (err) => {
                        if (!err) console.log(`Added bill_no column to ${table}`);
                    });
                }
            }
        });
    };
    addBillNo('job_work_inward');
    addBillNo('job_work_outward');

    // Seed Initial Inventory if empty
    db.get("SELECT count(*) as count FROM inventory", (err, row) => {
        if (row.count === 0) {
            console.log("Seeding initial inventory...");
            const initialItems = [
                { type: 'raw', name: 'PP dana', quantity: 0 },
                { type: 'raw', name: 'PVC dana', quantity: 0 },
                { type: 'raw', name: 'HD dana', quantity: 0 },
                { type: 'raw', name: 'LD dana', quantity: 0 },
                { type: 'finished', name: 'Sheet Bundle', quantity: 0 },
                { type: 'finished', name: 'Spiral', quantity: 0 }
            ];
            const stmt = db.prepare("INSERT INTO inventory (type, name, quantity) VALUES (?, ?, ?)");
            initialItems.forEach(item => {
                stmt.run(item.type, item.name, item.quantity);
            });
            stmt.finalize(() => {
                console.log("Seeding complete.");
            });
        }
    });

    console.log("Database initialized.");
});

module.exports = db;
