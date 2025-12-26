
import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { ScrollArea } from "@/components/ui/scroll-area";
import { EditorToolbar } from "@/components/editor/EditorToolbar";
import { ProgressPanel } from "@/components/editor/ProgressPanel";
import { EditorChatPanel } from "@/components/editor/EditorChatPanel";
import { AIHistoryDrawer } from "@/components/editor/AIHistoryDrawer";
import { AIReviewBar } from "@/components/editor/AIReviewBar";
import { MobileChatBubble } from "@/components/editor/MobileChatBubble";
import { HistoryPanel } from "@/components/editor/HistoryPanel";
import { DocumentStats } from "@/components/editor/DocumentStats";
import { OutlinePanel } from "@/components/editor/OutlinePanel";
import { RichTextEditor, RichTextEditorHandle } from "@/components/editor/RichTextEditor";
import { useStreamingAI } from "@/hooks/useStreamingAI";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, Save, ArrowLeft, Minimize2, Maximize2, MessageSquare, Clock } from "lucide-react";

// --- Types ---
interface Section {
  id: string;
  name: string;
  status: "pending" | "generating" | "completed";
  progress: number;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp?: Date;
}

interface HistoryEntry {
  id: string;
  timestamp: Date;
  action: string;
  description: string;
  canRevert: boolean;
}

interface OutlineItem {
  id: string;
  title: string;
  level: number;
  children?: OutlineItem[];
}

// --- Helpers ---
const tiptapJsonToHtml = (json: any) => {
  if (!json || !json.content) return "";
  const processNode = (node: any): string => {
    if (node.type === "text") return node.text || "";
    if (node.type === "paragraph") return `<p>${node.content?.map(processNode).join("") || ""}</p>`;
    if (node.type === "heading") return `<h${node.attrs?.level || 1}>${node.content?.map(processNode).join("") || ""}</h${node.attrs?.level || 1}>`;
    if (node.content) return node.content.map(processNode).join("");
    return "";
  };
  return json.content.map(processNode).join("");
};

const getPlainText = (html: string) => {
  const div = document.createElement("div");
  div.innerHTML = html;
  return div.textContent || "";
};


const ThesisEditor = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const documentId = searchParams.get("id");
  const [isGenerating, setIsGenerating] = useState(false);
  const [sections, setSections] = useState<Section[]>([]);
  const [currentSection, setCurrentSection] = useState<string | null>(null);
  const [overallProgress, setOverallProgress] = useState(0);

  const [content, setContent] = useState("");

  // AI Integration States
  const [messages, setMessages] = useState<Message[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [aiHistory, setAiHistory] = useState<any[]>([]);
  const [pendingAIEdit, setPendingAIEdit] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [outline, setOutline] = useState<OutlineItem[]>([]);
  const [leftPanelTab, setLeftPanelTab] = useState("progress");
  const [fontSize, setFontSize] = useState(12);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [documentTitle, setDocumentTitle] = useState<string>("Thesis Editor");
  const editorRef = useRef<RichTextEditorHandle>(null);

  const plainText = getPlainText(content);
  const wordCount = plainText.trim() ? plainText.trim().split(/\s+/).length : 0;
  const characterCount = plainText.length;
  const pageCount = Math.max(1, Math.ceil(wordCount / 250));
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  useEffect(() => {
    if (documentId) {
      loadDocument(documentId);
    }
  }, [documentId]);

  const loadDocument = async (id: string) => {
    try {
      const { data: document, error: docError } = await supabase
        .from("documents")
        .select("*")
        .eq("id", id)
        .single();

      if (docError) throw docError;

      setDocumentTitle(document.title);
      // Fallback if no JSON
      const htmlContent = document.content_json ? tiptapJsonToHtml(document.content_json) : "<p>Start writing...</p>";
      setContent(htmlContent);

      // Load sections
      const { data: dbSections, error: secError } = await supabase
        .from("document_sections")
        .select("*")
        .eq("document_id", id)
        .order("order_index", { ascending: true });

      if (secError) throw secError;

      setSections(dbSections.map((s: any) => ({
        id: s.id,
        name: s.title,
        status: s.content_json?.content?.length > 1 ? "completed" : "pending",
        progress: s.content_json?.content?.length > 1 ? 100 : 0
      })));

      updateOutlineFromContent(htmlContent);
      addHistoryEntry("Document loaded", "Loaded document from database");
    } catch (error: any) {
      console.error("Error loading document:", error);
      toast.error("Failed to load document");
    }
  };

  const updateOutlineFromContent = (html: string) => {
    const div = document.createElement("div");
    div.innerHTML = html;
    const headings = div.querySelectorAll("h1, h2, h3");
    const items: OutlineItem[] = [];
    let currentH1: OutlineItem | null = null;
    let currentH2: OutlineItem | null = null;

    headings.forEach((heading, index) => {
      const level = parseInt(heading.tagName.charAt(1));
      const item: OutlineItem = {
        id: `heading-${index}`,
        title: heading.textContent || "",
        level,
        children: [],
      };

      if (level === 1) {
        items.push(item);
        currentH1 = item;
        currentH2 = null;
      } else if (level === 2 && currentH1) {
        currentH1.children!.push(item);
        currentH2 = item;
      } else if (level === 3 && currentH2) {
        currentH2.children!.push(item);
      } else if (level === 3 && currentH1) {
        currentH1.children!.push(item);
      }
    });

    setOutline(items);
  };

  const addHistoryEntry = (action: string, description: string) => {
    const entry: HistoryEntry = {
      id: Date.now().toString(),
      timestamp: new Date(),
      action,
      description,
      canRevert: true,
    };
    setHistory((prev) => [entry, ...prev]);
    setHistoryIndex(0);
  };

  // --- AI FEATURES START ---
  const { streamText } = useStreamingAI();

  const wrapAIEdit = (html: string) =>
    `<mark data-ai-edit="true" class="bg-yellow-200 dark:bg-yellow-500/30 rounded-sm px-0.5 box-decoration-clone">${html}</mark>`;

  const removeAIHighlights = useCallback(() => {
    setContent((c) =>
      c.replace(/<mark[^>]*data-ai-edit[^>]*>(.*?)<\/mark>/gis, "$1")
    );
  }, []);

  const handleAIPrompt = async (prompt: string) => {
    // Add user message
    setMessages((m) => [
      ...m,
      {
        id: crypto.randomUUID(),
        role: "user",
        content: prompt,
        timestamp: new Date(),
      },
    ]);
    setIsThinking(true);

    const id = crypto.randomUUID();
    setMessages((m) => [
      ...m,
      {
        id,
        role: "assistant",
        content: "",
        timestamp: new Date(),
      },
    ]);

    try {
      // For now, we'll use a simulated stream but we could call an Edge Function here
      let aiText = "I rewrote the selected section to improve clarity, flow, and academic tone.";
      await streamText(aiText, (partial) => {
        setMessages((msgs) =>
          msgs.map((m) => (m.id === id ? { ...m, content: partial } : m))
        );
      });

      setContent((c) => c + wrapAIEdit(`<p>AI suggestion based on: ${prompt}</p>`));
      setPendingAIEdit(true);

      setAiHistory((h) => [
        {
          id: crypto.randomUUID(),
          section: "Editor",
          action: prompt,
          timestamp: Date.now()
        },
        ...h,
      ]);

    } catch (error: any) {
      toast.error("AI edit failed");
    } finally {
      setIsThinking(false);
    }
  };

  const applyAI = () => {
    removeAIHighlights();
    setPendingAIEdit(false);
    toast.success("Changes applied");
    addHistoryEntry("AI Edit Applied", "Applied AI generated changes");
    handleSave(); // Auto-save after AI edit
  };

  const rejectAI = () => {
    setContent((c) => c.replace(/<mark[^>]*data-ai-edit[^>]*>.*?<\/mark>/gis, ""));
    setPendingAIEdit(false);
    toast.info("Changes rejected");
  };

  // --- CITATION FEATURES START ---
  const handleAddCitation = async () => {
    const query = prompt("Enter DOI or Title to cite:");
    if (!query) return;

    toast.loading("Fetching citation...");
    try {
      const { data, error } = await supabase.functions.invoke('fetch-citation', {
        body: { query }
      });

      if (error) throw error;

      // Save to database
      const { error: dbError } = await supabase.from('citations').insert({
        document_id: documentId,
        doi: data.doi,
        metadata: data,
        bibtex: data.bibtex
      });

      if (dbError) throw dbError;

      // Insert into editor
      const citationText = `(${data.authors[0]?.family || 'Unknown'}, ${data.year || 'n.d.'})`;
      editorRef.current?.editor?.commands.insertContent(citationText);

      toast.success("Citation added!");
    } catch (e: any) {
      toast.error(`Citation failed: ${e.message}`);
    } finally {
      toast.dismiss();
    }
  };

  const handleExport = async (format: "pdf" | "docx" | "txt") => {
    if (!documentId) return;
    if (format === "txt") {
      const editorContent = editorRef.current?.getContent() || content;
      const plainTextContent = getPlainText(editorContent);
      const blob = new Blob([plainTextContent], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${documentTitle}.txt`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Exported as TXT");
      return;
    }
    // Call Edge Function for PDF/DOCX
    try {
      toast.info(`Preparing ${format.toUpperCase()} export...`);
      const { data, error } = await supabase.functions.invoke('export-pdf', {
        body: { document_id: documentId, format }
      });
      if (error) throw error;
      toast.success(`${format.toUpperCase()} ready!`);
      if (data?.download_url) window.open(data.download_url, '_blank');
    } catch (e: any) {
      toast.error(`Export failed: ${e.message}`);
    }
  };

  const handleFormat = (command: string, value?: string) => {
    if (command === "toggleChat") {
      setLeftPanelTab("chat");
      if (isFullscreen) {
        // Maybe toggle a floating panel? For now just switch tab.
      }
      return;
    }
    if (editorRef.current) {
      editorRef.current.execCommand(command, value);
      setTimeout(() => {
        if (editorRef.current) updateOutlineFromContent(editorRef.current.getContent());
      }, 0);
    }
  };

  const handleUndo = () => historyIndex < history.length - 1 && setHistoryIndex(p => p + 1);
  const handleRedo = () => historyIndex > 0 && setHistoryIndex(p => p - 1);
  const handleRevert = (id: string) => {
    const idx = history.findIndex(h => h.id === id);
    if (idx !== -1) {
      setHistoryIndex(idx);
      toast.success("Reverted");
    }
  };
  const handlePreview = (id: string) => toast.info("Previewing...");

  const handleSave = async () => {
    if (!documentId) return;
    setIsSaving(true);
    try {
      const editorContent = editorRef.current?.getContent() || content;
      const contentJson = {
        type: "doc",
        content: [{ type: "paragraph", content: [{ type: "text", text: getPlainText(editorContent) }] }]
      };
      const { error } = await supabase
        .from("documents")
        .update({
          content_json: contentJson,
          word_count: wordCount,
          updated_at: new Date().toISOString()
        })
        .eq("id", documentId);

      if (error) throw error;
      toast.success("Changes saved");
      addHistoryEntry("Saved", "Document saved to database");
    } catch (error: any) {
      toast.error(error.message || "Failed to save");
    } finally {
      setIsSaving(false);
    }
  };

  const handleOutlineClick = (id: string) => {
    // Scroll implementation placeholder
  };

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="no-print border-b px-4 py-2 flex items-center justify-between bg-background/95 backdrop-blur">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate("/dashboard/documents")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div className="h-6 w-px bg-border" />
          <h1 className="font-semibold truncate max-w-[300px]">
            {documentTitle}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsFullscreen(!isFullscreen)}
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </Button>
          <Button variant="outline" size="sm" onClick={handleSave} disabled={isSaving}>
            {isSaving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
            Save Draft
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <ResizablePanelGroup direction="horizontal">
          {!isFullscreen && (
            <>
              <ResizablePanel defaultSize={25} minSize={20} maxSize={40} className="no-print">
                <div className="h-full flex flex-col border-r">
                  <Tabs value={leftPanelTab} onValueChange={setLeftPanelTab} className="flex-1 flex flex-col">
                    <TabsList className="grid grid-cols-3 mx-2 mt-2">
                      <TabsTrigger value="progress" className="text-xs">
                        <Loader2 className="h-3 w-3 mr-1" />
                        Progress
                      </TabsTrigger>
                      <TabsTrigger value="chat" className="text-xs">
                        <MessageSquare className="h-3 w-3 mr-1" />
                        AI Chat
                      </TabsTrigger>
                      <TabsTrigger value="history" className="text-xs">
                        <Clock className="h-3 w-3 mr-1" />
                        History
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="progress" className="flex-1 p-3 mt-0 overflow-auto">
                      <ProgressPanel
                        sections={sections}
                        currentSection={currentSection}
                        overallProgress={overallProgress}
                      />
                    </TabsContent>

                    <TabsContent value="chat" className="flex-1 mt-0 overflow-hidden h-full">
                      <EditorChatPanel
                        messages={messages}
                        onSend={handleAIPrompt}
                        isThinking={isThinking}
                      />
                    </TabsContent>

                    <TabsContent value="history" className="flex-1 mt-0 overflow-hidden">
                      <HistoryPanel
                        history={history}
                        currentIndex={historyIndex}
                        onRevert={handleRevert}
                        onPreview={handlePreview}
                      />
                      <div className="p-4 border-t">
                        <Button variant="outline" className="w-full" onClick={() => setHistoryOpen(true)}>
                          <Clock className="h-4 w-4 mr-2" />
                          View AI Edit History
                        </Button>
                      </div>
                    </TabsContent>
                  </Tabs>

                  <div className="border-t h-[200px]">
                    <OutlinePanel items={outline} onItemClick={handleOutlineClick} />
                  </div>
                </div>
              </ResizablePanel>
              <ResizableHandle withHandle className="no-print" />
            </>
          )}

          <ResizablePanel defaultSize={75}>
            <div className="h-full flex flex-col">
              <div className="no-print">
                <EditorToolbar
                  onExport={handleExport}
                  onUndo={handleUndo}
                  onRedo={handleRedo}
                  canUndo={historyIndex < history.length - 1}
                  canRedo={historyIndex > 0}
                  onFormat={(cmd, val) => {
                    if (cmd === 'addCitation') {
                      handleAddCitation();
                    } else {
                      handleFormat(cmd, val);
                    }
                  }}
                  fontSize={fontSize}
                  onFontSizeChange={setFontSize}
                />
              </div>

              <ScrollArea className="flex-1">
                <div className="p-8 max-w-4xl mx-auto bg-background print-content">
                  <div className="min-h-[80vh] bg-card border rounded-lg shadow-sm p-8 prose prose-sm dark:prose-invert max-w-none">
                    <RichTextEditor
                      ref={editorRef}
                      content={content}
                      onChange={(html) => {
                        setContent(html);
                        updateOutlineFromContent(html);
                      }}
                      fontSize={fontSize}
                      placeholder="Your thesis content will appear here..."
                      className="focus:outline-none"
                    />
                  </div>
                </div>
              </ScrollArea>

              <div className="no-print">
                <DocumentStats
                  wordCount={wordCount}
                  characterCount={characterCount}
                  pageCount={pageCount}
                  readingTime={readingTime}
                />
              </div>
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>

      <MobileChatBubble onOpen={() => setChatOpen(true)} />

      <Sheet open={chatOpen} onOpenChange={setChatOpen}>
        <SheetContent side="bottom" className="h-[80vh] p-0">
          <div className="h-full pt-6">
            <EditorChatPanel
              messages={messages}
              onSend={handleAIPrompt}
              isThinking={isThinking}
            />
          </div>
        </SheetContent>
      </Sheet>

      <AIHistoryDrawer
        open={historyOpen}
        onOpenChange={setHistoryOpen}
        history={aiHistory}
      />

      {pendingAIEdit && (
        <AIReviewBar onApply={applyAI} onReject={rejectAI} />
      )}
    </div>
  );
};

export default ThesisEditor;
