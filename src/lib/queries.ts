import { sb, sbAdmin } from "./supabase";
import type {
  ManagementFeeDebt, CommonFeeDebt, ManpowerRecord, SitePortfolio, ManagementContract,
  EscrowData, ComplaintRecord, CsatData, CsatSiteData,
  BudgetOverallData, BudgetOverallRollup, BudgetSiteRow, BudgetPositionKey,
} from "@/types";

// ---------- Management Fee Debt ----------
type DbDebt = {
  site_id: string; site_name: string; total_debt: number; months_overdue: number;
  aging_bucket: "1-3m"|"3-6m"|"6-12m"|">12m"; last_payment_date: string | null;
  monthly_fee: number; contact_person: string | null; rm: string | null; director: string | null;
};

export async function getManagementFeeDebts(): Promise<ManagementFeeDebt[]> {
  const rows = await sb<DbDebt[]>(`v_dashboard_management_fee_debts_active?select=*&order=total_debt.desc&limit=500`);
  return rows.map(r => ({
    siteId: r.site_id,
    siteName: r.site_name,
    totalDebt: Number(r.total_debt),
    monthsOverdue: r.months_overdue,
    agingBucket: r.aging_bucket,
    lastPaymentDate: r.last_payment_date ?? "",
    monthlyFee: Number(r.monthly_fee),
    contactPerson: r.contact_person ?? (r.rm ?? "—"),
  }));
}

// ---------- Common Fee Debt ----------
type DbCommon = {
  site_id: string; site_name: string; total_units: number; units_in_debt: number;
  total_debt: number; avg_debt_per_unit: number; aging_bucket: CommonFeeDebt["agingBucket"];
  collection_rate: number;
};

export async function getCommonFeeDebts(): Promise<CommonFeeDebt[]> {
  const rows = await sb<DbCommon[]>(`v_dashboard_common_fee_debts_active?select=*&order=total_debt.desc&limit=500`);
  return rows.map(r => ({
    siteId: r.site_id, siteName: r.site_name,
    totalUnits: r.total_units, unitsInDebt: r.units_in_debt,
    totalDebt: Number(r.total_debt), avgDebtPerUnit: Number(r.avg_debt_per_unit),
    agingBucket: r.aging_bucket, collectionRate: Number(r.collection_rate),
  }));
}

// ---------- Manpower ----------
type DbMpwReq = { site_id: string; site_name: string; role: "BM"|"VM"|"Admin"|"Tech"|"TechSup"; required: number };
type DbMpwAct = { site_id: string; site_name: string; role: string | null; actual_count: number };

export async function getManpowerRecords(): Promise<ManpowerRecord[]> {
  const [reqs, acts] = await Promise.all([
    sb<DbMpwReq[]>(`dashboard_manpower_required?select=site_id,site_name,role,required&limit=5000`),
    sb<DbMpwAct[]>(`v_dashboard_manpower_actual?select=site_id,site_name,role,actual_count&limit=5000`),
  ]);
  // Build actual lookup
  const actMap = new Map<string, Map<string, number>>();
  for (const a of acts) {
    if (!a.role) continue;
    if (!actMap.has(a.site_id)) actMap.set(a.site_id, new Map());
    actMap.get(a.site_id)!.set(a.role, a.actual_count);
  }
  // Group required by site_id
  const reqMap = new Map<string, DbMpwReq[]>();
  const nameMap = new Map<string, string>();
  for (const r of reqs) {
    if (!reqMap.has(r.site_id)) reqMap.set(r.site_id, []);
    reqMap.get(r.site_id)!.push(r);
    nameMap.set(r.site_id, r.site_name);
  }
  const out: ManpowerRecord[] = [];
  for (const [siteId, rs] of reqMap) {
    const actsForSite = actMap.get(siteId) || new Map();
    out.push({
      siteId,
      siteName: nameMap.get(siteId) || "",
      positions: rs.map(r => ({
        role: r.role,
        required: r.required,
        actual: actsForSite.get(r.role) || 0,
      })),
    });
  }
  return out;
}

// ---------- Portfolio + Contracts ----------
type DbPortfolio = { total_managed: number; total_value: number; new_sites_this_year: number; new_sites_value: number; withdrawn_sites_this_year: number; withdrawn_sites_value: number };
type DbStatusBd = { status: "active"|"transition-in"|"transition-out"|"pending"; cnt: number; total_value: number };
type DbSiteChange = { site_name: string; change_type: "in"|"out"; change_date: string; value: number; reason: string | null };
type DbKpi = { year: number; kpi_target: number };

export async function getSitePortfolio(): Promise<SitePortfolio> {
  const [[summary], statusRows, changes, [kpi]] = await Promise.all([
    sb<DbPortfolio[]>(`v_dashboard_portfolio_summary?select=*&limit=1`),
    sb<DbStatusBd[]>(`v_dashboard_status_breakdown?select=*`),
    sb<DbSiteChange[]>(`dashboard_site_changes?select=*&order=change_date.desc&limit=10`),
    sb<DbKpi[]>(`dashboard_portfolio_kpi?select=*&order=year.desc&limit=1`),
  ]);
  return {
    totalManaged: summary?.total_managed ?? 0,
    totalValue: Number(summary?.total_value ?? 0),
    newSitesThisYear: summary?.new_sites_this_year ?? 0,
    newSitesValue: Number(summary?.new_sites_value ?? 0),
    withdrawnSitesThisYear: summary?.withdrawn_sites_this_year ?? 0,
    withdrawnSitesValue: Number(summary?.withdrawn_sites_value ?? 0),
    kpiTarget: kpi?.kpi_target ?? 0,
    kpiActual: summary?.total_managed ?? 0,
    statusBreakdown: statusRows.map(s => ({ status: s.status, count: s.cnt, totalValue: Number(s.total_value) })),
    recentChanges: changes.map(c => ({
      siteName: c.site_name, type: c.change_type, date: c.change_date,
      value: Number(c.value), reason: c.reason ?? "",
    })),
  };
}

type DbContract = {
  site_id: string; site_name: string; contract_start: string | null; contract_end: string | null;
  status: ManagementContract["status"]; days_remaining: number;
  monthly_fee: number; renewal_status: ManagementContract["renewalStatus"];
};

export async function getManagementContracts(): Promise<ManagementContract[]> {
  const rows = await sb<DbContract[]>(`v_dashboard_contracts?select=*&order=days_remaining.asc&limit=1000`);
  return rows.map(r => ({
    siteId: r.site_id,
    siteName: r.site_name,
    contractStart: r.contract_start ?? "",
    contractEnd: r.contract_end ?? "",
    status: r.status,
    daysRemaining: r.days_remaining,
    monthlyFee: Number(r.monthly_fee),
    renewalStatus: r.renewal_status,
  }));
}

// ---------- Escrow ----------
type DbEscrowBu = { bu_name: string; days_0_45: number; days_46_60: number; days_61_90: number; days_91_120: number; days_121_365: number; total: number };
type DbEscrowReq = { requester_name: string; amount: number; bu_group: string };

export async function getEscrowData(): Promise<EscrowData> {
  const [bus, reqs] = await Promise.all([
    sb<DbEscrowBu[]>(`dashboard_escrow_bu_aging?select=*&order=total.desc`),
    sb<DbEscrowReq[]>(`dashboard_escrow_requesters?select=*&order=amount.desc&limit=500`),
  ]);
  const total = bus.reduce((s, b) => s + Number(b.total), 0);
  return {
    totalEscrow: total,
    buAging: bus.map(b => ({
      buName: b.bu_name,
      days0to45: Number(b.days_0_45), days46to60: Number(b.days_46_60),
      days61to90: Number(b.days_61_90), days91to120: Number(b.days_91_120),
      days121to365: Number(b.days_121_365), total: Number(b.total),
    })),
    requesters: reqs.map(r => ({ name: r.requester_name, amount: Number(r.amount), buGroup: r.bu_group })),
  };
}

// ---------- Complaints ----------
type DbComplaint = { id: number; site_name: string; occurred_on: string; category: string; description: string };

export async function getComplaints(): Promise<ComplaintRecord[]> {
  const rows = await sb<DbComplaint[]>(`dashboard_complaints?select=*&order=occurred_on.desc&limit=3000`);
  return rows.map(r => ({
    id: r.id, siteName: r.site_name, date: r.occurred_on,
    category: r.category, description: r.description,
  }));
}

// ---------- CSAT ----------
type DbCsat = {
  site_name: string; overall_score: number; respondent_type: "committee"|"resident"|"both";
  respondent_count: number; director: string | null; risk_level: string | null;
  problem_cat: string | null; problem_desc: string | null;
  categories: { name: string; score: number; failingTopics: { topic: string; score: number }[] }[];
};

// ---------- Budget Overall (MPW_Budget vs actual headcount) ----------
type DbBudgetOverallRow = {
  type: string | null; status: string | null; sites: number;
  bg_total: number; bg_bm: number; bg_vm: number; bg_ass: number;
  bg_admin: number; bg_concierge: number; bg_tech_sup: number; bg_tech: number;
  act_total: number; act_bm: number; act_vm: number; act_ass: number;
  act_admin: number; act_concierge: number; act_tech_sup: number; act_tech: number;
  gap_total: number; fill_pct: number | null;
};

type DbBudgetSiteRow = {
  cost_center: string; site_name: string; type: string | null; status: string | null;
  bg_total: number; bg_bm: number; bg_vm: number; bg_ass: number;
  bg_admin: number; bg_concierge: number; bg_tech_sup: number; bg_tech: number;
  act_total: number; act_bm: number; act_vm: number; act_ass: number;
  act_admin: number; act_concierge: number; act_tech_sup: number; act_tech: number;
  gap_total: number; fill_pct: number | null;
};

const POSITION_KEYS: BudgetPositionKey[] = ["bm", "vm", "ass", "admin", "concierge", "tech_sup", "tech"];

function makeByPosition<R extends Record<string, unknown>>(r: R): Record<BudgetPositionKey, { bg: number; act: number }> {
  const obj = {} as Record<BudgetPositionKey, { bg: number; act: number }>;
  for (const k of POSITION_KEYS) {
    obj[k] = {
      bg: Number(r[`bg_${k}`] ?? 0),
      act: Number(r[`act_${k}`] ?? 0),
    };
  }
  return obj;
}

export async function getBudgetOverall(): Promise<BudgetOverallData> {
  const [rollupRows, siteRows] = await Promise.all([
    sbAdmin<DbBudgetOverallRow[]>(`v_mpw_budget_overall?select=*&order=type.asc,status.asc`),
    sbAdmin<DbBudgetSiteRow[]>(`v_mpw_budget_vs_actual?select=*&order=gap_total.asc`),
  ]);

  const rollups: BudgetOverallRollup[] = rollupRows.map(r => ({
    type: r.type,
    status: r.status,
    sites: Number(r.sites),
    bgTotal: Number(r.bg_total),
    actTotal: Number(r.act_total),
    gapTotal: Number(r.gap_total),
    fillPct: r.fill_pct === null ? null : Number(r.fill_pct),
    byPosition: makeByPosition(r as unknown as Record<string, unknown>),
  }));

  const sites: BudgetSiteRow[] = siteRows.map(s => ({
    costCenter: s.cost_center,
    siteName: s.site_name,
    type: s.type,
    status: s.status,
    bgTotal: Number(s.bg_total),
    actTotal: Number(s.act_total),
    gapTotal: Number(s.gap_total),
    fillPct: s.fill_pct === null ? null : Number(s.fill_pct),
    byPosition: makeByPosition(s as unknown as Record<string, unknown>),
  }));

  return { rollups, sites };
}

export async function getCsatData(): Promise<CsatData> {
  const rows = await sb<DbCsat[]>(`v_dashboard_csat_sites_active?select=*&order=overall_score.asc&limit=200`);
  const sites: CsatSiteData[] = rows.map(r => ({
    siteName: r.site_name,
    overallScore: r.overall_score,
    respondentType: r.respondent_type,
    respondentCount: r.respondent_count,
    director: r.director ?? "",
    riskLevel: r.risk_level ?? "",
    problemCat: r.problem_cat ?? "",
    problemDesc: r.problem_desc ?? "",
    categories: (r.categories || []).map(c => ({
      name: c.name,
      score: c.score,
      failingTopics: c.failingTopics || [],
    })),
  }));
  return { sites };
}
