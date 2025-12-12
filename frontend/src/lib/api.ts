/**
 * API Client - Connects to Express.js Backend
 */

const API_BASE = 'http://localhost:3001/api';

export type TransactionLog = {
    id: number;
    user_id: number;
    item_id: number;
    status: 'SUCCESS' | 'FAILED' | 'ROLLBACK';
    message: string;
    created_at: string;
};

export type SystemStatus = {
    inventory: number;
    wallet: number;
    isLocked: boolean;
};

export type TransactionResult = {
    success: boolean;
    message: string;
};

// Fetch current system status
export async function fetchStatus(): Promise<SystemStatus> {
    const res = await fetch(`${API_BASE}/status`);
    return res.json();
}

// Fetch transaction logs
export async function fetchLogs(): Promise<TransactionLog[]> {
    const res = await fetch(`${API_BASE}/logs`);
    return res.json();
}

// Purchase ticket (ACID or Unsafe)
export async function purchaseTicket(threadId: string, isSafeMode: boolean): Promise<TransactionResult> {
    const endpoint = isSafeMode ? '/purchase' : '/purchase-unsafe';
    const res = await fetch(`${API_BASE}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ threadId }),
    });
    return res.json();
}

// Reset system
export async function resetSystem(): Promise<void> {
    await fetch(`${API_BASE}/reset`, { method: 'POST' });
}
