

// Admin client helper - we need a separate instance usually, or pass it in.
// Ideally we reuse the existing shared supabase client if it supports admin, 
// but often we need a specific admin one.
// The user provided code uses `supabaseAdmin` from `_shared/supabase.ts`.
// I will assume `_shared/supabase.ts` exports `createClient`.
// Let's first ensure `_shared/supabase.ts` exports what we need. 
// I'll create this file fully self-contained or import `supabaseAdmin` if I update that file too.

// Let's check `_shared/supabase.ts` first implicitly by overwriting it next.
// For now, I'll write usage.ts assuming `supabaseAdmin` will be available or I'll create it inside.
// Actually, to be safe and follow the strict user code provided:
// The user provided code for `_shared/supabase.ts` and `_shared/usage.ts`.
// I will stick to that EXACTLY.

// Wait, I need to make sure I import `supabaseAdmin` from a file that EXISTS.
// I will write `_shared/supabase.ts` FIRST in the next step to be sure, 
// but I can write this one now and fix imports if needed.
// Actually, better to write `_shared/supabase.ts` first.
// I'll swap the order in my head but since I'm committed to this tool call...
// I will write `usage.ts` and rely on creating `supabase.ts` right after.

import { supabaseAdmin } from "./supabase.ts";

export async function enforceUsage({
    user,
    estimatedTokens,
    jobType
}: {
    user: any;
    estimatedTokens: number;
    jobType: string;
}) {
    // 1. Strict Email Verification Gating
    // Check if the user has a verified email for signup or login
    const { data: verification } = await supabaseAdmin
        .from("email_verifications")
        .select("id")
        .eq("user_id", user.id)
        .eq("verified", true)
        .limit(1)
        .maybeSingle();

    if (!verification) {
        throw new Error("Email verification required. Please verify your email to continue.");
    }

    // Check Active Subscription
    const { data: subscription } = await supabaseAdmin
        .from("user_subscriptions")
        .select("*")
        .eq("user_id", user.id)
        .eq("status", "active")
        .maybeSingle();

    // Get Monthly Usage
    let { data: usage } = await supabaseAdmin
        .from("monthly_ai_usage")
        .select("*")
        .eq("user_id", user.id)
        .eq("month", new Date().toISOString().slice(0, 7) + "-01")
        .single();

    // Lazy create usage record if missing
    if (!usage) {
        const { data: newUsage, error } = await supabaseAdmin
            .from("monthly_ai_usage")
            .insert({
                user_id: user.id,
                month: new Date().toISOString().slice(0, 7) + "-01",
                tokens_used: 0,
                theses_generated: 0
            })
            .select()
            .single();

        if (error) {
            // Concurrent creation handling
            const { data: retryUsage } = await supabaseAdmin
                .from("monthly_ai_usage")
                .select("*")
                .eq("user_id", user.id)
                .eq("month", new Date().toISOString().slice(0, 7) + "-01")
                .single();
            usage = retryUsage;
        } else {
            usage = newUsage;
        }
    }

    if (!usage) throw new Error("Could not initialize usage tracking.");

    // FREE TRIAL LOGIC
    if (!subscription) {
        // Free trial: 200 words approx 300 tokens (strict limit)
        if ((usage.tokens_used || 0) + estimatedTokens > 300) {
            throw new Error("Free trial exhausted. Please upgrade to continue.");
        }
        return;
    }

    const { data: plan } = await supabaseAdmin
        .from("subscription_plans")
        .select("*")
        .eq("stripe_price_id", subscription.stripe_price_id)
        .single();

    if (!plan) throw new Error("Invalid plan configuration.");

    // Check Token Topups
    const { data: topups } = await supabaseAdmin
        .from('token_topups')
        .select('tokens')
        .eq('user_id', user.id);

    const additionalTokens = topups?.reduce((acc: number, curr: { tokens: number }) => acc + curr.tokens, 0) || 0;
    const effectiveTokenLimit = plan.monthly_token_limit + additionalTokens;

    if ((usage.tokens_used || 0) + estimatedTokens > effectiveTokenLimit) {
        throw new Error("Monthly token limit exceeded.");
    }

    if (
        jobType === "full_thesis" &&
        (usage.theses_generated || 0) >= plan.monthly_thesis_limit
    ) {
        throw new Error("Monthly thesis limit reached.");
    }
}
