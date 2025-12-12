/**
 * Mock Backend Service
 * Simulates ACID transactions, Row Locking, and Concurrency.
 */

export type TransactionLog = {
    id: string;
    timestamp: number;
    threadId: string;
    message: string;
    type: 'info' | 'success' | 'error' | 'lock';
};

export type TransactionResult = {
    success: boolean;
    message: string;
};

// Global state simulation (Server-side memory)
let GLOBAL_INVENTORY = 1; // Only 1 Golden Ticket!
let GLOBAL_WALLET = 1000; // Starting Balance
let IS_LOCKED = false;
let LOCK_HOLDER: string | null = null;
const SUBSCRIBERS: ((logs: TransactionLog[]) => void)[] = [];
let LOGS: TransactionLog[] = [];

// Helper to push logs
const log = (threadId: string, message: string, type: TransactionLog['type'] = 'info') => {
    const newLog: TransactionLog = {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        threadId,
        message,
        type,
    };
    LOGS = [...LOGS, newLog];
    // Notify subscribers
    SUBSCRIBERS.forEach((callback) => callback(LOGS));
};

export const subscribeToLogs = (callback: (logs: TransactionLog[]) => void) => {
    SUBSCRIBERS.push(callback);
    callback(LOGS); // Initial call
    return () => {
        const index = SUBSCRIBERS.indexOf(callback);
        if (index > -1) SUBSCRIBERS.splice(index, 1);
    };
};

export const getInventory = () => GLOBAL_INVENTORY;
export const getWallet = () => GLOBAL_WALLET;
export const getLockState = () => IS_LOCKED; // UI Polling for visual lock

export const resetSystem = () => {
    GLOBAL_INVENTORY = 1;
    GLOBAL_WALLET = 1000;
    IS_LOCKED = false;
    LOCK_HOLDER = null;
    LOGS = [];
    SUBSCRIBERS.forEach(cb => cb(LOGS));
};

/**
 * Simulates a Database Transaction.
 * isSafeMode = true  -> Uses Locking (ACID)
 * isSafeMode = false -> No Locking (Race Conditions!)
 */
export const purchaseTicket = async (threadId: string, isSafeMode: boolean): Promise<TransactionResult> => {
    log(threadId, "Transaction Started...", 'info');
    const TICKET_PRICE = 100;

    // 1. ATOMICITY: Deduct Money First (Optimistic Update)
    // In a real DB transaction, this would be part of the atomic block.
    // We simulate "Action 1" here.
    GLOBAL_WALLET -= TICKET_PRICE;

    // Simulate Network Latency (The "Gap" where races happen)
    await new Promise(resolve => setTimeout(resolve, Math.random() * 300 + 50));

    try {
        // --- SAFE MODE (ACID) ---
        if (isSafeMode) {
            if (IS_LOCKED) {
                throw new Error("BLOCKED: Inventory locked by another transaction.");
            }

            // ACQUIRE LOCK
            IS_LOCKED = true;
            LOCK_HOLDER = threadId;
            log(threadId, "🔒 LOCKED Inventory Row", 'lock');

            // Critical Section Latency
            await new Promise(resolve => setTimeout(resolve, 100));

            if (GLOBAL_INVENTORY <= 0) {
                throw new Error("SOLD OUT: Inventory is 0.");
            }

            GLOBAL_INVENTORY--;
            log(threadId, "✅ SUCCESS: Ticket purchased. Inventory now " + GLOBAL_INVENTORY, 'success');

            // --- UNSAFE MODE (RACE CONDITION) ---
        } else {
            // READ (No Lock)
            const currentStock = GLOBAL_INVENTORY;
            log(threadId, `👀 READ Inventory: ${currentStock}`, 'info');

            // THE GAP OF DOOM (Where multiple threads see stock > 0)
            await new Promise(resolve => setTimeout(resolve, 200));

            if (currentStock <= 0) {
                // Even in unsafe mode, if we explicitly read 0, we might stop. 
                // But usually races happen because 2 threads read 1 at same time.
                // We will proceed to write if we read > 0 previously.
                throw new Error("Inventory is 0 (Lucky catch).");
            }

            // WRITE (Blind Overwrite based on stale read)
            GLOBAL_INVENTORY--;
            log(threadId, "⚠️ WROTE Inventory: " + GLOBAL_INVENTORY, 'success');
        }

        return { success: true, message: "Ticket Purchased!" };

    } catch (error: any) {
        // ROLLBACK (Atomicity)
        // Refund the money we took at the start
        GLOBAL_WALLET += TICKET_PRICE;

        const isLockError = error.message.includes("BLOCKED");

        log(threadId, isLockError ? error.message : "❌ ROLLBACK: " + error.message + " Money refunded.", isLockError ? 'lock' : 'error');

        return { success: false, message: error.message };

    } finally {
        // Release Lock if held
        if (isSafeMode && LOCK_HOLDER === threadId) {
            IS_LOCKED = false;
            LOCK_HOLDER = null;
            log(threadId, "🔓 UNLOCKED Inventory Row", 'lock');
        }
    }
};
