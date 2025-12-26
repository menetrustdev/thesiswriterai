
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Clock, History } from "lucide-react";

export function AIHistoryDrawer({
    open,
    onOpenChange,
    history,
}: {
    open: boolean;
    onOpenChange: (v: boolean) => void;
    history: any[];
}) {
    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent side="right" className="w-[360px] sm:w-[400px]">
                <SheetHeader>
                    <SheetTitle className="flex items-center gap-2">
                        <History className="h-5 w-5 text-primary" />
                        AI Edit History
                    </SheetTitle>
                </SheetHeader>
                <div className="mt-6 space-y-4 pr-1">
                    {history.length === 0 ? (
                        <div className="text-center py-10 text-muted-foreground">
                            <Clock className="h-10 w-10 mx-auto mb-3 opacity-20" />
                            <p>No AI edits yet</p>
                        </div>
                    ) : (
                        history.map((h) => (
                            <div key={h.id} className="border rounded-xl p-4 bg-card hover:bg-muted/50 transition-colors shadow-sm">
                                <div className="flex justify-between items-start mb-2">
                                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary">{h.section}</span>
                                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                                        <Clock className="h-3 w-3" />
                                        {new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                                <p className="text-sm font-medium leading-normal">{h.action}</p>
                            </div>
                        ))
                    )}
                </div>
            </SheetContent>
        </Sheet>
    );
}
