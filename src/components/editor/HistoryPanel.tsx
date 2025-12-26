import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Clock, RotateCcw, Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

interface HistoryEntry {
  id: string;
  timestamp: Date;
  action: string;
  description: string;
  canRevert: boolean;
}

interface HistoryPanelProps {
  history: HistoryEntry[];
  currentIndex: number;
  onRevert: (id: string) => void;
  onPreview: (id: string) => void;
}

export const HistoryPanel = ({
  history,
  currentIndex,
  onRevert,
  onPreview,
}: HistoryPanelProps) => {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 p-3 border-b">
        <Clock className="h-4 w-4 text-muted-foreground" />
        <h4 className="text-sm font-medium">Version History</h4>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {history.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No history yet</p>
              <p className="text-xs mt-1">
                Changes will be tracked automatically
              </p>
            </div>
          ) : (
            history.map((entry, index) => (
              <div
                key={entry.id}
                className={cn(
                  "p-2 rounded-md border transition-colors",
                  index === currentIndex
                    ? "border-primary bg-primary/5"
                    : "border-transparent hover:bg-muted/50"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{entry.action}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {entry.description}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {format(entry.timestamp, "MMM d, h:mm a")}
                    </p>
                  </div>
                  <div className="flex gap-1 flex-shrink-0">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 w-7 p-0"
                      onClick={() => onPreview(entry.id)}
                      title="Preview this version"
                    >
                      <Eye className="h-3 w-3" />
                    </Button>
                    {entry.canRevert && index !== currentIndex && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0"
                        onClick={() => onRevert(entry.id)}
                        title="Revert to this version"
                      >
                        <RotateCcw className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
};
