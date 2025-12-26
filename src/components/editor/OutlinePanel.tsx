import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { ChevronRight, ChevronDown, FileText } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";

interface OutlineItem {
  id: string;
  title: string;
  level: number;
  children?: OutlineItem[];
}

interface OutlinePanelProps {
  items: OutlineItem[];
  onItemClick: (id: string) => void;
  activeItemId?: string;
}

const OutlineItemComponent = ({
  item,
  onItemClick,
  activeItemId,
  depth = 0,
}: {
  item: OutlineItem;
  onItemClick: (id: string) => void;
  activeItemId?: string;
  depth?: number;
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const hasChildren = item.children && item.children.length > 0;

  return (
    <div>
      <div
        className={cn(
          "flex items-center gap-1 py-1 px-2 rounded-md cursor-pointer hover:bg-muted/50 transition-colors",
          activeItemId === item.id && "bg-primary/10 text-primary"
        )}
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
        onClick={() => onItemClick(item.id)}
      >
        {hasChildren ? (
          <Button
            variant="ghost"
            size="sm"
            className="h-5 w-5 p-0"
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}
          >
            {isExpanded ? (
              <ChevronDown className="h-3 w-3" />
            ) : (
              <ChevronRight className="h-3 w-3" />
            )}
          </Button>
        ) : (
          <span className="w-5" />
        )}
        <span
          className={cn(
            "text-sm truncate",
            item.level === 1 && "font-semibold",
            item.level === 2 && "font-medium"
          )}
        >
          {item.title}
        </span>
      </div>
      {hasChildren && isExpanded && (
        <div>
          {item.children!.map((child) => (
            <OutlineItemComponent
              key={child.id}
              item={child}
              onItemClick={onItemClick}
              activeItemId={activeItemId}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const OutlinePanel = ({
  items,
  onItemClick,
  activeItemId,
}: OutlinePanelProps) => {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-2 p-3 border-b">
        <FileText className="h-4 w-4 text-muted-foreground" />
        <h4 className="text-sm font-medium">Table of Contents</h4>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2">
          {items.length === 0 ? (
            <div className="text-center text-muted-foreground py-8">
              <FileText className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No sections yet</p>
              <p className="text-xs mt-1">
                Add headings to create an outline
              </p>
            </div>
          ) : (
            items.map((item) => (
              <OutlineItemComponent
                key={item.id}
                item={item}
                onItemClick={onItemClick}
                activeItemId={activeItemId}
              />
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
};
