import { streamGeneration } from "@/lib/ai/claude";
import { GENERATOR_PROMPT, REMIX_PROMPT, buildGeneratorMessages } from "@/lib/ai/prompts";

export async function POST(request: Request) {
  try {
    const { projectSpec, conversationHistory, existingHtml, changeRequest } = await request.json();

    let systemPrompt: string;
    let userMessage: string;

    if (existingHtml && changeRequest) {
      // REMIX mode: modify existing site based on feedback
      systemPrompt = REMIX_PROMPT;
      userMessage = `Here is the current website HTML:\n\n${existingHtml}\n\nThe student wants this change:\n"${changeRequest}"\n\nApply ONLY the requested change. Keep everything else exactly the same. Output the COMPLETE modified HTML file.`;
    } else {
      // FIRST BUILD: generate from scratch
      if (!projectSpec) {
        return Response.json(
          { error: "Project spec is required" },
          { status: 400 }
        );
      }
      systemPrompt = GENERATOR_PROMPT;
      userMessage = buildGeneratorMessages(
        projectSpec,
        conversationHistory || []
      );
    }

    const stream = await streamGeneration(systemPrompt, userMessage);

    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        try {
          for await (const event of stream) {
            if (
              event.type === "content_block_delta" &&
              event.delta.type === "text_delta"
            ) {
              controller.enqueue(
                encoder.encode(
                  `data: ${JSON.stringify({ text: event.delta.text })}\n\n`
                )
              );
            }
          }
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        } catch (error) {
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ error: "Generation failed" })}\n\n`
            )
          );
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (error) {
    console.error("Generate API error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
