
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";
import { VerificationService } from "../_shared/verification.service.ts";
import { corsHeaders } from "../_shared/cors.ts";

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    try {
        const { email, user_id } = await req.json();

        if (!email) throw new Error("Email is required");

        const supabase = createClient(
            Deno.env.get('SUPABASE_URL') ?? '',
            Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
        );

        const service = new VerificationService(supabase);

        // Resend logic: usually just calls sendCode but with stricter rate limits handled by service
        // Here we can also enforce that a code ALREADY exists if we want, but rate limiting covers abuse.
        const result = await service.sendCode(email, user_id, {
            ip: req.headers.get("x-forwarded-for"),
            userAgent: req.headers.get("user-agent"),
            is_resend: true
        });

        if (!result.success) {
            return new Response(JSON.stringify({ error: result.message }), {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 429
            });
        }

        return new Response(JSON.stringify({ message: 'Code resent' }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200
        });

    } catch (error: any) {
        return new Response(JSON.stringify({ error: error.message }), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 400
        });
    }
});
