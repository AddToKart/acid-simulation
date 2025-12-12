import { Router } from 'express';
import { pool } from '../db.js';
import { setLockState } from './status.js';

export const purchaseRouter = Router();

/**
 * SAFE PURCHASE (ACID Compliant)
 * Uses MySQL transactions with row-level locking (SELECT ... FOR UPDATE)
 */
purchaseRouter.post('/purchase', async (req, res) => {
    const { threadId = 'User' } = req.body;
    const connection = await pool.getConnection();

    try {
        // Start transaction with serializable isolation
        await connection.beginTransaction();
        setLockState(true);

        // Log transaction start
        await connection.query(
            "INSERT INTO transactions (user_id, item_id, status, message) VALUES (1, 1, 'FAILED', ?)",
            [`[${threadId}] Transaction Started...`]
        );

        // Simulate network latency
        await new Promise(resolve => setTimeout(resolve, 100 + Math.random() * 200));

        // Lock the inventory row (SELECT ... FOR UPDATE)
        const [inventory] = await connection.query(
            'SELECT quantity, price FROM inventory WHERE id = 1 FOR UPDATE'
        );

        await connection.query(
            "INSERT INTO transactions (user_id, item_id, status, message) VALUES (1, 1, 'FAILED', ?)",
            [`[${threadId}] 🔒 LOCKED Inventory Row`]
        );

        const item = (inventory as any)[0];

        if (!item || item.quantity <= 0) {
            throw new Error('SOLD OUT: Inventory is 0.');
        }

        // Check user balance
        const [users] = await connection.query(
            'SELECT balance FROM users WHERE id = 1 FOR UPDATE'
        );
        const user = (users as any)[0];

        if (user.balance < item.price) {
            throw new Error('Insufficient funds.');
        }

        // Deduct balance and inventory (Atomically)
        await connection.query('UPDATE users SET balance = balance - ? WHERE id = 1', [item.price]);
        await connection.query('UPDATE inventory SET quantity = quantity - 1 WHERE id = 1');

        // Log success
        await connection.query(
            "INSERT INTO transactions (user_id, item_id, status, message) VALUES (1, 1, 'SUCCESS', ?)",
            [`[${threadId}] ✅ SUCCESS: Ticket purchased. Inventory now ${item.quantity - 1}`]
        );

        // Commit transaction
        await connection.commit();

        await connection.query(
            "INSERT INTO transactions (user_id, item_id, status, message) VALUES (1, 1, 'SUCCESS', ?)",
            [`[${threadId}] 🔓 UNLOCKED Inventory Row`]
        );

        res.json({ success: true, message: 'Ticket Purchased!' });

    } catch (error: any) {
        // Rollback on any error
        await connection.rollback();

        await connection.query(
            "INSERT INTO transactions (user_id, item_id, status, message) VALUES (1, 1, 'ROLLBACK', ?)",
            [`[${threadId}] ❌ ROLLBACK: ${error.message}`]
        );

        await connection.query(
            "INSERT INTO transactions (user_id, item_id, status, message) VALUES (1, 1, 'ROLLBACK', ?)",
            [`[${threadId}] 🔓 UNLOCKED Inventory Row`]
        );

        res.json({ success: false, message: error.message });

    } finally {
        setLockState(false);
        connection.release();
    }
});

/**
 * UNSAFE PURCHASE (Race Condition Demo)
 * NO transaction, NO locking - demonstrates why ACID matters
 */
purchaseRouter.post('/purchase-unsafe', async (req, res) => {
    const { threadId = 'User' } = req.body;
    const connection = await pool.getConnection();

    try {
        // Log start
        await connection.query(
            "INSERT INTO transactions (user_id, item_id, status, message) VALUES (1, 1, 'FAILED', ?)",
            [`[${threadId}] Transaction Started (UNSAFE)...`]
        );

        // READ inventory (NO LOCK)
        const [inventory] = await connection.query('SELECT quantity, price FROM inventory WHERE id = 1');
        const item = (inventory as any)[0];

        await connection.query(
            "INSERT INTO transactions (user_id, item_id, status, message) VALUES (1, 1, 'FAILED', ?)",
            [`[${threadId}] 👀 READ Inventory: ${item.quantity}`]
        );

        // THE GAP OF DOOM - other transactions can read the same value here!
        await new Promise(resolve => setTimeout(resolve, 200 + Math.random() * 300));

        // Check (based on STALE data)
        if (item.quantity <= 0) {
            throw new Error('Inventory is 0 (Lucky catch).');
        }

        // Deduct balance (NO TRANSACTION - could fail mid-way)
        await connection.query('UPDATE users SET balance = balance - ? WHERE id = 1', [item.price]);

        // WRITE inventory (BLIND UPDATE - doesn't check current value)
        await connection.query('UPDATE inventory SET quantity = quantity - 1 WHERE id = 1');

        // Get new value
        const [newInventory] = await connection.query('SELECT quantity FROM inventory WHERE id = 1');
        const newQuantity = (newInventory as any)[0].quantity;

        await connection.query(
            "INSERT INTO transactions (user_id, item_id, status, message) VALUES (1, 1, 'SUCCESS', ?)",
            [`[${threadId}] ⚠️ WROTE Inventory: ${newQuantity}`]
        );

        res.json({ success: true, message: 'Ticket Purchased (Unsafe)!' });

    } catch (error: any) {
        // No proper rollback - money might be gone!
        await connection.query(
            "INSERT INTO transactions (user_id, item_id, status, message) VALUES (1, 1, 'FAILED', ?)",
            [`[${threadId}] ❌ Error: ${error.message}`]
        );

        res.json({ success: false, message: error.message });

    } finally {
        connection.release();
    }
});
