
import { serve } from "std/http/server.ts"
import { supabaseAdmin } from "../_shared/supabase.ts"
import { hashCode } from "../_shared/security.ts"

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY")!;
const RESEND_BASE_URL = "https://api.resend.com/emails";

const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

function generate6DigitCode() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

serve(async (req: Request) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const { email, user_id, purpose } = await req.json();

        if (!email || !user_id || !purpose) {
            throw new Error("Missing required fields: email, user_id, purpose");
        }

        const code = generate6DigitCode();
        const hashedCode = await hashCode(code);
        // Expires in 10 minutes
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

        // 1. Save HASH to DB
        const { error: dbError } = await supabaseAdmin.from("email_verifications").insert({
            user_id,
            email,
            verification_code_hash: hashedCode,
            purpose,
            expires_at: expiresAt,
            verified: false
        });

        if (dbError) throw dbError;

        // 2. Send via Resend API
        const res = await fetch(RESEND_BASE_URL, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${RESEND_API_KEY}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                from: "Thesis Writer AI <onboarding@resend.dev>", // Requires verified domain or test domain
                to: [email],
                subject: `Your ${purpose} verification code`,
                html: `
          <div style="font-family: sans-serif; padding: 20px;">
            <h2>Verify your email</h2>
            <p>Your verification code is: <strong style="font-size: 24px;">${code}</strong></p>
            <p>This code will expire in 10 minutes.</p>
            <p>If you didn't request this code, you can safely ignore this email.</p>
          </div>
        `
            })
        });

        if (!res.ok) {
            const errorText = await res.text();
            console.error("Resend API Error:", errorText);
            throw new Error(`Failed to send email: ${res.statusText}`);
        }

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
