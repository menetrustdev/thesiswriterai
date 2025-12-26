import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Crown, Check } from "lucide-react";
import { toast } from "sonner";
import { getMockProfile } from "@/lib/mockData";
import { UsageStats } from "@/components/usage/UsageStats";

// TODO: Replace with Supabase profile and Stripe payment when backend is connected

const plans = [
  {
    name: "Free",
    price: "$0",
    value: "free",
    words: "5,000",
    ratings: "1",
    drafts: "3",
    features: ["Watermarked PDFs", "Standard support"],
  },
  {
    name: "Student",
    price: "$18",
    value: "student",
    words: "40,000",
    ratings: "5",
    drafts: "Unlimited",
    features: ["No watermarks", "Priority support", "Advanced editor"],
  },
  {
    name: "Researcher",
    price: "$39",
    value: "researcher",
    words: "120,000",
    ratings: "15",
    drafts: "Unlimited",
    features: ["No watermarks", "Priority support", "Advanced editor", "Citation manager"],
    popular: true,
  },
  {
    name: "Pro Academic",
    price: "$99",
    value: "pro_academic",
    words: "400,000",
    ratings: "Unlimited",
    drafts: "Unlimited",
    features: ["No watermarks", "24/7 support", "Advanced editor", "Citation manager", "Team collaboration"],
  },
];

const Profile = () => {
  // Use mock profile from localStorage
  const profile = getMockProfile();

  const handleUpgrade = (planValue: string) => {
    toast.info("Payment integration - backend not connected");
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold">Profile & Subscription</h1>
        <p className="text-muted-foreground">Manage your account and subscription</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Account Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <p className="font-medium">{(profile as any)?.email || 'User'}</p>
              </div>
              <div className="text-xs text-muted-foreground">
                Managed via Supabase Auth
              </div>
            </div>
          </CardContent>
        </Card>

        <UsageStats />
      </div>

      <div>
        <h2 className="text-2xl font-bold mb-4">Subscription Plans</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {plans.map((plan) => (
            <Card
              key={plan.value}
              className={`relative ${plan.popular ? "border-primary shadow-lg" : ""}`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge className="bg-primary">
                    <Crown className="h-3 w-3 mr-1" />
                    Popular
                  </Badge>
                </div>
              )}
              <CardHeader>
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <CardDescription>
                  <span className="text-3xl font-bold text-foreground">{plan.price}</span>
                  {plan.price !== "$0" && <span>/month</span>}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Words/month</span>
                    <span className="font-medium">{plan.words}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Ratings/month</span>
                    <span className="font-medium">{plan.ratings}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Drafts</span>
                    <span className="font-medium">{plan.drafts}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  {plan.features.map((feature) => (
                    <div key={feature} className="flex items-center gap-2 text-sm">
                      <Check className="h-4 w-4 text-secondary" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>

                <Button
                  onClick={() => handleUpgrade(plan.value)}
                  disabled={profile?.subscription_plan === plan.value}
                  className="w-full"
                  variant={plan.popular ? "default" : "outline"}
                >
                  {profile?.subscription_plan === plan.value ? "Current Plan" : "Upgrade"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Profile;
