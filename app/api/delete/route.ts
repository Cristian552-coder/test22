import { del } from "@vercel/blob";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const { url, pathname } = await req.json();
    if (!url && !pathname) {
      return new Response(JSON.stringify({ error: "Missing url or pathname" }), { status: 400 });
    }
    const target = url || pathname;
    await del(target);
    return Response.json({ ok: true });
  } catch (err) {
    console.error("Blob delete error:", err);
    return new Response(JSON.stringify({ error: "Delete failed" }), { status: 500 });
  }
}
