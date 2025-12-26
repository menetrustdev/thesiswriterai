import { FileText, Type, Clock, BookOpen } from "lucide-react";

interface DocumentStatsProps {
  wordCount: number;
  characterCount: number;
  pageCount: number;
  readingTime: number;
}

export const DocumentStats = ({
  wordCount,
  characterCount,
  pageCount,
  readingTime,
}: DocumentStatsProps) => {
  return (
    <div className="flex items-center gap-4 text-xs text-muted-foreground px-4 py-2 border-t bg-muted/30">
      <div className="flex items-center gap-1">
        <FileText className="h-3 w-3" />
        <span>{wordCount.toLocaleString()} words</span>
      </div>
      <div className="flex items-center gap-1">
        <Type className="h-3 w-3" />
        <span>{characterCount.toLocaleString()} chars</span>
      </div>
      <div className="flex items-center gap-1">
        <BookOpen className="h-3 w-3" />
        <span>{pageCount} pages</span>
      </div>
      <div className="flex items-center gap-1">
        <Clock className="h-3 w-3" />
        <span>{readingTime} min read</span>
      </div>
    </div>
  );
};
