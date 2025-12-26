import { serve } from "std/http/server.ts"
import { supabaseAdmin } from "../_shared/supabase.ts"
import { corsHeaders } from "../_shared/cors.ts"
import { resolvePrompt } from "../_shared/prompts.ts"
import { textToTiptapJson } from "../_shared/tiptap.ts"
import { getUserFromJWT, sanitizePrompt } from "../_shared/security.ts"
import { enforceUsage } from "../_shared/usage.ts"
import { callAI } from "../_shared/ai.ts"

serve(async (req: Request) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const { document_id, section_id, instruction } = await req.json()

        // 1. Secure Auth (JWT)
        const user = await getUserFromJWT(req);

        // 2. Input Sanitization
        const safeInstruction = sanitizePrompt(instruction);

        // 3. Enforce Usage (Check limits first)
        await enforceUsage({
            user,
            estimatedTokens: 1000, // Estimate for section generation
            jobType: "section_generation"
        });

        // 4. Fetch Document (Verify Ownership)
        const { data: document, error: docError } = await supabaseAdmin
            .from("documents")
            .select("*, document_metadata(citation_style)")
            .eq("id", document_id)
            .eq("user_id", user.id) // strict ownership check
            .single()

        if (docError || !document) throw new Error("Document not found or access denied");

        const { data: section, error: secError } = await supabaseAdmin
            .from("document_sections")
            .select("*")
            .eq("id", section_id)
            .single()

        if (secError) throw secError

        // 5. Resolve Prompt
        const prompt = await resolvePrompt(supabaseAdmin, 'generate_section', document.academic_level)
        if (!prompt) throw new Error("Prompt not found")

        // 6. Generate Content via Failover AI
        const systemMsg = prompt.system;
        const userMsg = `${prompt.user}\n\nSection Title: ${section.title}\nTopic: ${document.title}\nStyle Guide: ${document.document_metadata?.citation_style || 'General Academic'}\nInstruction: ${safeInstruction || 'Generate comprehensive content for this section.'}`;

        const aiOutput = await callAI(userMsg, {
            systemVal: systemMsg,
            max_tokens: 2000,
        });

        const generatedText = aiOutput || '';
        const content_json = textToTiptapJson(generatedText)
        const word_count = generatedText.split(/\s+/).length
        const approxTokens = Math.ceil(word_count * 1.5); // Rough est

        // 7. Update Section in DB
        const { error: updateError } = await supabaseAdmin
            .from("document_sections")
            .update({
                content_json,
                word_count
            })
            .eq("id", section_id)

        if (updateError) throw updateError

        // 8. Atomic Usage Accounting
        const { error: rpcError } = await supabaseAdmin.rpc('increment_monthly_usage', {
            p_user_id: user.id,
            p_tokens_used: approxTokens,
            p_thesis_increment: 0
        });
        if (rpcError) console.error("Failed to increment usage RPC", rpcError);

        // 9. Log AI Edit
        await supabaseAdmin.from("ai_edit_logs").insert({
            document_id,
            section_id,
            action: 'generate_section',
            prompt: safeInstruction || 'Initial generation',
            model: 'callAI-failover', // abstracted
            success: true
        })

        return new Response(
            JSON.stringify({ success: true, word_count }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 200
            }
        )

    } catch (error: any) {
        return new Response(
            JSON.stringify({ error: error.message }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 400
            }
        )
    }
})
