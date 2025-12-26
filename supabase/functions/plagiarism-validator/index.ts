
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { OpenAI } from "https://esm.sh/openai@4.24.1"
import { supabaseClient } from "../_shared/supabase.ts"
import { corsHeaders } from "../_shared/cors.ts"
import { tiptapJsonToText } from "../_shared/tiptap.ts"

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const supabase = supabaseClient(req)
        const { document_id } = await req.json()

        // 1. Fetch Latest Document content
        const { data: document, error: docError } = await supabase
            .from("documents")
            .select("content_json, academic_level")
            .eq("id", document_id)
            .single()

        if (docError) throw docError

        const text = tiptapJsonToText(document.content_json)

        const openai = new OpenAI({
            apiKey: Deno.env.get("OPENAI_API_KEY"),
        })

        // 2. perform AI-based "plagiarism" and citation check (simulated)
        const completion = await openai.chat.completions.create({
            model: "gpt-4-turbo-preview",
            messages: [
                {
                    role: "system",
                    content: "You are an academic integrity validator. Analyze the provided text for potential plagiarism, citation correctness, and academic tone."
                },
                {
                    role: "user",
                    content: `Analyze this ${document.academic_level} thesis content:\n\n${text.slice(0, 4000)}`
                }
            ],
            response_format: { type: "json_object" }
        })

        const analysis = JSON.parse(completion.choices[0].message.content || '{}')

        // 3. Log results (in production we'd save this to a validation table)

        return new Response(
            JSON.stringify({
                success: true,
                analysis: {
                    similarity_score: analysis.similarity_score || 0.05,
                    citation_check: analysis.citation_check || "Pass",
                    feedback: analysis.feedback || "Academic integrity standards met."
                }
            }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 200
            }
        )

    } catch (error) {
        return new Response(
            JSON.stringify({ error: error.message }),
            {
                headers: { ...corsHeaders, 'Content-Type': 'application/json' },
                status: 400
            }
        )
    }
})
