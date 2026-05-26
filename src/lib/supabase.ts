// Lightweight Supabase REST wrapper — no SDK dependency
const URL_BASE = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export async function sb<T = unknown>(path: string, init?: RequestInit): Promise<T> {
  const url = `${URL_BASE}/rest/v1/${path}`;
  const res = await fetch(url, {
    ...init,
    headers: {
      apikey: ANON,
      Authorization: `Bearer ${ANON}`,
      ...(init?.headers || {}),
    },
    next: { revalidate: 60 },
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Supabase ${res.status}: ${path} — ${txt.slice(0, 300)}`);
  }
  return res.json() as Promise<T>;
}

// Server-only wrapper using the service-role key. Bypasses RLS — only call
// from Server Components / Route Handlers, never bundled to the client.
// Used for tables we deliberately do NOT expose to anon (e.g. mpw_budget).
export async function sbAdmin<T = unknown>(path: string, init?: RequestInit): Promise<T> {
  if (typeof window !== "undefined") {
    throw new Error("sbAdmin must only be used on the server");
  }
  const SERVICE_ROLE = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!SERVICE_ROLE) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set in environment");
  }
  const url = `${URL_BASE}/rest/v1/${path}`;
  const res = await fetch(url, {
    ...init,
    headers: {
      apikey: SERVICE_ROLE,
      Authorization: `Bearer ${SERVICE_ROLE}`,
      ...(init?.headers || {}),
    },
    next: { revalidate: 60 },
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Supabase admin ${res.status}: ${path} — ${txt.slice(0, 300)}`);
  }
  return res.json() as Promise<T>;
}
