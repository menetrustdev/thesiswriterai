
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { supabaseClient } from "../_shared/supabase.ts"
import { corsHeaders } from "../_shared/cors.ts"
import { tiptapJsonToText } from "../_shared/tiptap.ts"

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders })
    }

    try {
        const supabase = supabaseClient(req)
        const { document_id, format } = await req.json()

        // 1. Fetch Document Content
        const { data: document, error: docError } = await supabase
            .from("documents")
            .select("title, content_json")
            .eq("id", document_id)
            .single()

        if (docError) throw docError

        // 2. Simulated PDF Generation
        // In a real environment, we'd use puppeteer or a service like Gotenberg/Browserless
        // For now, we'll return a success message and a "pretend" path

        const filePath = `exports/${document_id}_${Date.now()}.pdf`

        // 3. Save to document_exports
        const { data: exportEntry, error: exportError } = await supabase
            .from("document_exports")
            .insert({
                document_id,
                export_type: format || 'pdf',
                file_path: filePath,
                word_count: document.word_count
            })
            .select()
            .single()

        if (exportError) throw exportError

        return new Response(
            JSON.stringify({
                success: true,
                download_url: `/api/storage/v1/object/public/exports/${filePath}`,
                export_id: exportEntry.id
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
