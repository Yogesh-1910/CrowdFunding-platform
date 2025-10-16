const router = require('express').Router();
const db = require('./db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Razorpay = require('razorpay');
const crypto = require('crypto');
require('dotenv').config();

// --- AUTH & USER ROUTES ---

// POST /api/signup
router.post('/signup', async (req, res) => {
    console.log("--- Received signup request ---");
    // 1. Get the user's details from the frontend request.
    const { name, email, password, role } = req.body;

    // 2. A quick check to make sure nothing is missing.
    if (!name || !email || !password || !role) {
         console.log("Signup failed: Missing fields.");
        return res.status(400).json({ message: "All fields are required" });
    }

    try {
         console.log("Hashing password...");
        // 3. Securely hash the plain-text password.
        const hashedPassword = await bcrypt.hash(password, 10);
        console.log("Password hashed. Inserting into database...");

        // 4. Try to insert the new user into the 'users' table in your PostgreSQL database.
        //    THIS IS THE MOST LIKELY PLACE FOR THE ERROR TO HAPPEN.
        const result = await db.query(
            "INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id, email, role, name",
            [name, email, hashedPassword, role]
        );

        // 5. If the insert is successful, send back the new user's data.
         console.log("User inserted successfully.")
        res.status(201).json(result.rows[0]);

    } catch (error) {
        // 6. If ANYTHING in the 'try' block fails (especially the database query), this 'catch' block runs.
        //    IT PRINTS THE REAL ERROR TO YOUR BACKEND TERMINAL.
        console.error("SIGNUP ERROR:", error); // This line is crucial!

        // 7. It then sends the generic '500' error back to the browser.
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// POST /api/login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const result = await db.query("SELECT * FROM users WHERE email = $1", [email]);
        const user = result.rows[0];
        if (!user || !(await bcrypt.compare(password, user.password_hash))) {
            return res.status(401).json({ message: "Invalid email or password" });
        }
        const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
        delete user.password_hash; // Do not send password hash to client
        res.json({ token, user });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// PUT /api/users/profile/:id
router.put('/users/profile/:id', async (req, res) => {
    const { id } = req.params;
    const { name, pfp_url } = req.body;
    try {
        const result = await db.query(
            "UPDATE users SET name = $1, pfp_url = $2 WHERE id = $3 RETURNING id, name, email, role, pfp_url, bio, wallet_balance",
            [name, pfp_url, id]
        );
        if (result.rows.length === 0) return res.status(404).json({ message: "User not found" });
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});


// --- PROJECT (MOVIE/SERIES) ROUTES ---

// GET /api/projects - Get all projects WITH AI-CALCULATED RISK SCORE
router.get('/projects', async (req, res) => {
    try {
        const query = `
            WITH ProducerPerformance AS (
                -- First, calculate the average performance ratio for each producer
                SELECT
                    producer_id,
                    -- Use NULLIF to avoid division by zero if budget is 0
                    AVG(box_office_collection::float / NULLIF(project_budget, 0)) as performance_ratio
                FROM
                    performance_data
                GROUP BY
                    producer_id
            )
            -- Now, select all projects and join them with the calculated performance
            SELECT
                p.*, -- Select all columns from the projects table
                u.name as producer_name, -- Get the producer's name
                -- The "AI" Logic: Use a CASE statement to determine the risk score
                CASE
                    WHEN pp.performance_ratio IS NULL THEN 'Medium Risk' -- No historical data
                    WHEN pp.performance_ratio < 0.8 THEN 'High Risk'     -- Budget > Box Office
                    WHEN pp.performance_ratio > 1.2 THEN 'Low Risk'      -- Budget < Box Office
                    ELSE 'Medium Risk'                                  -- Budget ≈ Box Office
                END as risk_score
            FROM
                projects p
            JOIN
                users u ON p.producer_id = u.id
            LEFT JOIN
                ProducerPerformance pp ON p.producer_id = pp.producer_id
            ORDER BY
                p.created_at DESC;
        `;
        const result = await db.query(query);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// GET /api/projects/:id - Get a single project
router.get('/projects/:id', async (req, res) => {
    try {
        const result = await db.query("SELECT * FROM projects WHERE id = $1", [req.params.id]);
        if (result.rows.length === 0) return res.status(404).json({ message: "Project not found" });
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// POST /api/projects - Create a new project
router.post('/projects', async (req, res) => {
    const { title, category, synopsis, budget_total, shortage_amount, stock_price, background_image_url, producer_id } = req.body;
    const totalStocks = Math.floor(Number(shortage_amount) / Number(stock_price)) || 0;
    try {
        const result = await db.query(
            `INSERT INTO projects (title, category, synopsis, budget_total, shortage_amount, stock_price, background_image_url, producer_id, total_stocks)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
            [title, category, synopsis, budget_total, shortage_amount, stock_price, background_image_url, producer_id, totalStocks]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// PUT /api/projects/:id - Update a project
router.put('/projects/:id', async (req, res) => {
    const { title, category, synopsis, budget_total, shortage_amount, stock_price, background_image_url } = req.body;
    const totalStocks = Math.floor(Number(shortage_amount) / Number(stock_price)) || 0;
    try {
        const result = await db.query(
            `UPDATE projects SET title = $1, category = $2, synopsis = $3, budget_total = $4, shortage_amount = $5, stock_price = $6, background_image_url = $7, total_stocks = $8
             WHERE id = $9 RETURNING *`,
            [title, category, synopsis, budget_total, shortage_amount, stock_price, background_image_url, totalStocks, req.params.id]
        );
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// DELETE /api/projects/:id - Remove a project
router.delete('/projects/:id', async (req, res) => {
    try {
        await db.query("DELETE FROM projects WHERE id = $1", [req.params.id]);
        res.status(204).send(); // No Content
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// POST /api/projects/purchase - Handle stock purchase
router.post('/projects/purchase', async (req, res) => {
    const { projectId, numStocks } = req.body;
    try {
        await db.query("UPDATE projects SET stocks_sold = stocks_sold + $1 WHERE id = $2", [numStocks, projectId]);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});


// --- PREVIOUS PERFORMANCE CRUD ROUTES ---

// GET /api/performance/:producer_id - Get all performance records for a producer
router.get('/performance/:producer_id', async (req, res) => {
    try {
        const result = await db.query("SELECT * FROM performance_data WHERE producer_id = $1 ORDER BY id DESC", [req.params.producer_id]);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// POST /api/performance - Add a new performance record
router.post('/performance', async (req, res) => {
    const { project_name, project_budget, box_office_collection, producer_id } = req.body;
    try {
        const result = await db.query(
            "INSERT INTO performance_data (project_name, project_budget, box_office_collection, producer_id) VALUES ($1, $2, $3, $4) RETURNING *",
            [project_name, project_budget, box_office_collection, producer_id]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// PUT /api/performance/:id - Update a performance record
router.put('/performance/:id', async (req, res) => {
    const { project_name, project_budget, box_office_collection } = req.body;
    try {
        const result = await db.query(
            "UPDATE performance_data SET project_name = $1, project_budget = $2, box_office_collection = $3 WHERE id = $4 RETURNING *",
            [project_name, project_budget, box_office_collection, req.params.id]
        );
        res.json(result.rows[0]);
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// DELETE /api/performance/:id - Remove a performance record
router.delete('/performance/:id', async (req, res) => {
    try {
        await db.query("DELETE FROM performance_data WHERE id = $1", [req.params.id]);
        res.status(204).send(); // No Content
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});


// --- PAYMENT GATEWAY & WALLET ROUTES ---

// In backend/routes.js

// POST /api/payment/create-order
router.post('/payment/create-order', async (req, res) => {
    try {
        const instance = new Razorpay({
            key_id: process.env.RAZORPAY_KEY_ID,
            key_secret: process.env.RAZORPAY_KEY_SECRET,
        });

        const options = {
            amount: Number(req.body.amount) * 100,
            currency: "INR",
            receipt: `receipt_order_${new Date().getTime()}`,
        };

        const order = await instance.orders.create(options);
        if (!order) return res.status(500).send("Some error occurred");
        res.json(order);
    } catch (error) {
        console.error("--- CREATE ORDER FAILED ---:", error); 
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// POST /api/payment/verify-payment - Step 2: Server verifies payment and updates wallet
router.post('/payment/verify-payment', async (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, amount, userId } = req.body;
    const body = razorpay_order_id + "|" + razorpay_payment_id;

    const expectedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(body.toString())
        .digest("hex");

    if (expectedSignature === razorpay_signature) {
        // Signature is valid. Update database.
        const client = await db.pool.connect();
        try {
            await client.query('BEGIN');
            // Update user's wallet
            const userUpdateResult = await client.query(
                "UPDATE users SET wallet_balance = wallet_balance + $1 WHERE id = $2 RETURNING wallet_balance",
                [amount, userId]
            );
            // Create a transaction record
            await client.query(
                "INSERT INTO transactions (user_id, amount, type, razorpay_payment_id) VALUES ($1, $2, 'DEPOSIT', $3)",
                [userId, amount, razorpay_payment_id]
            );
            await client.query('COMMIT');
            res.json({ success: true, newBalance: userUpdateResult.rows[0].wallet_balance });
        } catch (error) {
            await client.query('ROLLBACK');
            res.status(500).json({ success: false, message: "Database update failed." });
        } finally {
            client.release();
        }
    } else {
        res.status(400).json({ success: false, message: "Payment verification failed." });
    }
});
// In backend/routes.js

// POST /api/invest - Handle investment from user's wallet
router.post('/invest', async (req, res) => {
    const { userId, projectId, numStocks } = req.body;
    const client = await db.pool.connect(); 

    try {
        await client.query('BEGIN');

        const projectRes = await client.query("SELECT stock_price FROM projects WHERE id = $1 FOR UPDATE", [projectId]);
        const userRes = await client.query("SELECT wallet_balance FROM users WHERE id = $1 FOR UPDATE", [userId]);
        
        if (projectRes.rows.length === 0) throw new Error("Project not found");
        if (userRes.rows.length === 0) throw new Error("User not found");

        const cost = projectRes.rows[0].stock_price * numStocks;
        const userBalance = userRes.rows[0].wallet_balance;

        if (userBalance < cost) {
            throw new Error("Insufficient wallet balance.");
        }

        const updatedUser = await client.query(
            "UPDATE users SET wallet_balance = wallet_balance - $1::decimal WHERE id = $2 RETURNING wallet_balance",
            [cost, userId]
        );

        // --- THE KEY CORRECTION IS HERE ---
        // We explicitly cast the 'cost' ($2) to the 'decimal' type to match the column.
        await client.query(
            "UPDATE projects SET stocks_sold = stocks_sold + $1, funds_raised = funds_raised + $2::decimal WHERE id = $3",
            [numStocks, cost, projectId]
        );

        await client.query(
            "INSERT INTO transactions (user_id, amount, type, project_id) VALUES ($1, $2::decimal, 'INVESTMENT', $3)",
            [userId, -cost, projectId]
        );

        await client.query('COMMIT'); 
        res.json({ success: true, cost, newBalance: updatedUser.rows[0].wallet_balance });

    } catch (error) {
        await client.query('ROLLBACK');
        res.status(400).json({ success: false, message: error.message });
    } finally {
        client.release();
    }
});


module.exports = router;