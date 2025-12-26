
import { supabaseAdmin } from "./supabase.ts";
import { crypto } from "https://deno.land/std@0.168.0/crypto/mod.ts";

// 1. JWT Validation
export async function getUserFromJWT(req: Request) {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Missing Authorization header");

    const token = authHeader.replace("Bearer ", "");

    // Use Supabase Auth to validate
    const { data: { user }, error } = await supabaseAdmin.auth.getUser(token);

    if (error || !user) {
        throw new Error("Invalid or expired token");
    }

    return user;
}

// 2. Prompt Sanitization
export function sanitizePrompt(input: string): string {
    if (!input) return "";
    // Remove HTML tags
    let sanitized = input.replace(/<[^>]*>/g, "");
    // Remove control characters (except newlines/tabs)
    sanitized = sanitized.replace(/[\x00-\x09\x0B-\x1F\x7F]/g, "");
    return sanitized.trim();
}

// 3. Hashing Helper (SHA-256)
export async function hashCode(code: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(code);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);

    // Convert buffer to hex string
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
}
