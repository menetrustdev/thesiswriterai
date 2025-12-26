import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FileText, Download, FolderOpen, ChevronDown, Calendar, Clock } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { getDrafts, MockDraft } from "@/lib/mockData";

// TODO: Replace with Supabase queries when backend is connected

const Documents = () => {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState<MockDraft[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load documents from localStorage
    const loadedDocs = getDrafts();
    setDocuments(loadedDocs);
    setIsLoading(false);
  }, []);

  const getPlainText = (html: string) => {
    const div = document.createElement("div");
    div.innerHTML = html;
    return div.textContent || div.innerText || "";
  };

  const handleOpen = (doc: MockDraft) => {
    // Store document data in session storage and navigate to editor
    sessionStorage.setItem('editDraft', JSON.stringify({
      id: doc.id,
      topic: doc.topic,
      department: doc.department,
      field: doc.field,
      level: doc.level,
      content: doc.content,
      title: doc.title,
    }));
    navigate('/editor');
  };

  const handleDownload = (doc: MockDraft, format: 'pdf' | 'docx' | 'txt') => {
    const plainText = getPlainText(doc.content);

    if (format === 'pdf') {
      // Create a printable HTML document and trigger print
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
          <head>
            <title>${doc.title}</title>
            <style>
              body { 
                font-family: 'Times New Roman', Times, serif; 
                font-size: 12pt; 
                line-height: 2; 
                margin: 1in; 
                color: black;
              }
              h1 { font-size: 24pt; font-weight: bold; margin-bottom: 12pt; }
              h2 { font-size: 18pt; font-weight: bold; margin-bottom: 10pt; }
              h3 { font-size: 14pt; font-weight: bold; margin-bottom: 8pt; }
              p { margin-bottom: 12pt; text-align: justify; }
            </style>
          </head>
          <body>${doc.content}</body>
          </html>
        `);
        printWindow.document.close();
        printWindow.print();
      }
      toast.success("Print dialog opened - save as PDF");
      return;
    }

    if (format === 'docx') {
      // Export as HTML (can be opened in Word)
      const blob = new Blob([`
        <!DOCTYPE html>
        <html>
        <head><meta charset="utf-8"><title>${doc.title}</title></head>
        <body>${doc.content}</body>
        </html>
      `], { type: "application/msword" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${doc.title}.doc`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Downloaded as DOC (can be opened in Word)");
      return;
    }

    if (format === 'txt') {
      const blob = new Blob([plainText], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${doc.title}.txt`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Downloaded as TXT");
      return;
    }
  };

  const statusColors = {
    generated: "bg-blue-500",
    reviewed: "bg-yellow-500",
    revised: "bg-green-500",
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/4"></div>
          <div className="h-32 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Documents</h1>
        <p className="text-muted-foreground">View and manage all your generated thesis documents</p>
      </div>

      {!documents || documents.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No documents yet</p>
              <p className="text-sm text-muted-foreground">
                Generate your first thesis to see it here
              </p>
              <Button className="mt-4" onClick={() => navigate("/dashboard/generator")}>
                Generate Thesis
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {documents.map((doc) => (
            <Card key={doc.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between gap-4">
                  {/* Document Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <FileText className="h-5 w-5 text-primary shrink-0" />
                      <h3 className="font-semibold text-lg truncate">{doc.title}</h3>
                      <Badge className={`${statusColors[doc.status as keyof typeof statusColors]} shrink-0`}>
                        {doc.status}
                      </Badge>
                    </div>

                    <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        <span>Created: {format(new Date(doc.created_at), "MMM d, yyyy")}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        <span>Last edited: {format(new Date(doc.updated_at), "MMM d, yyyy 'at' h:mm a")}</span>
                      </div>
                      <div>
                        <span>{doc.word_count.toLocaleString()} words</span>
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => handleOpen(doc)}
                    >
                      <FolderOpen className="mr-2 h-4 w-4" />
                      Open
                    </Button>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm">
                          <Download className="mr-2 h-4 w-4" />
                          Download
                          <ChevronDown className="ml-2 h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleDownload(doc, 'pdf')}>
                          <FileText className="mr-2 h-4 w-4" />
                          PDF
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDownload(doc, 'docx')}>
                          <FileText className="mr-2 h-4 w-4" />
                          DOCX
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDownload(doc, 'txt')}>
                          <FileText className="mr-2 h-4 w-4" />
                          TXT
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Documents;
