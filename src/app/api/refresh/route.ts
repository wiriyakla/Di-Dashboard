import { revalidatePath } from "next/cache";

// Manual cache refresh: POST /api/refresh
// Header: x-refresh-secret  (must match REFRESH_SECRET)
export async function POST(req: Request) {
  const secret = req.headers.get("x-refresh-secret");
  const expected = process.env.REFRESH_SECRET;
  if (!expected || secret !== expected) {
    return Response.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }
  revalidatePath("/", "layout");
  return Response.json({ ok: true, revalidated: "/" });
}

export function GET() {
  return Response.json({ ok: true, hint: "POST with header x-refresh-secret to invalidate cache" });
}
