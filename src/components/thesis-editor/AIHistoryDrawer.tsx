
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Clock } from "lucide-react";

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
            <SheetContent side="right" className="w-[360px]">
                <SheetHeader>
                    <SheetTitle className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        AI Edit History
                    </SheetTitle>
                </SheetHeader>

                <div className="mt-4 space-y-3">
                    {history.map((h) => (
                        <div key={h.id} className="border rounded-lg p-3 bg-muted text-sm">
                            <p className="font-medium">{h.section}</p>
                            <p className="text-muted-foreground">{h.action}</p>
                            <p className="text-xs text-muted-foreground mt-1">
                                {new Date(h.timestamp).toLocaleString()}
                            </p>
                        </div>
                    ))}
                </div>
            </SheetContent>
        </Sheet>
    );
}
