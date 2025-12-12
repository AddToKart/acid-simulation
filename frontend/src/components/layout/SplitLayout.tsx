export function SplitLayout({ left, right }: { left: React.ReactNode; right: React.ReactNode }) {
    return (
        <div className="flex h-screen w-full bg-neutral-950 text-white overflow-hidden font-inter">
            <div className="w-1/2 h-full border-r border-neutral-800 p-8 flex flex-col items-center justify-center relative bg-gradient-to-br from-neutral-900 to-neutral-950">
                {left}
            </div>
            <div className="w-1/2 h-full bg-black p-4 font-mono text-sm overflow-hidden flex flex-col">
                {right}
            </div>
        </div>
    );
}
