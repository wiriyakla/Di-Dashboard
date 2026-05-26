import { sb } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [debt, common, csat, comp] = await Promise.all([
      sb<{ count: string }[]>(`dashboard_management_fee_debts?select=site_id&limit=1`),
      sb<{ count: string }[]>(`dashboard_common_fee_debts?select=site_id&limit=1`),
      sb<{ count: string }[]>(`dashboard_csat_sites?select=site_name&limit=1`),
      sb<{ count: string }[]>(`dashboard_complaints?select=id&limit=1`),
    ]);
    return Response.json({
      ok: true,
      tables: {
        dashboard_management_fee_debts: debt.length > 0,
        dashboard_common_fee_debts: common.length > 0,
        dashboard_csat_sites: csat.length > 0,
        dashboard_complaints: comp.length > 0,
      },
    });
  } catch (e) {
    return Response.json({ ok: false, error: (e as Error).message }, { status: 500 });
  }
}
