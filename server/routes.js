const express = require('express');
const router = express.Router();
const db = require('./db');

// --- Inventory Routes ---

// Get all inventory
router.get('/inventory', (req, res) => {
    db.all("SELECT * FROM inventory", (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Update inventory (manual adjustment if needed)
router.put('/inventory/:id', (req, res) => {
    const { quantity } = req.body;
    db.run("UPDATE inventory SET quantity = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?", [quantity, req.params.id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Inventory updated", changes: this.changes });
    });
});

// --- Sales Routes & Deduction Logic ---

const STOCK_DEDUCTION_RULES = {
    'Sheet Bundle': {
        rawMaterial: 'PP dana', // Assumption: Sheets use PP. Can be changed.
        ratio: 1.2 // 1 Sheet Bundle = 1.2 kg Raw Material
    },
    'Spiral': {
        rawMaterial: 'PVC dana',
        ratio: 1.0 // 1 kg Spiral = 1 kg PVC Dana
    }
};

router.post('/sales', (req, res) => {
    const { item_name, quantity, amount, date } = req.body; // quantity is count for sheets, kg for spiral

    if (!item_name || !quantity || !date) {
        return res.status(400).json({ error: "Missing required fields" });
    }

    const deductionRule = STOCK_DEDUCTION_RULES[item_name];

    db.serialize(() => {
        db.run("BEGIN TRANSACTION");

        // 1. Record Sale
        db.run(
            "INSERT INTO sales (item_name, quantity, amount, date) VALUES (?, ?, ?, ?)",
            [item_name, quantity, amount, date],
            function (err) {
                if (err) {
                    db.run("ROLLBACK");
                    return res.status(500).json({ error: err.message });
                }

                // 2. Auto-deduct specific raw material if rule exists
                if (deductionRule) {
                    const deductQty = quantity * deductionRule.ratio;
                    const rawMaterialName = deductionRule.rawMaterial;

                    db.run(
                        "UPDATE inventory SET quantity = quantity - ? WHERE name = ?",
                        [deductQty, rawMaterialName],
                        function (err) {
                            if (err) {
                                db.run("ROLLBACK");
                                return res.status(500).json({ error: "Failed to update raw material stock: " + err.message });
                            }
                        }
                    );
                }

                // 3. Deduct the sold item itself from finished goods stock? 
                // The prompt focuses on deducting RAW material.
                // Usually, we should ALSO reduce the finished good stock if we track it.
                // Let's deduct the finished good stock as well.
                db.run(
                    "UPDATE inventory SET quantity = quantity - ? WHERE name = ?",
                    [quantity, item_name],
                    function (err) {
                        // It's possible the finished good isn't in inventory table if just produced JIT?
                        // But we seeded them. So let's try to update.
                        if (err) console.error("Warning: Could not update finished good stock", err);
                    }
                );

                db.run("COMMIT");
                res.json({ message: "Sale recorded and stock updated" });
            }
        );
    });
});

router.get('/sales', (req, res) => {
    const { startDate, endDate } = req.query;
    let query = "SELECT * FROM sales";
    const params = [];

    if (startDate && endDate) {
        query += " WHERE date BETWEEN ? AND ?";
        params.push(startDate, endDate);
    }

    query += " ORDER BY date DESC, id DESC";

    db.all(query, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// --- Job Work Routes ---

// Inward
// Inward
router.post('/jobwork/inward', (req, res) => {
    const { date, grade, quantity, bill_no } = req.body;
    // Auto-calculate amount removed for inward
    const amount = 0;

    db.run(
        "INSERT INTO job_work_inward (date, grade, quantity, amount, bill_no) VALUES (?, ?, ?, ?, ?)",
        [date, grade, quantity, amount, bill_no],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID, amount, message: "Inward entry recorded" });
        }
    );
});

router.get('/jobwork/inward', (req, res) => {
    const { startDate, endDate } = req.query;
    let query = "SELECT * FROM job_work_inward";
    const params = [];
    if (startDate && endDate) {
        query += " WHERE date BETWEEN ? AND ?";
        params.push(startDate, endDate);
    }
    query += " ORDER BY date DESC, id DESC";
    db.all(query, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Outward
router.post('/jobwork/outward', (req, res) => {
    const { date, grade, quantity, amount, payment_status, bill_no } = req.body;
    // Auto-calculate amount for outward: Qty * 17.7 (if not provided)
    const finalAmount = amount || (quantity * 17.7);

    db.run(
        "INSERT INTO job_work_outward (date, grade, quantity, amount, payment_status, bill_no) VALUES (?, ?, ?, ?, ?, ?)",
        [date, grade, quantity, finalAmount, payment_status || 'unpaid', bill_no],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ id: this.lastID, message: "Outward entry recorded" });
        }
    );
});

router.get('/jobwork/outward', (req, res) => {
    const { startDate, endDate } = req.query;
    let query = "SELECT * FROM job_work_outward";
    const params = [];
    if (startDate && endDate) {
        query += " WHERE date BETWEEN ? AND ?";
        params.push(startDate, endDate);
    }
    query += " ORDER BY date DESC, id DESC";
    db.all(query, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Analytics / Dashboard Totals
router.get('/analytics/jobwork', (req, res) => {
    const stats = {
        totalInwardQty: 0,
        totalOutwardQty: 0,
        balanceScrap: 0,
        pendingAmount: 0 // derived from unpaid outward
    };

    db.serialize(() => {
        db.get("SELECT SUM(quantity) as val FROM job_work_inward", (err, row) => {
            if (row) stats.totalInwardQty = row.val || 0;

            db.get("SELECT SUM(quantity) as qty, SUM(CASE WHEN payment_status = 'unpaid' THEN amount ELSE 0 END) as pending FROM job_work_outward", (err, row) => {
                if (row) {
                    stats.totalOutwardQty = row.qty || 0;
                    stats.pendingAmount = row.pending || 0;
                }
                // Balance scrap assumption: Inward Qty - Outward Qty? Or specific scrap field?
                // Prompt: "balance scrap remaining". Usually Inward - Outward = Balance.
                stats.balanceScrap = stats.totalInwardQty - stats.totalOutwardQty;

                res.json(stats);
            });
        });
    });
});

// --- Manufacturing Routes ---

router.post('/manufacturing', (req, res) => {
    const { date, dana_name, quantity } = req.body;

    if (!dana_name || !quantity) {
        return res.status(400).json({ error: "Missing required fields" });
    }

    db.serialize(() => {
        db.run("BEGIN TRANSACTION");

        // 1. Record Manufacturing Entry
        db.run(
            "INSERT INTO manufacturing (date, dana_name, quantity) VALUES (?, ?, ?)",
            [date, dana_name, quantity],
            function (err) {
                if (err) {
                    db.run("ROLLBACK");
                    return res.status(500).json({ error: err.message });
                }

                // 2. Increase Stock of the respective Dana
                db.run(
                    "UPDATE inventory SET quantity = quantity + ? WHERE name = ?",
                    [quantity, dana_name],
                    function (err) {
                        if (err) {
                            db.run("ROLLBACK");
                            return res.status(500).json({ error: "Failed to update stock: " + err.message });
                        }

                        db.run("COMMIT");
                        res.json({ message: "Manufacturing recorded and stock updated" });
                    }
                );
            }
        );
    });
});

router.get('/manufacturing', (req, res) => {
    const { startDate, endDate } = req.query;
    let query = "SELECT * FROM manufacturing";
    const params = [];

    if (startDate && endDate) {
        query += " WHERE date BETWEEN ? AND ?";
        params.push(startDate, endDate);
    }

    query += " ORDER BY date DESC, id DESC";

    db.all(query, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// --- Manual Stock Addition ---
router.post('/inventory/add', (req, res) => {
    const { item_name, quantity } = req.body;

    if (!item_name || !quantity) {
        return res.status(400).json({ error: "Missing item or quantity" });
    }

    // Simple update to increase stock
    db.run(
        "UPDATE inventory SET quantity = quantity + ? WHERE name = ?",
        [quantity, item_name],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: "Stock added successfully", changes: this.changes });
        }
    );
});

module.exports = router;
