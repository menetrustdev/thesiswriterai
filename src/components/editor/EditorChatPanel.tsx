
import { useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Send } from "lucide-react";

export function EditorChatPanel({
    messages,
    onSend,
    isThinking,
}: {
    messages: any[];
    onSend: (prompt: string) => void;
    isThinking: boolean;
}) {
    const [prompt, setPrompt] = useState("");

    const send = () => {
        if (!prompt.trim()) return;
        onSend(prompt);
        setPrompt("");
    };

    return (
        <div className="flex flex-col h-full bg-background/50 backdrop-blur-sm border rounded-xl overflow-hidden">
            <ScrollArea className="flex-1 p-4 space-y-4">
                {messages.map((m) => (
                    <div
                        key={m.id}
                        className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm shadow-sm ${m.role === "user"
                                ? "ml-auto bg-primary text-primary-foreground rounded-br-none"
                                : "bg-muted text-foreground rounded-bl-none"
                            }`}
                    >
                        {m.content}
                    </div>
                ))}
                {isThinking && (
                    <div className="flex items-center gap-2 text-muted-foreground text-sm bg-muted/50 w-fit px-3 py-1.5 rounded-full animate-pulse">
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        AI is thinking…
                    </div>
                )}
            </ScrollArea>
            <div className="border-t p-3 bg-muted/20">
                <div className="flex gap-2 relative">
                    <Input
                        placeholder="Ask AI to edit, rewrite, expand…"
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && send()}
                        className="rounded-full pr-12 shadow-sm focus-visible:ring-primary/20"
                    />
                    <Button
                        size="icon"
                        onClick={send}
                        className="absolute right-1 top-1 h-8 w-8 rounded-full"
                        disabled={!prompt.trim() || isThinking}
                    >
                        <Send className="h-4 w-4" />
                    </Button>
                </div>
            </div>
        </div>
    );
}
