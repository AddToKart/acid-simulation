import { Router } from 'express';
import { pool } from '../db.js';

export const statusRouter = Router();

// In-memory lock state for UI visualization
let isLocked = false;

export function setLockState(locked: boolean) {
    isLocked = locked;
}

export function getLockState() {
    return isLocked;
}

// Get current status (inventory, wallet, lock state)
statusRouter.get('/status', async (req, res) => {
    try {
        const connection = await pool.getConnection();
        try {
            const [inventory] = await connection.query('SELECT quantity FROM inventory WHERE id = 1');
            const [users] = await connection.query('SELECT balance FROM users WHERE id = 1');

            res.json({
                inventory: (inventory as any)[0]?.quantity ?? 0,
                wallet: parseFloat((users as any)[0]?.balance ?? '0'),
                isLocked: getLockState(),
            });
        } finally {
            connection.release();
        }
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Get transaction logs
statusRouter.get('/logs', async (req, res) => {
    try {
        const connection = await pool.getConnection();
        try {
            const [logs] = await connection.query(
                'SELECT * FROM transactions ORDER BY created_at DESC LIMIT 100'
            );
            res.json(logs);
        } finally {
            connection.release();
        }
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});
