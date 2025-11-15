// Vercel serverless function that proxies requests to the n8n webhook
// This handles CORS preflight and forwards the POST request
export default async function handler(req, res) {
  // Handle CORS preflight (OPTIONS request)
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Access-Control-Max-Age", "86400"); // 24 hours
    return res.status(200).end();
  }

  // Only allow POST requests
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST, OPTIONS");
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    // Forward the request to n8n webhook
    const webhookResponse = await fetch(
      "https://wlehd.app.n8n.cloud/webhook/tech-podcast",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(req.body), // Forward the request body as-is
      }
    );

    // Get the response data
    let data;
    const contentType = webhookResponse.headers.get("content-type") || "";
    const contentLength = webhookResponse.headers.get("content-length");

    // Read the response body once
    const text = await webhookResponse.text().catch(() => "");

    // Check if response has content
    if (contentLength === "0" || !text || text.trim() === "") {
      // Empty response
      data = { message: "Request processed successfully" };
    } else if (
      contentType.includes("application/json") ||
      text.trim().startsWith("{") ||
      text.trim().startsWith("[")
    ) {
      // Try to parse as JSON
      try {
        data = JSON.parse(text);
      } catch (e) {
        // If JSON parsing fails, return as text
        data = { text };
      }
    } else {
      // Non-JSON response
      data = { text };
    }

    // Set CORS headers for the response
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    // Forward the status and data from n8n
    return res.status(webhookResponse.status).json(data);
  } catch (error) {
    console.error("Error proxying to webhook:", error);

    // Set CORS headers even on error
    res.setHeader("Access-Control-Allow-Origin", "*");

    return res.status(500).json({
      error: "Internal server error",
      message: error.message,
    });
  }
}
