
import { MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";

export function MobileChatBubble({ onOpen }: { onOpen: () => void }) {
    return (
        <Button
            onClick={onOpen}
            className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full shadow-lg lg:hidden"
        >
            <MessageSquare className="h-6 w-6" />
        </Button>
    );
}
