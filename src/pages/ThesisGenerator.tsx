import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { BookOpen, FileText, Sparkles, Upload, X } from "lucide-react";
import { getMockProfile } from "@/lib/mockData";
import { supabase } from "@/integrations/supabase/client";

// TODO: Replace with Supabase profile query when backend is connected

const departments = [
  "Computer Science",
  "Engineering",
  "Business",
  "Medicine",
  "Law",
  "Education",
  "Psychology",
  "Biology",
  "Chemistry",
  "Physics",
  "Other",
];

const levels = [
  { value: "undergraduate", label: "Undergraduate" },
  { value: "masters", label: "Master's" },
  { value: "phd", label: "PhD" },
];

interface ReferenceFile {
  name: string;
  content: string;
}

interface StyleGuideFile {
  name: string;
  content: string;
}

const ThesisGenerator = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [formData, setFormData] = useState({
    department: "",
    customDepartment: "",
    field: "",
    level: "",
    topic: "",
    wordCount: "",
    citationStyle: "",
    citationType: ""
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [referenceFiles, setReferenceFiles] = useState<ReferenceFile[]>([]);

  // Use mock profile from localStorage
  const profile = getMockProfile();


  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const allowedTypes = [
      'text/plain',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];

    for (const file of Array.from(files)) {
      if (!allowedTypes.includes(file.type) && !file.name.endsWith('.txt') && !file.name.endsWith('.md')) {
        toast.error(`${file.name} is not a supported file type. Please upload PDF, DOC, DOCX, TXT, or MD files.`);
        continue;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} is too large. Maximum file size is 5MB.`);
        continue;
      }

      try {
        const content = await file.text();
        setReferenceFiles(prev => [...prev, { name: file.name, content: content.slice(0, 10000) }]);
        toast.success(`${file.name} uploaded successfully`);
      } catch (error) {
        toast.error(`Failed to read ${file.name}`);
      }
    }

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeFile = (fileName: string) => {
    setReferenceFiles(prev => prev.filter(f => f.name !== fileName));
  };

  const handleGenerate = async () => {
    if (!formData.department || !formData.field || !formData.level || !formData.topic || !formData.wordCount || !formData.citationStyle || !formData.citationType) {
      toast.error("Please fill in all fields");
      return;
    }

    if (formData.department === "Other" && !formData.customDepartment) {
      toast.error("Please specify your department");
      return;
    }

    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      toast.error("Please sign in to generate a thesis");
      return;
    }

    setIsGenerating(true);
    setProgress(10);

    try {
      const department = formData.department === "Other"
        ? formData.customDepartment
        : formData.department;


      // 1. Start Job
      setProgress(10);
      const { data: jobData, error: jobStartError } = await supabase.functions.invoke('generate-thesis', {
        body: {
          proposal: {
            topic: formData.topic,
            academicLevel: formData.level, // Aligning with Edge Function expected keys
            department,
            field: formData.field,
            title: `Thesis on ${formData.topic.substring(0, 50)}...`, // Auto-generate title for now
            targetWordCount: formData.wordCount,
            citationStyle: formData.citationStyle,
            citationType: formData.citationType
          },
          user_id: (await supabase.auth.getUser()).data.user?.id
        }
      });

      if (jobStartError) throw jobStartError;
      const { job_id, document_id } = jobData;

      // 2. Poll Job Status
      const pollInterval = setInterval(async () => {
        const { data: job, error: pollError } = await supabase
          .from('thesis_jobs')
          .select('status, progress, error_message')
          .eq('id', job_id)
          .single();

        if (pollError) {
          clearInterval(pollInterval);
          setIsGenerating(false);
          toast.error("Error checking progress");
          return;
        }

        if (job.status === 'failed') {
          clearInterval(pollInterval);
          setIsGenerating(false);
          toast.error(job.error_message || "Generation failed");
          return;
        }

        if (job.status === 'completed') {
          clearInterval(pollInterval);
          setProgress(100);
          toast.success("Thesis generated successfully!");
          navigate(`/editor?id=${document_id}`);
          return;
        }

        // Update progress
        setProgress(job.progress || 10);
      }, 2000);

      // We explicitly rely on the interval to handle completion and navigation
      // so we don't await anything further here.

    } catch (error: any) {
      console.error("Generation error:", error);
      toast.error(error.message || "Failed to start generation");
      setIsGenerating(false);
    }
  };


  const canGenerate = profile
    ? profile.words_used < profile.words_limit
    && formData.department
    && formData.field
    && formData.level
    && formData.topic
    : formData.department
    && formData.field
    && formData.level
    && formData.topic;

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold">Thesis Generator</h1>
        <p className="text-muted-foreground">Create academic content with AI assistance</p>
      </div>

      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Thesis Details</CardTitle>
          <CardDescription>Provide information about your thesis</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="department">Department</Label>
            <Select
              value={formData.department}
              onValueChange={(value) => setFormData({ ...formData, department: value })}
            >
              <SelectTrigger id="department">
                <SelectValue placeholder="Select department" />
              </SelectTrigger>
              <SelectContent>
                {departments.map((dept) => (
                  <SelectItem key={dept} value={dept}>
                    {dept}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {formData.department === "Other" && (
            <div className="space-y-2">
              <Label htmlFor="custom-department">Specify Department</Label>
              <Input
                id="custom-department"
                placeholder="Enter your department"
                value={formData.customDepartment}
                onChange={(e) => setFormData({ ...formData, customDepartment: e.target.value })}
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="field">Field of Expertise</Label>
            <Input
              id="field"
              placeholder="e.g., Machine Learning, Quantum Physics"
              value={formData.field}
              onChange={(e) => setFormData({ ...formData, field: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="level">Academic Level</Label>
            <Select
              value={formData.level}
              onValueChange={(value) => setFormData({ ...formData, level: value })}
            >
              <SelectTrigger id="level">
                <SelectValue placeholder="Select level" />
              </SelectTrigger>
              <SelectContent>
                {levels.map((level) => (
                  <SelectItem key={level.value} value={level.value}>
                    {level.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="topic">Thesis Topic</Label>
            <Textarea
              id="topic"
              placeholder="Describe your thesis topic..."
              rows={4}
              value={formData.topic}
              onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label>Reference Documents (Optional)</Label>
            <div className="border border-dashed border-muted-foreground/30 rounded-lg p-4 space-y-3">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx,.txt,.md"
                multiple
                onChange={handleFileUpload}
                className="hidden"
                id="reference-upload"
              />
              <div className="flex items-center justify-center">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full"
                >
                  <Upload className="mr-2 h-4 w-4" />
                  Upload Reference Documents
                </Button>
              </div>
              <p className="text-xs text-muted-foreground text-center">
                PDF, DOC, DOCX, TXT, or MD files (max 5MB each)
              </p>

              {referenceFiles.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-border">
                  {referenceFiles.map((file) => (
                    <div
                      key={file.name}
                      className="flex items-center justify-between bg-muted/50 rounded-md px-3 py-2"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <FileText className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        <span className="text-sm truncate">{file.name}</span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFile(file.name)}
                        className="h-6 w-6 p-0 flex-shrink-0"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="wordCount">Target Word Count (Approx.)</Label>
            <Input
              id="wordCount"
              type="number"
              placeholder="e.g. 50000"
              value={formData.wordCount}
              onChange={(e) => setFormData({ ...formData, wordCount: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="citationStyle">Citation Style</Label>
              <Select
                value={formData.citationStyle}
                onValueChange={(value) => setFormData({ ...formData, citationStyle: value })}
              >
                <SelectTrigger id="citationStyle">
                  <SelectValue placeholder="Select style" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="apa">APA 7</SelectItem>
                  <SelectItem value="mla">MLA 9</SelectItem>
                  <SelectItem value="chicago">Chicago 17</SelectItem>
                  <SelectItem value="harvard">Harvard</SelectItem>
                  <SelectItem value="ieee">IEEE</SelectItem>
                  <SelectItem value="vancouver">Vancouver</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="citationType">Citation Type</Label>
              <Select
                value={formData.citationType}
                onValueChange={(value) => setFormData({ ...formData, citationType: value })}
              >
                <SelectTrigger id="citationType">
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="parenthetical">Parenthetical (Author, Date)</SelectItem>
                  <SelectItem value="narrative">Narrative (Author (Date))</SelectItem>
                  <SelectItem value="footnote">Footnote / Endnote</SelectItem>
                  <SelectItem value="numeric">Numeric [1]</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            onClick={handleGenerate}
            disabled={!canGenerate || isGenerating}
            className="w-full"
          >
            <Sparkles className="mr-2 h-4 w-4" />
            {isGenerating ? "Generating..." : "Generate Thesis"}
          </Button>

          {isGenerating && (
            <div className="space-y-2">
              <Progress value={progress} />
              <p className="text-xs text-center text-muted-foreground">
                Generating your thesis content...
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default ThesisGenerator;
