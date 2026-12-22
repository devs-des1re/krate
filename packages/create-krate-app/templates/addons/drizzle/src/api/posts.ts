import { createPost, listPosts } from "../db/queries/posts";

export async function GET() {
  return Response.json({ data: await listPosts() });
}

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { title?: unknown } | null;
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  if (!title) return Response.json({ error: "title is required" }, { status: 400 });
  return Response.json({ data: await createPost(title) }, { status: 201 });
}
