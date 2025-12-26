
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@14.10.0?target=deno";
import { supabaseAdmin } from "../_shared/supabase.ts";

const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!, {
    apiVersion: "2023-10-16",
    httpClient: Stripe.createFetchHttpClient(),
});

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    try {
        const signature = req.headers.get("stripe-signature");
        if (!signature) throw new Error("Missing stripe-signature header");

        const body = await req.text();
        const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
        if (!webhookSecret) throw new Error("Missing STRIPE_WEBHOOK_SECRET");

        let event;
        try {
            event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret);
        } catch (err) {
            return new Response(`Webhook Error: ${err.message}`, { status: 400 });
        }

        switch (event.type) {
            case "customer.subscription.created":
            case "customer.subscription.updated": {
                const sub = event.data.object as Stripe.Subscription;
                // Map status to our enum
                const status = sub.status; // 'active', 'trialing', etc. happen to match mostly

                await supabaseAdmin
                    .from("user_subscriptions")
                    .upsert({
                        user_id: sub.metadata?.user_id || await getUserIdFromCustomer(sub.customer as string), // Ideally metadata has it
                        stripe_subscription_id: sub.id,
                        stripe_customer_id: sub.customer as string,
                        stripe_price_id: sub.items.data[0].price.id,
                        status: status,
                        current_period_start: new Date(sub.current_period_start * 1000).toISOString(),
                        current_period_end: new Date(sub.current_period_end * 1000).toISOString(),
                    }, { onConflict: 'user_id' }); // Upsert by user_id
                break;
            }

            case "customer.subscription.deleted": {
                const sub = event.data.object as Stripe.Subscription;
                await supabaseAdmin
                    .from("user_subscriptions")
                    .update({ status: "canceled" })
                    .eq("stripe_subscription_id", sub.id);
                break;
            }

            case "checkout.session.completed": {
                const session = event.data.object as Stripe.Checkout.Session;

                // Handle Top-ups (One-time payments)
                if (session.mode === "payment" && session.metadata?.type === 'token_topup') {
                    const userId = session.metadata.user_id;
                    const tokens = parseInt(session.metadata.tokens || '0');

                    if (userId && tokens > 0) {
                        await supabaseAdmin.from("token_topups").insert({
                            user_id: userId,
                            tokens: tokens,
                            stripe_payment_intent_id: session.payment_intent as string
                        });
                    }
                }

                // Handle Subscription Initial Checkout (if needed to link user_id)
                if (session.mode === 'subscription') {
                    const userId = session.metadata?.user_id;
                    const customerId = session.customer as string;
                    // We might want to ensure customer_id is linked to auth.users metadata if not already
                }
                break;
            }
        }

        return new Response(JSON.stringify({ received: true }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 });

    } catch (err: any) {
        return new Response(JSON.stringify({ error: err.message }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 });
    }
});

// Helper to find user by stripe customer id if metadata missing (fallback)
async function getUserIdFromCustomer(customerId: string): Promise<string | undefined> {
    const { data } = await supabaseAdmin.from('user_subscriptions').select('user_id').eq('stripe_customer_id', customerId).single();
    return data?.user_id;
}
