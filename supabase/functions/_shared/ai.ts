
import { OpenAI } from "https://esm.sh/openai@4.24.1"

const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY")!;
const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY")!;

export async function callAI(prompt: string, options: any = {}) {
    try {
        // 1. Primary: OpenAI
        const openai = new OpenAI({ apiKey: OPENAI_API_KEY });
        const response = await openai.chat.completions.create({
            model: "gpt-4-turbo-preview", // latest model
            messages: [{ role: "system", content: options.systemVal || "You are a helpful assistant." }, { role: "user", content: prompt }],
            response_format: options.response_format, // pass through JSON mode if needed
            ...options
        });
        return response.choices[0].message.content;
    } catch (err) {
        console.warn("OpenAI failed, switching to Gemini:", err);

        // 2. Fallback: Gemini API
        return await callGemini(prompt, options);
    }
}

async function callGemini(prompt: string, options: any = {}) {
    // Gemini API structure might vary, adapting to standard v1beta or similar
    // For this implementation we use a generic fetch structure as per request
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            contents: [{
                parts: [{ text: prompt }]
            }],
            generationConfig: {
                maxOutputTokens: options.max_tokens || 1000,
                temperature: options.temperature || 0.7
            }
        })
    });

    if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Gemini API failed: ${res.status} ${errorText}`);
    }

    const data = await res.json();
    // Extract text from Gemini response structure
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "";
}
