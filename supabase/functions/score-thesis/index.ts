
// @ts-ignore
/// <reference lib="deno.ns" />
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { supabaseAdmin } from "../_shared/supabase.ts"
import { callAI } from "../_shared/ai.ts"
import { corsHeaders } from "../_shared/cors.ts"
import { getUserFromJWT, sanitizePrompt } from "../_shared/security.ts";

interface ScoringPayload {
    document_id?: string
    text?: string
    metadata: {
        title: string
        academic_level: string
        department: string
    }
}

serve(async (req: Request) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const supabaseClient = supabaseAdmin;

        // 1. Secure Auth (JWT)
        const user = await getUserFromJWT(req);

        const { document_id, text, metadata } = await req.json() as ScoringPayload

        // 2. Input Sanitization
        let contentToScore = text ? sanitizePrompt(text) : undefined;
        // Ensure metadata exists before sanitizing to avoid errors
        const safeMetadata = {
            title: metadata?.title ? sanitizePrompt(metadata.title) : "Untitled",
            academic_level: metadata?.academic_level ? sanitizePrompt(metadata.academic_level) : "masters",
            department: metadata?.department ? sanitizePrompt(metadata.department) : "General"
        };


        if (document_id && !contentToScore) {
            // Fetch from DB if only ID is provided
            const { data: doc, error: docError } = await supabaseClient
                .from('documents')
                .select('content_json')
                .eq('id', document_id)
                .single()

            if (docError) throw docError
            // Convert TipTap JSON to plain text (simplified for now)
            contentToScore = JSON.stringify(doc.content_json)
        }

        if (!contentToScore) {
            throw new Error("No content to score")
        }

        // Fetch scoring template
        const { data: templateFn } = await supabaseClient
            .from('prompt_templates')
            .select('prompt_text')
            .eq('template_key', 'score_thesis_rules')
            .single()

        const systemRules = templateFn?.prompt_text || "You are an academic thesis examiner AI. Evaluate the provided text. Return ONLY JSON."

        // Chunking logic (~2000 tokens per chunk)
        const chunks = chunkText(contentToScore, 8000) // approx 2000 tokens (4 chars per token)

        const chunkScores = []
        for (const chunk of chunks) {
            // Use callAI for failover (OpenAI -> Gemini)
            const chunkScoreJson = await callAI(getScoringPrompt(chunk, safeMetadata), {
                systemVal: systemRules,
                max_tokens: 2000,
                response_format: { type: "json_object" }
            });

            let result = {};
            try {
                result = JSON.parse(chunkScoreJson || '{}')
            } catch (e) {
                console.error("Failed to parse chunk JSON", e);
                // Basic fallback score
                result = {
                    overall_score: 50,
                    category_scores: [],
                    strengths: ["Analysis incomplete due to AI error"],
                    weaknesses: ["AI parsing failed for this section"],
                    academic_level_alignment: "Unknown",
                    plagiarism_assessment: "Skipped",
                    final_examiner_summary: "Partial error in scoring."
                }
            }
            chunkScores.push(result)
        }

        // Aggregation logic
        const aggregated = aggregateResults(chunkScores)

        // 3. Atomic Usage Accounting
        // Estimate: 4000 per chunk total.
        const estimatedTokens = chunks.length * 4000;
        const { error: rpcError } = await supabaseAdmin.rpc('increment_monthly_usage', {
            p_user_id: user.id,
            p_tokens_used: estimatedTokens,
            p_thesis_increment: 0
        });
        if (rpcError) console.error("Failed to increment usage RPC", rpcError);

        // Save to DB
        const { data: scoreData, error: scoreError } = await supabaseClient
            .from('thesis_scores')
            .insert({
                document_id,
                user_id: user.id,
                overall_score: aggregated.overall_score,
                category_scores: aggregated.category_scores,
                strengths: aggregated.strengths,
                weaknesses: aggregated.weaknesses,
                academic_level_alignment: aggregated.academic_level_alignment,
                plagiarism_assessment: aggregated.plagiarism_assessment,
                final_examiner_summary: aggregated.final_examiner_summary
            })
            .select()
            .single()

        if (scoreError) throw scoreError

        return new Response(JSON.stringify(scoreData), {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })

    } catch (error: any) {
        return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        })
    }
})

function chunkText(text: string, size: number): string[] {
    const chunks = []
    for (let i = 0; i < text.length; i += size) {
        chunks.push(text.substring(i, i + size))
    }
    return chunks
}

function getScoringPrompt(text: string, meta: any) {
    return `### Instructions:
1. Evaluate based on:
   - Six fixed categories:
     1. Problem Definition & Research Clarity
     2. Literature Review Quality
     3. Methodology Rigor
     4. Analysis & Discussion
     5. Academic Writing & Structure
     6. Originality & Contribution
   - Academic Level: ${meta.academic_level}
2. Return ONLY JSON in this format:
{
  "overall_score": number,
  "category_scores": [
    {"category": "Category Name", "score": number, "justification": "Text"}
  ],
  "strengths": ["Text"],
  "weaknesses": ["Text"],
  "academic_level_alignment": "Text",
  "plagiarism_assessment": "Text",
  "final_examiner_summary": "Text"
}

### Thesis Information:
- Academic Level: ${meta.academic_level}
- Department: ${meta.department}
- Thesis Title: ${meta.title}

### Thesis Text:
${text}`
}

function aggregateResults(results: any[]) {
    if (results.length === 1) return results[0]

    // Safety check for empty results
    if (results.length === 0) return {
        overall_score: 0,
        category_scores: [],
        strengths: [],
        weaknesses: [],
        academic_level_alignment: "No Data",
        plagiarism_assessment: "No Data",
        final_examiner_summary: "No content scored."
    };

    const totalScores = results.reduce((acc, curr) => acc + (curr.overall_score || 0), 0)
    const avgScore = Math.round(totalScores / results.length)

    // Merge category scores (simplified: average them)
    const categoryMap = new Map()
    results.forEach(res => {
        if (res.category_scores) {
            res.category_scores.forEach((cat: any) => {
                const existing = categoryMap.get(cat.category) || { score: 0, count: 0, justifications: [] }
                existing.score += cat.score
                existing.count += 1
                existing.justifications.push(cat.justification)
                categoryMap.set(cat.category, existing)
            })
        }
    })

    const mergedCategories = Array.from(categoryMap.entries()).map(([name, data]) => ({
        category: name,
        score: Math.round(data.score / data.count),
        justification: data.justifications.join(" ")
    }))

    return {
        overall_score: avgScore,
        category_scores: mergedCategories,
        strengths: Array.from(new Set(results.flatMap(r => r.strengths || []))).slice(0, 5),
        weaknesses: Array.from(new Set(results.flatMap(r => r.weaknesses || []))).slice(0, 5),
        academic_level_alignment: results[0].academic_level_alignment || "Unknown",
        plagiarism_assessment: "Aggregated assessment: " + results.map(r => r.plagiarism_assessment).join("; "),
        final_examiner_summary: "Aggregated summary of " + results.length + " chunks."
    }
}
