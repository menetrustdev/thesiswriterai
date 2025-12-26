
import { Button } from "@/components/ui/button";
import { Check, X, Sparkles } from "lucide-react";

export function AIReviewBar({
    onApply,
    onReject,
}: {
    onApply: () => void;
    onReject: () => void;
}) {
    return (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="bg-background/80 backdrop-blur-md border rounded-full shadow-lg pl-4 pr-2 py-2 flex items-center gap-4 ring-1 ring-black/5 dark:ring-white/10">
                <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <Sparkles className="h-4 w-4 text-purple-500 animate-pulse" />
                    <span>AI generated changes</span>
                </div>
                <div className="flex items-center gap-1">
                    <Button size="sm" onClick={onApply} className="rounded-full h-8 px-4 gap-1.5 bg-green-600 hover:bg-green-700 text-white border-none">
                        <Check className="h-3.5 w-3.5" />
                        Apply
                    </Button>
                    <Button size="sm" variant="ghost" onClick={onReject} className="rounded-full h-8 px-4 gap-1.5 hover:bg-red-100 hover:text-red-700 dark:hover:bg-red-900/30 dark:hover:text-red-400">
                        <X className="h-3.5 w-3.5" />
                        Reject
                    </Button>
                </div>
            </div>
        </div>
    );
}
