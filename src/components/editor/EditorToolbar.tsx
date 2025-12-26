import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Bold,
  Italic,
  Underline,
  Heading1,
  Heading2,
  Heading3,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Quote,
  Table,
  Image,
  Link,
  Undo,
  Redo,
  Download,
  FileText,
  File,
  Printer,
  Search,
  Replace,
  Subscript,
  Superscript,
  Strikethrough,
  Code,
  Minus,
  Plus,
  MessageSquare,
} from "lucide-react";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface EditorToolbarProps {
  onExport: (format: "pdf" | "docx" | "txt") => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onFormat: (command: string, value?: string) => void;
  fontSize: number;
  onFontSizeChange: (size: number) => void;
}

const ToolbarButton = ({
  icon: Icon,
  label,
  onClick,
  active = false,
  disabled = false,
}: {
  icon: React.ElementType;
  label: string;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
}) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <Button
        variant={active ? "secondary" : "ghost"}
        size="sm"
        onClick={onClick}
        disabled={disabled}
        className="h-8 w-8 p-0"
      >
        <Icon className="h-4 w-4" />
      </Button>
    </TooltipTrigger>
    <TooltipContent side="bottom">
      <p className="text-xs">{label}</p>
    </TooltipContent>
  </Tooltip>
);

export const EditorToolbar = ({
  onExport,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onFormat,
  fontSize,
  onFontSizeChange,
}: EditorToolbarProps) => {
  return (
    <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10">
      <div className="flex items-center gap-1 p-2 flex-wrap">
        {/* Undo/Redo */}
        <ToolbarButton icon={Undo} label="Undo (Ctrl+Z)" onClick={onUndo} disabled={!canUndo} />
        <ToolbarButton icon={Redo} label="Redo (Ctrl+Y)" onClick={onRedo} disabled={!canRedo} />

        <Separator orientation="vertical" className="h-6 mx-1" />

        {/* Font Size */}
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
            onClick={() => onFontSizeChange(Math.max(8, fontSize - 1))}
          >
            <Minus className="h-3 w-3" />
          </Button>
          <Select
            value={fontSize.toString()}
            onValueChange={(v) => onFontSizeChange(parseInt(v))}
          >
            <SelectTrigger className="h-8 w-16 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 32, 36, 48, 72].map((size) => (
                <SelectItem key={size} value={size.toString()}>
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
            onClick={() => onFontSizeChange(Math.min(72, fontSize + 1))}
          >
            <Plus className="h-3 w-3" />
          </Button>
        </div>

        <Separator orientation="vertical" className="h-6 mx-1" />

        {/* Text Formatting */}
        <ToolbarButton icon={Bold} label="Bold (Ctrl+B)" onClick={() => onFormat("bold")} />
        <ToolbarButton icon={Italic} label="Italic (Ctrl+I)" onClick={() => onFormat("italic")} />
        <ToolbarButton icon={Underline} label="Underline (Ctrl+U)" onClick={() => onFormat("underline")} />
        <ToolbarButton icon={Strikethrough} label="Strikethrough" onClick={() => onFormat("strikeThrough")} />
        <ToolbarButton icon={Subscript} label="Subscript" onClick={() => onFormat("subscript")} />
        <ToolbarButton icon={Superscript} label="Superscript" onClick={() => onFormat("superscript")} />

        <Separator orientation="vertical" className="h-6 mx-1" />

        {/* Headings */}
        <ToolbarButton icon={Heading1} label="Heading 1" onClick={() => onFormat("formatBlock", "h1")} />
        <ToolbarButton icon={Heading2} label="Heading 2" onClick={() => onFormat("formatBlock", "h2")} />
        <ToolbarButton icon={Heading3} label="Heading 3" onClick={() => onFormat("formatBlock", "h3")} />

        <Separator orientation="vertical" className="h-6 mx-1" />

        {/* Alignment */}
        <ToolbarButton icon={AlignLeft} label="Align Left" onClick={() => onFormat("justifyLeft")} />
        <ToolbarButton icon={AlignCenter} label="Align Center" onClick={() => onFormat("justifyCenter")} />
        <ToolbarButton icon={AlignRight} label="Align Right" onClick={() => onFormat("justifyRight")} />
        <ToolbarButton icon={AlignJustify} label="Justify" onClick={() => onFormat("justifyFull")} />

        <Separator orientation="vertical" className="h-6 mx-1" />

        {/* Lists */}
        <ToolbarButton icon={List} label="Bullet List" onClick={() => onFormat("insertUnorderedList")} />
        <ToolbarButton icon={ListOrdered} label="Numbered List" onClick={() => onFormat("insertOrderedList")} />
        <ToolbarButton icon={Quote} label="Block Quote" onClick={() => onFormat("formatBlock", "blockquote")} />
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0"
          onClick={() => onFormat("addCitation")}
          title="Add Citation"
        >
          <span className="text-xs font-serif font-bold">"</span>
        </Button>
        <ToolbarButton icon={Code} label="Code Block" onClick={() => onFormat("formatBlock", "pre")} />

        <Separator orientation="vertical" className="h-6 mx-1" />

        {/* Insert */}
        <ToolbarButton icon={Table} label="Insert Table" onClick={() => onFormat("table")} />
        <ToolbarButton icon={Image} label="Insert Image" onClick={() => onFormat("image")} />
        <ToolbarButton icon={Link} label="Insert Link" onClick={() => onFormat("link")} />

        <Separator orientation="vertical" className="h-6 mx-1" />

        {/* Search */}
        <ToolbarButton icon={Search} label="Find" onClick={() => onFormat("find")} />
        <ToolbarButton icon={Replace} label="Replace" onClick={() => onFormat("replace")} />

        <Separator orientation="vertical" className="h-6 mx-1" />

        <Button
          variant="ghost"
          size="sm"
          onClick={() => onFormat("toggleChat")}
          className="text-purple-600 hover:text-purple-700 hover:bg-purple-50"
        >
          <MessageSquare className="h-4 w-4 mr-2" />
          AI Chat
        </Button>

        <div className="flex-1" />

        {/* Export */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="gap-2">
              <Download className="h-4 w-4" />
              Export
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onExport("pdf")}>
              <FileText className="mr-2 h-4 w-4" />
              Export as PDF
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onExport("docx")}>
              <File className="mr-2 h-4 w-4" />
              Export as DOCX
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onExport("txt")}>
              <FileText className="mr-2 h-4 w-4" />
              Export as TXT
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => window.print()}>
              <Printer className="mr-2 h-4 w-4" />
              Print
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
};
