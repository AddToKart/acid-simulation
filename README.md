# 🎫 Golden Ticket Drop - ACID Transaction Demo

A full-stack demonstration system that visualizes database **ACID properties** and **concurrency control** in real-time. Built for academic purposes to show why transactions matter.

---

## 📋 Overview

This project simulates a "flash sale" where only **1 Golden Ticket** is available, but **20 users** try to buy it simultaneously. It demonstrates:

| ACID Property | What It Proves |
|---------------|----------------|
| **Atomicity** | If purchase fails, money is automatically refunded |
| **Consistency** | Inventory never goes below 0 (in safe mode) |
| **Isolation** | Row-level locking prevents race conditions |
| **Durability** | Transactions persist to MySQL database |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React + Vite + Tailwind CSS v4 |
| Backend | Express.js + TypeScript |
| Database | MySQL |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MySQL Server running on port `3307` (or update `backend/src/db.ts`)

### 1. Create the Database
```sql
CREATE DATABASE golden_ticket_db;
```

### 2. Configure Backend
Edit `backend/src/db.ts` if needed:
```typescript
export const pool = mysql.createPool({
  host: 'localhost',
  port: 3307,        // Your MySQL port
  user: 'root',
  password: '',      // Your MySQL password
  database: 'golden_ticket_db',
});
```

### 3. Install Dependencies
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 4. Start the Servers
```bash
# Terminal 1 - Backend
cd backend
npm run dev
# Wait for: 🚀 Backend running on http://localhost:3001

# Terminal 2 - Frontend
cd frontend
npm run dev
# Open: http://localhost:5173
```

---

## 🎮 How to Use

### UI Controls

| Button | Function |
|--------|----------|
| **Buy Now** | Manual single purchase |
| **Simulate Chaos** | Fire 20 concurrent purchase requests |
| **Reset System** | Restore inventory to 1, wallet to $1000 |
| **Mode Toggle** | Switch between ACID/Unsafe modes |

### Visual Indicators

| Element | Meaning |
|---------|---------|
| 🔒 Red Lock (pulsing) | Database row is locked |
| 🔓 Green Lock | Database is idle |
| **Wallet Display** | Current user balance |
| **Log Panel** | Real-time transaction logs |

---

## 📊 Expected Results

### ✅ Safe Mode (ACID Compliant)
Click "Simulate Chaos" with the toggle set to **green (Safe)**:

```
[Bot-1] Transaction Started...
[Bot-2] Transaction Started...
[Bot-1] 🔒 LOCKED Inventory Row
[Bot-1] ✅ SUCCESS: Ticket purchased. Inventory now 0
[Bot-1] 🔓 UNLOCKED Inventory Row
[Bot-2] ❌ ROLLBACK: SOLD OUT: Inventory is 0.
[Bot-3] ❌ ROLLBACK: SOLD OUT: Inventory is 0.
...
```

**Result:**
- ✅ Only **1 success**
- ✅ Inventory stops at exactly **0**
- ✅ Wallet decreased by $100 (one purchase)

---

### ❌ Unsafe Mode (Race Condition)
Click "Simulate Chaos" with the toggle set to **red (Unsafe)**:

```
[Bot-1] Transaction Started (UNSAFE)...
[Bot-2] Transaction Started (UNSAFE)...
[Bot-1] 👀 READ Inventory: 1
[Bot-2] 👀 READ Inventory: 1
[Bot-3] 👀 READ Inventory: 1
[Bot-1] ⚠️ WROTE Inventory: 0
[Bot-2] ⚠️ WROTE Inventory: -1
[Bot-3] ⚠️ WROTE Inventory: -2
...
```

**Result:**
- ❌ **Multiple "successes"** (data corruption!)
- ❌ Inventory goes **negative** (-1, -2, -5, etc.)
- ❌ Wallet over-deducted (oversold tickets)

**This proves why ACID transactions are essential!**

---

## 📁 Project Structure

```
Data Ad/
├── backend/
│   ├── src/
│   │   ├── index.ts        # Express server entry
│   │   ├── db.ts           # MySQL connection pool
│   │   └── routes/
│   │       ├── purchase.ts # ACID & Unsafe endpoints
│   │       └── status.ts   # Status & logs endpoints
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx
│   │   ├── components/
│   │   │   ├── store/GoldenTicket.tsx
│   │   │   ├── matrix/MatrixLogs.tsx
│   │   │   └── layout/SplitLayout.tsx
│   │   └── lib/
│   │       └── api.ts      # Backend API client
│   ├── package.json
│   └── vite.config.ts
│
└── README.md
```

---

## 🔧 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/status` | Get inventory, wallet, lock state |
| GET | `/api/logs` | Get transaction history |
| POST | `/api/purchase` | ACID-compliant purchase |
| POST | `/api/purchase-unsafe` | Race condition demo |
| POST | `/api/reset` | Reset system state |

---

## 📚 Key Concepts Demonstrated

### 1. Row-Level Locking
```sql
SELECT * FROM inventory WHERE id = 1 FOR UPDATE;
```
This locks the row until the transaction commits/rollbacks.

### 2. Transaction Boundaries
```typescript
await connection.beginTransaction();
// ... operations ...
await connection.commit(); // or rollback()
```

### 3. Atomicity (All or Nothing)
If any step fails, the entire transaction rolls back — including the money deduction.

---

## 👨‍🏫 For Professors

This demo answers the key requirements:
- ✅ **ACID Principles** - Toggle shows safe vs unsafe behavior
- ✅ **Transaction Handling** - MySQL transactions with proper commit/rollback
- ✅ **Concurrency** - 20 simultaneous requests via "Simulate Chaos"
- ✅ **Database & Interface** - Full-stack React + Express + MySQL

---

## 📝 License

MIT - Built for educational purposes.
