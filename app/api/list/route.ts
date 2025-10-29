import { list } from "@vercel/blob";

export const runtime = "nodejs";

function safe(s: string) {
  return s.replace(/[^a-z0-9-_]/gi, "_");
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const client = String(searchParams.get("client") || "unknown-client");
    const leadId = String(searchParams.get("leadId") || "unknown-lead");

    const prefix = `${safe(client)}/${safe(leadId)}/docs/`;

    const blobs = await list({ prefix });

    return Response.json({
      ok: true,
      items: blobs.blobs.map(b => ({
        url: b.url,
        pathname: b.pathname,
        size: b.size,
        uploadedAt: b.uploadedAt
      }))
    });
  } catch (err) {
    console.error("Blob list error:", err);
    return new Response(JSON.stringify({ error: "List failed" }), { status: 500 });
  }
}
