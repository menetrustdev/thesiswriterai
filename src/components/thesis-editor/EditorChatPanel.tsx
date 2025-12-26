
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
        <div className="flex flex-col h-full bg-background border rounded-xl">
            <ScrollArea className="flex-1 p-4 space-y-4">
                {messages.map((m) => (
                    <div
                        key={m.id}
                        className={`max-w-[80%] rounded-lg px-4 py-2 text-sm ${m.role === "user"
                                ? "ml-auto bg-primary text-primary-foreground"
                                : "bg-muted"
                            }`}
                    >
                        {m.content}
                    </div>
                ))}

                {isThinking && (
                    <div className="flex items-center gap-2 text-muted-foreground text-sm">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        AI is thinking…
                    </div>
                )}
            </ScrollArea>

            <div className="border-t p-3 flex gap-2">
                <Input
                    placeholder="Ask AI to edit, rewrite, expand…"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && send()}
                />
                <Button size="icon" onClick={send}>
                    <Send className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
}
