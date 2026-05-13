// Mock data for Operations Dashboard — 50 projects with guaranteed red/amber/green mix
import type { ManagementFeeDebt, CommonFeeDebt, ManpowerRecord, SitePortfolio, ManagementContract } from "@/types";

// Simple seeded random (mulberry32)
function mulberry32(seed: number) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const rand = mulberry32(2026);

function pick<T>(arr: T[]): T { return arr[Math.floor(rand() * arr.length)]; }
function between(min: number, max: number): number { return Math.round((min + rand() * (max - min)) * 100) / 100; }
function intBetween(min: number, max: number): number { return Math.floor(min + rand() * (max - min + 1)); }

const FIRST_NAMES = ["เดอะ","แอสปาย","เซนโทร","พลีโน่","ริธึ่ม","ไลฟ์","เอสตาเบ","โมนีค","ดีคอนโด","เซล","เดอะซิตี้","แฮปปี้","เลอ","พรีเมี่ยม","ดิเอ็กซ์คลูซีฟ","โมติ","ลดาวัลย์","เศรษฐสิริ","วีธารา","ดิออริจิ้น","เอพพิโซด","พลัมคอนโด","เฮ้าส์","พอส","บี","โซล","ศุภาลัย","โนเบิล","แกรนด์","เดอะทรี","ชัยพฤกษ์","พาร์ค"];
const LAST_NAMES = ["รัชดา","ลาดพร้าว","สุขุมวิท","รามคำแหง","แจ้งวัฒนะ","สาทร","อ่อนนุช","พหลโยธิน","งามวงศ์วาน","พระราม 9","ติวานนท์","วงแหวน","เกษตร","นวมินทร์","บางนา","ศรีนครินทร์","เพชรเกษม","กาญจนาภิเษก","มอเตอร์เวย์","ประชาอุทธ","รามอินทรา","รัตนาธิเบศร์","ราชพฤกษ์","เจริญกรุง","อโศก","ดอนเมือง","แพรกษา","สนามบินน้ำ","สายไหม","ไฟฉาย"];
const TYPES = ["คอนโด","วิลเลจ","ทาวน์","เพลส","ปาร์ค","สเตชั่น","สวีท","เรสซิเดนซ์","สแควร์","การ์เด้น"];

function genSiteName(i: number): string {
  const fn = FIRST_NAMES[i % FIRST_NAMES.length];
  const ln = LAST_NAMES[Math.floor(i / FIRST_NAMES.length) % LAST_NAMES.length];
  const tp = TYPES[Math.floor(i / (FIRST_NAMES.length * LAST_NAMES.length)) % TYPES.length];
  return `${fn} ${ln} ${tp}`;
}

// Generate 50 sites
const SITES = Array.from({ length: 50 }, (_, i) => genSiteName(i));

type FeeConfig = { months: number; fee: number };

function genFeeConfigs(): FeeConfig[] {
  const configs: FeeConfig[] = [];
  for (let i = 0; i < 50; i++) {
    if (i < 20) configs.push({ months: intBetween(3, 14), fee: intBetween(350, 1200) * 100 });       // red 40%
    else if (i < 35) configs.push({ months: 2, fee: intBetween(350, 1200) * 100 });                   // amber 30%
    else configs.push({ months: intBetween(0, 1), fee: intBetween(350, 1200) * 100 });                // green 30%
  }
  return configs.sort(() => rand() - 0.5); // shuffle
}

const feeConfigs = genFeeConfigs();

export const managementFeeDebts: ManagementFeeDebt[] = SITES.map((name, i) => {
  const cfg = feeConfigs[i];
  const aging: ManagementFeeDebt["agingBucket"] =
    cfg.months >= 12 ? ">12m" : cfg.months >= 6 ? "6-12m" : cfg.months >= 3 ? "3-6m" : cfg.months >= 1 ? "1-3m" : "1-3m";
  const lastPayment = new Date("2026-05-13");
  lastPayment.setDate(lastPayment.getDate() - cfg.months * 30);
  return {
    siteId: `SITE-${String(i + 1).padStart(3, "0")}`,
    siteName: name,
    totalDebt: cfg.months * cfg.fee,
    monthsOverdue: cfg.months,
    agingBucket: aging,
    lastPaymentDate: lastPayment.toISOString().slice(0, 10),
    monthlyFee: cfg.fee,
    contactPerson: pick(["คุณสมชาย", "คุณวิชัย", "คุณสุภาพร", "คุณนภา", "คุณธนา"]),
  };
});

// Common Area Fee — 45 projects with guaranteed mix
type CfConfig = { units: number; pct: number; collRate: number };
const cfConfigs: CfConfig[] = [];
for (let i = 0; i < 45; i++) {
  if (i < 18) cfConfigs.push({ units: intBetween(200, 700), pct: between(20, 45), collRate: intBetween(60, 89) });    // red 40%
  else if (i < 30) cfConfigs.push({ units: intBetween(120, 500), pct: between(5, 15), collRate: intBetween(90, 94) }); // amber 27%
  else cfConfigs.push({ units: intBetween(80, 350), pct: between(1, 5), collRate: intBetween(95, 100) });              // green 33%
}
cfConfigs.sort(() => rand() - 0.5);

export const commonFeeDebts: CommonFeeDebt[] = cfConfigs.map((cfg, i) => {
  const name = SITES[i % SITES.length];
  const unitsInDebt = Math.round(cfg.units * cfg.pct / 100);
  const avgDebtPerUnit = intBetween(80, 650) * 100;
  const totalDebt = unitsInDebt * avgDebtPerUnit;
  const aging: CommonFeeDebt["agingBucket"] = cfg.collRate < 85 ? "6-12m" : cfg.collRate < 90 ? "3-6m" : "1-3m";
  return { siteId: `SITE-${String(i + 1).padStart(3, "0")}`, siteName: name, totalUnits: cfg.units, unitsInDebt, totalDebt, avgDebtPerUnit, agingBucket: aging, collectionRate: cfg.collRate };
});

// Manpower — 48 projects
export const manpowerRecords: ManpowerRecord[] = SITES.slice(0, 48).map((name, i) => {
  let netDiff: number;
  if (i < 19) netDiff = intBetween(-5, -2);      // red 40%
  else if (i < 32) netDiff = pick([-1, 1]);       // amber 27%
  else netDiff = 0;                                // green 33%

  const actual = { BM: 1, VM: intBetween(1, 2), Admin: intBetween(1, 3), Tech: intBetween(3, 6), TechSup: 1 };
  actual[["BM","VM","Admin","Tech","TechSup"][intBetween(0, 4)] as keyof typeof actual] += netDiff;
  if (actual.BM < 0) actual.BM = 0;
  if (actual.VM < 0) actual.VM = 0;
  if (actual.Admin < 0) actual.Admin = 0;
  if (actual.Tech < 0) actual.Tech = 0;
  if (actual.TechSup < 0) actual.TechSup = 0;

  return {
    siteId: `SITE-${String(i + 1).padStart(3, "0")}`,
    siteName: name,
    positions: [
      { role: "BM" as const, required: 1, actual: actual.BM },
      { role: "VM" as const, required: intBetween(1, 2), actual: actual.VM },
      { role: "Admin" as const, required: intBetween(1, 3), actual: actual.Admin },
      { role: "Tech" as const, required: intBetween(3, 6), actual: actual.Tech },
      { role: "TechSup" as const, required: 1, actual: actual.TechSup },
    ],
  };
});

// Site Portfolio
export const sitePortfolio: SitePortfolio = {
  totalManaged: 34, totalValue: 2_450_000_000, newSitesThisYear: 5, newSitesValue: 320_000_000,
  withdrawnSitesThisYear: 2, withdrawnSitesValue: 140_000_000, kpiTarget: 38, kpiActual: 34,
  statusBreakdown: [
    { status: "active", count: 28, totalValue: 2_050_000_000 },
    { status: "transition-in", count: 3, totalValue: 250_000_000 },
    { status: "transition-out", count: 2, totalValue: 110_000_000 },
    { status: "pending", count: 1, totalValue: 40_000_000 },
  ],
  recentChanges: [
    { siteName: "Rhythm Ekkamai", type: "in", date: "2026-04-15", value: 85_000_000, reason: "New contract" },
    { siteName: "Ashton Asoke", type: "out", date: "2026-03-10", value: 65_000_000, reason: "Board decision" },
    { siteName: "Noble Around Ari", type: "in", date: "2026-02-01", value: 120_000_000, reason: "Bid win" },
    { siteName: "Ideo Q Victory", type: "in", date: "2026-01-18", value: 45_000_000, reason: "Referral" },
    { siteName: "Supalai Park", type: "out", date: "2025-12-20", value: 75_000_000, reason: "End of contract" },
  ],
};

// Contracts — 50 projects
export const managementContracts: ManagementContract[] = SITES.map((name, i) => {
  const now = new Date("2026-05-13");
  let status: ManagementContract["status"];
  let renewal: ManagementContract["renewalStatus"];
  let monthsFromNow: number;
  if (i < 20) { // red 40%
    if (i < 10) { monthsFromNow = -intBetween(1, 6); status = "expired"; renewal = pick(["not-renewing", "pending"]); }
    else { monthsFromNow = intBetween(1, 2); status = "expiring-60d"; renewal = "pending"; }
  } else if (i < 32) { // amber 24%
    monthsFromNow = intBetween(1, 2); status = "expiring-60d"; renewal = "negotiating";
  } else { // green 36%
    monthsFromNow = intBetween(3, 24); status = monthsFromNow <= 2 ? "expiring-60d" : "active-60d-plus"; renewal = pick(["renewed", "pending"]);
  }
  const endDate = new Date(now);
  endDate.setMonth(endDate.getMonth() + monthsFromNow);
  const daysRemaining = Math.round((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  const startDate = new Date(endDate);
  startDate.setMonth(startDate.getMonth() - 12);
  return {
    siteId: `SITE-${String(i + 1).padStart(3, "0")}`,
    siteName: name,
    contractStart: startDate.toISOString().slice(0, 10),
    contractEnd: endDate.toISOString().slice(0, 10),
    status: daysRemaining < 0 ? "expired" : daysRemaining <= 60 ? "expiring-60d" : "active-60d-plus",
    daysRemaining,
    monthlyFee: intBetween(350, 1200) * 100,
    renewalStatus: renewal,
  };
});