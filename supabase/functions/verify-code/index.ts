
import { serve } from "std/http/server.ts"
import { supabaseAdmin } from "../_shared/supabase.ts"
import { hashCode } from "../_shared/security.ts"

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req: Request) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const { user_id, code, purpose } = await req.json();

        if (!user_id || !code || !purpose) {
            throw new Error("Missing required fields: user_id, code, purpose");
        }

        const hashedInput = await hashCode(code);

        // 1. Validate Token (Compare Hashed)
        const { data: verification, error: fetchError } = await supabaseAdmin
            .from("email_verifications")
            .select("*")
            .eq("user_id", user_id)
            .eq("verification_code_hash", hashedInput)
            .eq("purpose", purpose)
            .eq("verified", false)
            .gt("expires_at", new Date().toISOString()) // Check if NOT expired
            .single();

        if (fetchError || !verification) {
            // Ideally we increment attempts here, but for simplicity we return error
            return new Response(JSON.stringify({ success: false, error: "Invalid or expired code" }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 400,
            });
        }

        // 2. Mark as Verified
        const { error: updateError } = await supabaseAdmin
            .from("email_verifications")
            .update({ verified: true, verified_at: new Date() })
            .eq("id", verification.id);

        if (updateError) throw updateError;

        return new Response(JSON.stringify({ success: true }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200,
        })

    } catch (error: any) {
        return new Response(JSON.stringify({ error: error.message }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 400,
        })
    }
})
