import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { FileText, Star, TrendingUp, User, Calendar, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { getMockProfile, getRecentDrafts, getDraftsCount } from "@/lib/mockData";
import { UsageStats } from "@/components/usage/UsageStats";

// TODO: Replace with Supabase queries when backend is connected

const Dashboard = () => {
  const navigate = useNavigate();

  // Use mock data from localStorage
  const profile = getMockProfile();
  const draftsCount = getDraftsCount();
  const recentDrafts = getRecentDrafts(5);

  const wordsUsedPercent = profile
    ? (profile.words_used / profile.words_limit) * 100
    : 0;

  const ratingsUsedPercent = profile
    ? (profile.ratings_used / profile.ratings_limit) * 100
    : 0;

  const planNames = {
    free: "Free",
    student: "Student",
    researcher: "Researcher",
    pro_academic: "Pro Academic",
  };

  const statusColors: Record<string, string> = {
    generated: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
    reviewed: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
    revised: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  };

  const getInitials = (name: string) => {
    return name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase() || "U";
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back, {profile?.full_name || 'User'}</p>
      </div>

      {/* User Profile Card */}
      <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-secondary/5">
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16 border-2 border-primary/20">
              <AvatarFallback className="bg-primary text-primary-foreground text-xl">
                {getInitials(profile?.full_name || "")}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="text-xl font-semibold">{profile?.full_name}</h2>
              <p className="text-sm text-muted-foreground">{profile?.email}</p>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="secondary">
                  {profile && planNames[profile.subscription_plan as keyof typeof planNames]} Plan
                </Badge>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  Member since {profile?.created_at && format(new Date(profile.created_at), "MMM yyyy")}
                </span>
              </div>
            </div>
            <Button variant="outline" onClick={() => navigate("/dashboard/profile")}>
              <User className="h-4 w-4 mr-2" />
              View Profile
            </Button>
          </div>
        </CardContent>
      </Card>

      {profile?.subscription_plan === "free" && (
        <Card className="border-secondary bg-secondary/5">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">You're on the Free Plan</p>
                <p className="text-sm text-muted-foreground">
                  {profile.words_limit - profile.words_used} words remaining this month
                </p>
              </div>
              <Button onClick={() => navigate("/dashboard/profile")} variant="default">
                Upgrade
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <UsageStats />

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ratings Left</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {profile?.ratings_used || 0} / {profile?.ratings_limit || 1}
            </div>
            <Progress value={ratingsUsedPercent} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-2">
              {profile && profile.ratings_limit - profile.ratings_used} remaining
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Drafts</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{draftsCount}</div>
            <p className="text-xs text-muted-foreground mt-2">
              {profile?.subscription_plan === "free" ? "Max 3 on Free plan" : "Unlimited"}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Current Plan</CardTitle>
          <CardDescription>
            {profile && planNames[profile.subscription_plan as keyof typeof planNames]}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Words per month</span>
              <span className="font-medium">{profile?.words_limit.toLocaleString() || 5000}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Ratings per month</span>
              <span className="font-medium">{profile?.ratings_limit || 1}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Draft limit</span>
              <span className="font-medium">
                {profile?.subscription_plan === "free" ? "3 drafts" : "Unlimited"}
              </span>
            </div>
          </div>
          <Button onClick={() => navigate("/dashboard/profile")} className="w-full mt-4">
            Manage Subscription
          </Button>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate("/dashboard/generator")}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Generate Thesis
            </CardTitle>
            <CardDescription>
              Create a new thesis draft with AI assistance
            </CardDescription>
          </CardHeader>
        </Card>

        <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate("/dashboard/scorer")}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5" />
              Score Thesis
            </CardTitle>
            <CardDescription>
              Get AI feedback and rating on your thesis
            </CardDescription>
          </CardHeader>
        </Card>
      </div>

      {/* Recent Documents Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Recent Documents</CardTitle>
              <CardDescription>Your latest thesis drafts</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={() => navigate("/dashboard/drafts")}>
              View All
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {recentDrafts && recentDrafts.length > 0 ? (
            <div className="space-y-3">
              {recentDrafts.map((draft) => (
                <div
                  key={draft.id}
                  className="flex items-center justify-between p-3 rounded-lg border bg-card hover:bg-accent/50 cursor-pointer transition-colors"
                  onClick={() => navigate(`/drafts`)}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-md bg-primary/10">
                      <FileText className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{draft.title}</p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{draft.department}</span>
                        {draft.level && (
                          <>
                            <span>•</span>
                            <span className="capitalize">{draft.level}</span>
                          </>
                        )}
                        <span>•</span>
                        <span>{draft.word_count.toLocaleString()} words</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={statusColors[draft.status] || "bg-muted"}>
                      {draft.status}
                    </Badge>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {format(new Date(draft.updated_at), "MMM d, yyyy")}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>No documents yet</p>
              <p className="text-sm">Generate your first thesis to get started</p>
              <Button className="mt-4" onClick={() => navigate("/dashboard/generator")}>
                Generate Thesis
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
