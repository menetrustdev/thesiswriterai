
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { CircleDashed, Loader2 } from "lucide-react";

interface UsageData {
    tokens_used: number;
    theses_generated: number;
    limit: number;
    plan_name: string;
}

export function UsageStats() {
    const [usage, setUsage] = useState<UsageData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchUsage() {
            try {
                const { data: { user } } = await supabase.auth.getUser();
                if (!user) return;

                // Fetch usage
                const date = new Date();
                const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

                const { data: usageData } = await supabase
                    .from('monthly_ai_usage')
                    .select('tokens_used, theses_generated')
                    .eq('user_id', user.id)
                    .eq('month', monthKey)
                    .single();

                // Fetch plan
                const { data: subscription } = await supabase
                    .from('user_subscriptions')
                    .select('stripe_price_id, status')
                    .eq('user_id', user.id)
                    .eq('status', 'active')
                    .single();

                let limit = 300; // Default Free Trial
                let plan_name = "Free Trial";

                if (subscription) {
                    const { data: plan } = await supabase
                        .from('subscription_plans')
                        .select('monthly_token_limit, name')
                        .eq('stripe_price_id', subscription.stripe_price_id)
                        .single();

                    if (plan) {
                        limit = plan.monthly_token_limit;
                        plan_name = plan.name;
                    }
                }

                setUsage({
                    tokens_used: usageData?.tokens_used || 0,
                    theses_generated: usageData?.theses_generated || 0,
                    limit,
                    plan_name
                });

            } catch (error) {
                console.error("Error fetching usage:", error);
            } finally {
                setLoading(false);
            }
        }

        fetchUsage();
    }, []);

    if (loading) return <div className="h-[200px] flex items-center justify-center"><Loader2 className="animate-spin h-8 w-8 text-primary" /></div>;
    if (!usage) return null;

    const percentage = Math.min(100, (usage.tokens_used / usage.limit) * 100);

    return (
        <Card>
            <CardHeader className="pb-2">
                <CardTitle className="text-lg">Monthly Usage</CardTitle>
                <CardDescription>{usage.plan_name}</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-muted-foreground">Tokens</span>
                            <span className="font-medium">{usage.tokens_used.toLocaleString()} / {usage.limit.toLocaleString()}</span>
                        </div>
                        <Progress value={percentage} className="h-2" />
                    </div>

                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <CircleDashed className="h-4 w-4" />
                        <span>Resets on the 1st of next month</span>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
