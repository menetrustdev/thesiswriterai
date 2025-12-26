
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { supabaseClient } from "../_shared/supabase.ts"
import { corsHeaders } from "../_shared/cors.ts"
import { textToTiptapJson } from "../_shared/tiptap.ts"

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const supabase = supabaseClient(req)
        const { document_id } = await req.json()

        // 1. Fetch all sections for the document, ordered
        const { data: sections, error: secError } = await supabase
            .from("document_sections")
            .select("title, content_json, order_index")
            .eq("document_id", document_id)
            .order("order_index", { ascending: true })

        if (secError) throw secError

        // 2. Assemble content
        // We'll merge the TipTap JSONs. Simple approach: merge the 'content' arrays.
        const fullContent = {
            type: "doc",
            content: [] as any[]
        }

        let totalWordCount = 0

        for (const section of sections) {
            if (section.content_json && section.content_json.content) {
                // Add a heading for each section if not already present
                fullContent.content.push({
                    type: "heading",
                    attrs: { level: 2 },
                    content: [{ type: "text", text: section.title }]
                })

                fullContent.content.push(...section.content_json.content)

                // Calculate word count (simple estimation from JSON)
                const sectionText = section.content_json.content
                    .map((n: any) => n.content?.map((c: any) => c.text).join("") ?? "")
                    .join(" ")
                totalWordCount += sectionText.split(/\s+/).length
            }
        }

        // 3. Update Document in DB
        const { error: docError } = await supabase
            .from("documents")
            .update({
                content_json: fullContent,
                word_count: totalWordCount,
                updated_at: new Date().toISOString()
            })
            .eq("id", document_id)

        if (docError) throw docError

        // 4. Create a Version Entry
        const { data: latestVersion } = await supabase
            .from("document_versions")
            .select("version_number")
            .eq("document_id", document_id)
            .order("version_number", { ascending: false })
            .limit(1)

        const nextVersion = (latestVersion?.[0]?.version_number || 0) + 1

        await supabase.from("document_versions").insert({
            document_id,
            version_number: nextVersion,
            source: 'system',
            content_json: fullContent
        })

        return new Response(
            JSON.stringify({ success: true, version: nextVersion, totalWordCount }),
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
