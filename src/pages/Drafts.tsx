import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, Trash2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { getDrafts, deleteDraft, MockDraft } from "@/lib/mockData";

// TODO: Replace with Supabase queries when backend is connected

const Drafts = () => {
  const navigate = useNavigate();
  const [drafts, setDrafts] = useState<MockDraft[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load drafts from localStorage
    const loadedDrafts = getDrafts();
    setDrafts(loadedDrafts);
    setIsLoading(false);
  }, []);

  const handleDelete = (id: string) => {
    const success = deleteDraft(id);
    if (success) {
      setDrafts(getDrafts());
      toast.success("Draft deleted");
    } else {
      toast.error("Failed to delete draft");
    }
  };

  const handleContinueWithAI = (draft: MockDraft) => {
    // Store draft data in session storage for the editor to pick up
    sessionStorage.setItem('editDraft', JSON.stringify({
      id: draft.id,
      topic: draft.topic,
      department: draft.department,
      field: draft.field,
      level: draft.level,
      content: draft.content,
      title: draft.title,
    }));
    navigate('/editor');
    toast.info("Loading draft into editor...");
  };

  const handleDownload = (draft: MockDraft) => {
    const blob = new Blob([draft.content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${draft.title}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Draft downloaded");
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
        <h1 className="text-3xl font-bold">My Drafts</h1>
        <p className="text-muted-foreground">Manage your thesis drafts (stored locally)</p>
      </div>

      {!drafts || drafts.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-12">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No drafts yet</p>
              <p className="text-sm text-muted-foreground">
                Generate your first thesis to get started
              </p>
              <Button className="mt-4" onClick={() => navigate("/dashboard/generator")}>
                Generate Thesis
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {drafts.map((draft) => (
            <Card key={draft.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1 flex-1">
                    <CardTitle className="text-lg">{draft.title}</CardTitle>
                    <CardDescription>
                      {draft.department} • {draft.level}
                    </CardDescription>
                  </div>
                  <Badge className={statusColors[draft.status as keyof typeof statusColors]}>
                    {draft.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-sm text-muted-foreground">
                    <p><strong>Field:</strong> {draft.field}</p>
                    <p><strong>Topic:</strong> {draft.topic}</p>
                    <p><strong>Words:</strong> {draft.word_count.toLocaleString()}</p>
                    <p><strong>Version:</strong> {draft.version}</p>
                    <p><strong>Created:</strong> {format(new Date(draft.created_at), "PPP")}</p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="default"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleContinueWithAI(draft)}
                    >
                      <Sparkles className="mr-2 h-4 w-4" />
                      Continue with AI
                    </Button>
                    <Button variant="secondary" size="sm" className="flex-1">
                      <FileText className="mr-2 h-4 w-4" />
                      View
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDownload(draft)}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(draft.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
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

export default Drafts;
