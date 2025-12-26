
import { Button } from "@/components/ui/button";

export function AIReviewBar({
    onApply,
    onReject,
}: {
    onApply: () => void;
    onReject: () => void;
}) {
    return (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 bg-background border rounded-xl shadow-lg px-4 py-2 flex gap-2">
            <Button size="sm" onClick={onApply}>
                Apply changes
            </Button>
            <Button size="sm" variant="outline" onClick={onReject}>
                Reject
            </Button>
        </div>
    );
}
