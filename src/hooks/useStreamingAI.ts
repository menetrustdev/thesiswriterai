
export function useStreamingAI() {
  const streamText = async (
    fullText: string,
    onChunk: (chunk: string) => void
  ) => {
    const words = fullText.split(" ");
    let current = "";

    for (const word of words) {
      await new Promise((r) => setTimeout(r, 35));
      current += word + " ";
      onChunk(current);
    }
  };

  return { streamText };
}
