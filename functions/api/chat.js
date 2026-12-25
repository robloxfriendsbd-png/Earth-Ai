
export async function onRequestPost(context) {
  try {
    const { request, env } = context;

    const body = await request.json();
    const message = body.message;

    if (!message || typeof message !== "string") {
      return Response.json(
        { error: "Please enter a message." },
        { status: 400 }
      );
    }

    if (message.length > 12000) {
      return Response.json(
        { error: "Message is too long." },
        { status: 400 }
      );
    }

    if (!env.AI) {
      return Response.json(
        { error: "AI service is not connected yet." },
        { status: 503 }
      );
    }

    const result = await env.AI.run(
      "@cf/meta/llama-3.1-8b-instruct",
      {
        messages: [
          {
            role: "system",
            content:
              "You are EARTH AI, a helpful, friendly and intelligent AI assistant. Answer clearly and accurately. Support Bengali and English. If you are unsure, say so honestly."
          },
          {
            role: "user",
            content: message
          }
        ]
      }
    );

    return Response.json({
      reply: result.response || "I could not generate a response."
    });

  } catch (error) {
    return Response.json(
      { error: "EARTH AI could not process your request." },
      { status: 500 }
    );
  }
}
