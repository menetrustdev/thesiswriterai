import { Progress } from "@/components/ui/progress";
import { CheckCircle2, Circle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface Section {
  id: string;
  name: string;
  status: "pending" | "generating" | "completed";
  progress?: number;
}

interface ProgressPanelProps {
  sections: Section[];
  currentSection: string | null;
  overallProgress: number;
}

export const ProgressPanel = ({
  sections,
  currentSection,
  overallProgress,
}: ProgressPanelProps) => {
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium">Overall Progress</span>
          <span className="text-muted-foreground">{Math.round(overallProgress)}%</span>
        </div>
        <Progress value={overallProgress} className="h-2" />
      </div>

      <div className="space-y-1">
        <h4 className="text-sm font-medium mb-3">Document Sections</h4>
        {sections.map((section) => (
          <div
            key={section.id}
            className={cn(
              "flex items-center gap-3 p-2 rounded-md transition-colors",
              section.id === currentSection && "bg-primary/10",
              section.status === "completed" && "text-muted-foreground"
            )}
          >
            {section.status === "pending" && (
              <Circle className="h-4 w-4 text-muted-foreground" />
            )}
            {section.status === "generating" && (
              <Loader2 className="h-4 w-4 text-primary animate-spin" />
            )}
            {section.status === "completed" && (
              <CheckCircle2 className="h-4 w-4 text-green-500" />
            )}
            <span className="text-sm flex-1 truncate">{section.name}</span>
            {section.status === "generating" && section.progress !== undefined && (
              <span className="text-xs text-muted-foreground">
                {Math.round(section.progress)}%
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
