import { put } from "@vercel/blob";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get("file") as File | null;
    const client = String(form.get("client") || "unknown-client");
    const leadId = String(form.get("leadId") || "unknown-lead");

    if (!file) {
      return new Response(JSON.stringify({ error: "No file provided" }), { status: 400 });
    }

    const safe = (s: string) => s.replace(/[^a-z0-9-_]/gi, "_");
    const key = `${safe(client)}/${safe(leadId)}/docs/${Date.now()}-${file.name}`;

    // Upload to Vercel Blob (public by default; set access: "private" if you prefer)
    const blob = await put(key, file, { access: "public" });

    return Response.json({ ok: true, url: blob.url, pathname: blob.pathname, name: file.name });
  } catch (err) {
    console.error("Blob upload error:", err);
    return new Response(JSON.stringify({ error: "Upload failed" }), { status: 500 });
  }
}
