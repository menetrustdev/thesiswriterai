import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Upload, X, FileText, Star, CheckCircle, AlertCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface ScoreResult {
  overall_score: number;
  category_scores: {
    category: string;
    score: number;
    justification: string;
  }[];
  strengths: string[];
  weaknesses: string[];
  academic_level_alignment: string;
  plagiarism_assessment: string;
  final_examiner_summary: string;
}

const ThesisScorer = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedFile, setUploadedFile] = useState<{ name: string; content: string } | null>(null);
  const [isScoring, setIsScoring] = useState(false);
  const [scoreResult, setScoreResult] = useState<ScoreResult | null>(null);

  // Metadata state
  const [title, setTitle] = useState("");
  const [academicLevel, setAcademicLevel] = useState("undergraduate");
  const [department, setDepartment] = useState("");

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = [
      'text/plain',
      'application/pdf', // Note: PDF text extraction on client is tricky, assuming text/md for now effectively
      'application/json',
      'text/markdown'
    ];

    // Simple client-side text extraction for now. 
    // In production, you'd upload the binary and have the server parse it (e.g. pdf-parse).
    // For this demo, we'll try to read as text.
    try {
      if (file.type === 'application/pdf') {
        toast.info("PDF parsing is experimental. Uploading raw text is recommended.");
        // Fallback or user prompt could go here. For now, we attempt text read.
      }

      const content = await file.text();
      setUploadedFile({ name: file.name, content: content.slice(0, 100000) }); // Limit client-side read
      setScoreResult(null);
      toast.success(`${file.name} uploaded successfully`);
    } catch (error) {
      toast.error("Failed to read file");
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeFile = () => {
    setUploadedFile(null);
    setScoreResult(null);
  };

  const handleScore = async () => {
    if (!uploadedFile) {
      toast.error("Please upload a document first");
      return;
    }
    if (!title || !department) {
      toast.error("Please fill in the thesis details");
      return;
    }

    setIsScoring(true);

    try {
      const { data, error } = await supabase.functions.invoke('score-thesis', {
        body: {
          text: uploadedFile.content,
          metadata: {
            title,
            academic_level: academicLevel,
            department
          }
        }
      });

      if (error) throw error;

      setScoreResult(data);
      toast.success("Thesis scored successfully!");
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Failed to score thesis");
    } finally {
      setIsScoring(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-500";
    if (score >= 60) return "text-yellow-500";
    return "text-red-500";
  };

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold">Thesis Scorer</h1>
        <p className="text-muted-foreground">Upload your thesis to get an AI-powered score and feedback</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          {/* Metadata Form */}
          <Card>
            <CardHeader>
              <CardTitle>Thesis Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Thesis Title</Label>
                <Input
                  placeholder="Enter thesis title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Academic Level</Label>
                  <Select value={academicLevel} onValueChange={setAcademicLevel}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="undergraduate">Undergraduate</SelectItem>
                      <SelectItem value="masters">Master's</SelectItem>
                      <SelectItem value="phd">PhD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Department</Label>
                  <Input
                    placeholder="e.g. Computer Science"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Upload Card */}
          <Card>
            <CardHeader>
              <CardTitle>Upload Document</CardTitle>
              <CardDescription>Upload your thesis (TXT, MD, or JSON text)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-8 space-y-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,.md,.json"
                  onChange={handleFileUpload}
                  className="hidden"
                />

                {!uploadedFile ? (
                  <div className="text-center">
                    <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      className="mb-2"
                    >
                      Choose File
                    </Button>
                    <p className="text-sm text-muted-foreground">
                      TXT, MD, or JSON files
                    </p>
                  </div>
                ) : (
                  <div className="flex items-center justify-between bg-muted/50 rounded-md px-4 py-3">
                    <div className="flex items-center gap-3">
                      <FileText className="h-8 w-8 text-primary" />
                      <div>
                        <p className="font-medium">{uploadedFile.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {(uploadedFile.content.length / 1000).toFixed(1)}k characters
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={removeFile}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>

              <Button
                onClick={handleScore}
                disabled={!uploadedFile || isScoring}
                className="w-full"
              >
                <Star className="mr-2 h-4 w-4" />
                {isScoring ? "Scoring..." : "Score Thesis"}
              </Button>

              {isScoring && (
                <div className="space-y-2">
                  <Progress value={undefined} className="animate-pulse" />
                  <p className="text-xs text-center text-muted-foreground">
                    Analyzing your thesis... This may take a minute.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Results Card */}
        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Score Results</CardTitle>
            <CardDescription>
              {scoreResult ? "Official AI Examiner Report" : "Upload and score to see results"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {scoreResult ? (
              <>
                <div className="text-center py-4 border-b">
                  <div className={`text-6xl font-bold ${getScoreColor(scoreResult.overall_score)}`}>
                    {scoreResult.overall_score}
                  </div>
                  <p className="text-muted-foreground">Overall Score</p>
                  <p className="text-sm mt-2 font-medium">{scoreResult.academic_level_alignment}</p>
                </div>

                <div className="space-y-4">
                  <h4 className="font-semibold">Category Breakdown</h4>
                  {scoreResult.category_scores.map((category) => (
                    <div key={category.category} className="space-y-1">
                      <div className="flex justify-between text-sm items-center">
                        <span className="font-medium">{category.category}</span>
                        <span className={getScoreColor(category.score)}>{category.score}/100</span>
                      </div>
                      <Progress value={category.score} className="h-2" />
                      <p className="text-xs text-muted-foreground italic mt-1">{category.justification}</p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <h4 className="font-semibold flex items-center gap-2 text-green-600">
                      <CheckCircle className="h-4 w-4" />
                      Strengths
                    </h4>
                    <ul className="text-sm space-y-1 list-disc list-inside text-muted-foreground">
                      {scoreResult.strengths.map((strength, i) => (
                        <li key={i}>{strength}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-semibold flex items-center gap-2 text-yellow-600">
                      <AlertCircle className="h-4 w-4" />
                      Weaknesses
                    </h4>
                    <ul className="text-sm space-y-1 list-disc list-inside text-muted-foreground">
                      {scoreResult.weaknesses.map((weakness, i) => (
                        <li key={i}>{weakness}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="p-4 bg-muted/50 rounded-lg">
                  <h4 className="font-semibold mb-2">Examiner Summary</h4>
                  <p className="text-sm text-muted-foreground">{scoreResult.final_examiner_summary}</p>
                </div>

                {scoreResult.plagiarism_assessment && (
                  <div className="p-4 border border-red-200 bg-red-50 dark:bg-red-900/10 rounded-lg">
                    <h4 className="font-semibold mb-2 text-red-700 dark:text-red-400">Plagiarism Assessment</h4>
                    <p className="text-sm text-red-600/90 dark:text-red-400/90">{scoreResult.plagiarism_assessment}</p>
                  </div>
                )}
              </>
            ) : (
              <div className="flex items-center justify-center min-h-[300px] text-muted-foreground">
                <div className="text-center">
                  <Star className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Awaiting submission...</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ThesisScorer;
