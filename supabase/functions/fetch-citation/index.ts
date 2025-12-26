
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { corsHeaders } from "../_shared/cors.ts";

serve(async (req) => {
    if (req.method === 'OPTIONS') {
        return new Response('ok', { headers: corsHeaders });
    }

    try {
        const { query, type = 'doi' } = await req.json();

        if (!query) throw new Error("Query is required (DOI or search text)");

        let data;
        if (type === 'doi') {
            // Fetch from Crossref
            const cleanDoi = query.replace(/^(https?:\/\/)?(dx\.)?doi\.org\//, '').trim();
            const res = await fetch(`https://api.crossref.org/works/${cleanDoi}`);

            if (!res.ok) {
                throw new Error(`Failed to fetch DOI: ${res.statusText}`);
            }

            const json = await res.json();
            const work = json.message;

            // Normalize
            data = {
                doi: work.DOI,
                title: work.title?.[0],
                authors: work.author?.map((a: any) => ({
                    given: a.given,
                    family: a.family
                })) || [],
                year: work.published?.['date-parts']?.[0]?.[0],
                container: work['container-title']?.[0],
                volume: work.volume,
                issue: work.issue,
                page: work.page,
                type: work.type,
                publisher: work.publisher,
                bibtex: "" // Initialize
            };

            // Generate rough BibTeX
            const authorStr = data.authors.map((a: any) => `${a.family}, ${a.given}`).join(' and ');
            data.bibtex = `@article{${data.authors[0]?.family || 'unknown'}${data.year || '0000'},
  title = {${data.title}},
  author = {${authorStr}},
  journal = {${data.container}},
  year = {${data.year}},
  volume = {${data.volume}},
  publisher = {${data.publisher}}
}`;
        }

        return new Response(JSON.stringify(data), {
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
