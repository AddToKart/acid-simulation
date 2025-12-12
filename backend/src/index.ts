import express from 'express';
import cors from 'cors';
import { pool, initDatabase } from './db.js';
import { purchaseRouter } from './routes/purchase.js';
import { statusRouter } from './routes/status.js';

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', purchaseRouter);
app.use('/api', statusRouter);

// Reset endpoint
app.post('/api/reset', async (req, res) => {
    try {
        const connection = await pool.getConnection();
        try {
            await connection.query('UPDATE users SET balance = 1000.00 WHERE id = 1');
            await connection.query('UPDATE inventory SET quantity = 1 WHERE id = 1');
            await connection.query('DELETE FROM transactions');
            res.json({ success: true, message: 'System reset complete' });
        } finally {
            connection.release();
        }
    } catch (error: any) {
        res.status(500).json({ success: false, message: error.message });
    }
});

// Start server
async function start() {
    try {
        await initDatabase();
        app.listen(PORT, () => {
            console.log(`🚀 Backend running on http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
}

start();
