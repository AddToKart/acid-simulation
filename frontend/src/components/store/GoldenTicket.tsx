import { Ticket, ShoppingCart, Zap, RefreshCw, Wallet, Shield, ShieldAlert, Lock, Unlock } from 'lucide-react';
import { clsx } from 'clsx';
import { useState, useEffect } from 'react';
import { fetchStatus, purchaseTicket, resetSystem } from '../../lib/api';

export function GoldenTicketStore({ onSimulate, isSafeMode, onToggleMode }: {
    onSimulate: () => void;
    isSafeMode: boolean;
    onToggleMode: () => void;
}) {
    const [inventory, setInventory] = useState(0);
    const [wallet, setWallet] = useState(0);
    const [isLocked, setIsLocked] = useState(false);
    const [buying, setBuying] = useState(false);
    const [chaosMode, setChaosMode] = useState(false);
    const [status, setStatus] = useState<string | null>(null);

    // Poll for updates from real backend
    useEffect(() => {
        const poll = async () => {
            try {
                const data = await fetchStatus();
                setInventory(data.inventory);
                setWallet(data.wallet);
                setIsLocked(data.isLocked);
            } catch (e) {
                console.error('Failed to fetch status:', e);
            }
        };
        poll();
        const interval = setInterval(poll, 500);
        return () => clearInterval(interval);
    }, []);

    const handleBuy = async () => {
        setBuying(true);
        setStatus('Processing...');
        const result = await purchaseTicket("User-Manual", isSafeMode);
        setBuying(false);
        setStatus(result.success ? "Purchase Successful!" : "Purchase Failed");
    };

    const handleSimulate = () => {
        setChaosMode(true);
        onSimulate();
        setTimeout(() => setChaosMode(false), 2000); // Shake for 2s
    }

    const handleReset = async () => {
        await resetSystem();
        setStatus(null);
    };

    return (
        <div className={clsx(
            "w-full max-w-md mx-auto flex flex-col gap-8 text-center animate-in fade-in zoom-in duration-500 relative",
            chaosMode && "animate-shake"
        )}>

            {/* Wallet Display */}
            <div className="absolute -top-16 right-0 flex items-center gap-2 bg-neutral-900 border border-neutral-800 py-2 px-4 rounded-full shadow-lg">
                <Wallet className="w-4 h-4 text-green-400" />
                <span className="font-mono font-bold text-green-400">${wallet}</span>
            </div>

            {/* Header */}
            <div className="space-y-2">
                <h1 className="text-4xl font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-yellow-200 to-yellow-600 font-display">
                    Golden Ticket Drop
                </h1>
                <p className="text-neutral-400">The rarest item in the digital world.</p>
            </div>

            {/* Card */}
            <div className="relative group p-1 rounded-2xl bg-gradient-to-b from-neutral-700 to-neutral-900 shadow-2xl overflow-hidden">
                {/* Golden Shimmer Overlay */}
                <div className="absolute inset-0 z-10 pointer-events-none bg-gradient-to-r from-transparent via-yellow-500/10 to-transparent -translate-x-full animate-shimmer" />

                <div className="absolute inset-0 bg-yellow-500/20 blur-xl group-hover:bg-yellow-500/30 transition-all rounded-2xl" />

                <div className="relative bg-neutral-900/90 backdrop-blur-xl rounded-xl p-8 border border-neutral-700/50 flex flex-col items-center gap-6">

                    <div className="relative w-32 h-32 flex items-center justify-center rounded-full bg-gradient-to-br from-yellow-400 to-yellow-700 shadow-[0_0_40px_rgba(234,179,8,0.3)]">
                        <Ticket className="w-16 h-16 text-white drop-shadow-md" />
                        <div className="absolute inset-0 rounded-full border border-white/20" />
                        <div className="absolute -inset-1 rounded-full border border-yellow-500/50 animate-pulse" />
                    </div>

                    <div className="space-y-1 flex flex-col items-center">
                        <div className="flex items-center gap-4">
                            <span className={clsx(
                                "text-5xl font-mono font-bold tracking-widest",
                                inventory > 0 ? "text-white" : "text-red-500"
                            )}>
                                {inventory}
                            </span>

                            {/* Lock Indicator */}
                            <div className={clsx(
                                "flex items-center justify-center w-10 h-10 rounded-full transition-colors",
                                isLocked ? "bg-red-500/20 text-red-500 animate-pulse border border-red-500/50" : "bg-green-500/20 text-green-500 border border-green-500/30"
                            )}>
                                {isLocked ? <Lock className="w-5 h-5" /> : <Unlock className="w-5 h-5" />}
                            </div>
                        </div>
                        <div className="text-xs uppercase tracking-[0.2em] text-neutral-500">Left In Stock</div>
                    </div>

                </div>
            </div>

            {/* Controls */}
            <div className="flex flex-col gap-4">

                {/* Safety Toggle */}
                <button
                    onClick={onToggleMode}
                    className={clsx(
                        "flex items-center justify-between px-4 py-3 rounded-xl border transition-all text-sm font-medium",
                        isSafeMode
                            ? "bg-green-900/20 border-green-500/50 text-green-400"
                            : "bg-red-900/20 border-red-500/50 text-red-400"
                    )}
                >
                    <div className="flex items-center gap-2">
                        {isSafeMode ? <Shield className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
                        <span>Mode: {isSafeMode ? "ACID Compliant (Safe)" : "Race Condition (Unsafe)"}</span>
                    </div>
                    <div className={clsx("w-10 h-5 rounded-full relative transition-colors", isSafeMode ? "bg-green-500" : "bg-red-500")}>
                        <div className={clsx("absolute top-1 w-3 h-3 bg-white rounded-full transition-all", isSafeMode ? "left-6" : "left-1")} />
                    </div>
                </button>

                {status && (
                    <div className={clsx("p-3 rounded-lg text-sm font-bold animate-in slide-in-from-bottom-2",
                        status.includes("Successful") ? "bg-green-500/20 text-green-400 border border-green-500/30" : "bg-red-500/20 text-red-400 border border-red-500/30"
                    )}>
                        {status}
                    </div>
                )}

                <button
                    onClick={handleBuy}
                    disabled={inventory <= 0 && isSafeMode || buying}
                    className="group relative w-full h-14 bg-white text-black font-bold text-lg rounded-xl overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed hover:bg-neutral-200 transition-colors shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:shadow-[0_0_30px_rgba(255,255,255,0.5)] active:scale-95"
                >
                    <span className="relative z-10 flex items-center justify-center gap-2">
                        {buying ? <RefreshCw className="animate-spin w-5 h-5" /> : <ShoppingCart className="w-5 h-5" />}
                        {inventory > 0 ? "Buy Now - $100" : "SOLD OUT"}
                    </span>
                </button>

                <div className="grid grid-cols-2 gap-4">
                    <button
                        onClick={handleSimulate}
                        disabled={buying}
                        className="flex items-center justify-center gap-2 p-4 rounded-xl bg-neutral-800 border border-neutral-700 hover:bg-neutral-700 text-neutral-300 font-medium transition-all active:scale-95 text-sm"
                    >
                        <Zap className="w-4 h-4 text-yellow-400" />
                        Simulate Chaos
                    </button>

                    <button
                        onClick={handleReset}
                        className="flex items-center justify-center gap-2 p-4 rounded-xl bg-neutral-800 border border-neutral-700 hover:bg-neutral-700 text-neutral-300 font-medium transition-all active:scale-95 text-sm"
                    >
                        <RefreshCw className="w-4 h-4 text-blue-400" />
                        Reset System
                    </button>
                </div>
            </div>

        </div>
    );
}
