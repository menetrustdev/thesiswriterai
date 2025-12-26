
import { MessageSquare, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export function MobileChatBubble({ onOpen }: { onOpen: () => void }) {
    return (
        <Button
            onClick={onOpen}
            className="fixed bottom-6 right-6 z-50 h-14 w-14 rounded-full shadow-xl bg-gradient-to-tr from-primary to-purple-600 text-white hover:shadow-2xl hover:scale-105 transition-all duration-300 lg:hidden flex items-center justify-center p-0"
        >
            <div className="relative">
                <MessageSquare className="h-6 w-6" />
                <Sparkles className="h-3 w-3 absolute -top-1 -right-1 text-yellow-300" />
            </div>
        </Button>
    );
}
