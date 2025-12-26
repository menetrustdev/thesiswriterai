
export function tiptapJsonToText(json: any): string {
    if (!json || !json.content) return "";
    return json.content
        .map((node: any) =>
            node.content?.map((c: any) => c.text).join("") ?? ""
        )
        .join("\n\n")
}

export function textToTiptapJson(text: string) {
    return {
        type: "doc",
        content: text.split("\n\n").map(p => ({
            type: "paragraph",
            content: [{ type: "text", text: p }]
        }))
    }
}
