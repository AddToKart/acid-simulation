import { useEffect, useRef, useState } from 'react';
import { fetchLogs, type TransactionLog } from '../../lib/api';
import { clsx } from 'clsx';

export function MatrixLogs() {
    const [logs, setLogs] = useState<TransactionLog[]>([]);
    const bottomRef = useRef<HTMLDivElement>(null);

    // Poll for logs from real backend
    useEffect(() => {
        const poll = async () => {
            try {
                const data = await fetchLogs();
                setLogs(data.reverse()); // Show oldest first
            } catch (e) {
                console.error('Failed to fetch logs:', e);
            }
        };
        poll();
        const interval = setInterval(poll, 500);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (bottomRef.current) {
            bottomRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [logs]);

    return (
        <div className="flex flex-col h-full rounded-xl border border-neutral-800 bg-black/50 backdrop-blur-sm shadow-inner overflow-hidden w-full">
            <div className="p-3 border-b border-neutral-800 flex justify-between items-center bg-neutral-900/50">
                <span className="text-xs uppercase tracking-widest text-neutral-400 font-mono">System Logs</span>
                <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500/20 border border-red-500"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/20 border border-yellow-500"></div>
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500/20 border border-green-500"></div>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2 font-mono text-xs md:text-sm custom-scrollbar">
                {logs.length === 0 && (
                    <div className="text-neutral-600 text-center mt-10 italic">Waiting for transactions...</div>
                )}

                {logs.map((log) => {
                    // Determine color based on content keywords
                    let extraClasses = "border-neutral-700 text-neutral-400";
                    if (log.status === 'SUCCESS' || log.message.includes('SUCCESS')) extraClasses = "border-green-500 text-green-400 bg-green-500/10";
                    if (log.status === 'ROLLBACK' || log.message.includes('ROLLBACK') || log.message.includes('SOLD OUT')) extraClasses = "border-red-500 text-red-300 bg-red-500/10";
                    if (log.message.includes('LOCKED') || log.message.includes('BLOCKED')) extraClasses = "border-yellow-500 text-yellow-300 bg-yellow-500/10";

                    return (
                        <div key={log.id} className={clsx(
                            "flex gap-3 border-l-2 pl-3 py-1 font-mono text-xs md:text-sm animate-in slide-in-from-left-2 duration-200",
                            extraClasses
                        )}>
                            <span className="opacity-50 shrink-0">[{new Date(log.created_at).toLocaleTimeString()}]</span>
                            <span>{log.message}</span>
                        </div>
                    );
                })}
                <div ref={bottomRef} />
            </div>
        </div>
    );
}
