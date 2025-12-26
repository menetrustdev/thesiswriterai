import { serve } from "std/http/server.ts";
import { supabaseAdmin, corsHeaders } from "../_shared/supabase.ts";
import { enforceUsage } from "../_shared/usage.ts";
import { callAI } from "../_shared/ai.ts";
import { getUserFromJWT, sanitizePrompt } from "../_shared/security.ts";

serve(async (req: Request) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    try {
        const { proposal } = await req.json();

        // 1. Secure Auth (JWT)
        const user = await getUserFromJWT(req);

        // 2. Input Sanitization
        const safeTitle = sanitizePrompt(proposal.title);
        const safeLevel = sanitizePrompt(proposal.academicLevel || 'masters');

        // 3. Enforce Usage & Subscription Limits
        await enforceUsage({
            user,
            estimatedTokens: 500, // Estimate for outline generation
            jobType: "full_thesis"
        });

        // 4. Create Document
        const { data: document, error: docError } = await supabaseAdmin
            .from("documents")
            .insert({
                user_id: user.id,
                title: safeTitle,
                academic_level: safeLevel,
                status: 'draft',
                content_json: {},
                word_count: 0,
                document_metadata: {
                    target_word_count: proposal.targetWordCount,
                    citation_style: proposal.citationStyle,
                    citation_type: proposal.citationType
                }
            })
            .select()
            .single();

        if (docError) throw docError;

        // 3. Create Job
        const { data: job, error: jobError } = await supabaseAdmin
            .from("thesis_jobs")
            .insert({
                user_id: user.id,
                document_id: document.id,
                status: "running",
                progress: 10,
                current_stage: "outline"
            })
            .select()
            .single();

        if (jobError) throw jobError;

        // 4. Get System Prompt
        const levelKey = (proposal.academicLevel === 'phd' || proposal.academicLevel === 'doctorate')
            ? 'generate_thesis_doctorate'
            : 'generate_thesis_masters';

        const { data: templateFn } = await supabaseAdmin
            .from('prompt_templates')
            .select('prompt_text')
            .eq('template_key', levelKey)
            .single();

        const systemPrompt = templateFn?.prompt_text || "You are an academic thesis supervisor. Generate a structured outline.";

        // 5. Generate Outline (using shared callAI with failover)
        const outlineJson = await callAI(JSON.stringify(proposal), {
            systemVal: systemPrompt,
            max_tokens: 1500,
            response_format: { type: "json_object" }
        });

        let outline;
        try {
            outline = JSON.parse(outlineJson || "{}");
        } catch (e) {
            console.error("Failed to parse AI response", e);
            outline = { sections: [] };
        }

        // Save sections
        if (outline.sections && Array.isArray(outline.sections)) {
            const sectionsData = outline.sections.map((section: any, index: number) => ({
                document_id: document.id,
                section_key: `sec_${index}`,
                title: section.title || `Section ${index + 1}`,
                order_index: index,
                content_json: {},
                word_count: 0
            }));

            const { error: secError } = await supabaseAdmin.from("document_sections").insert(sectionsData);
            if (secError) console.error("Error saving sections:", secError);
        }


        // 6. Update Job
        await supabaseAdmin.from('thesis_jobs').update({
            current_stage: 'ready_for_sections',
            progress: 20
        }).eq('id', job.id);

        // 7. Atomic Usage Accounting
        // We generated an outline (approx 500 tokens) + created 1 thesis draft
        const { error: rpcError } = await supabaseAdmin.rpc('increment_monthly_usage', {
            p_user_id: user.id,
            p_tokens_used: 500,
            p_thesis_increment: 1
        });
        if (rpcError) console.error("Failed to increment usage RPC", rpcError);

        return new Response(JSON.stringify({ job_id: job.id, document_id: document.id }), {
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
