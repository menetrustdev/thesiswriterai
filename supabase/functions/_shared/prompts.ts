
export async function resolvePrompt(
    supabase: any,
    key: string,
    academicLevel: string
) {
    const { data, error } = await supabase
        .from("prompt_templates")
        .select("*")
        .eq("key", key)
        .eq("academic_level", academicLevel)
        .eq("is_active", true)
        .order('version', { ascending: false })
        .limit(1)
        .single()

    if (error) {
        console.error("Error resolving prompt:", error);
        return null;
    }

    return {
        system: data.system_prompt,
        user: data.user_prompt
    }
}
