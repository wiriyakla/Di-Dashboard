// Types for Operations Dashboard

export interface ManagementFeeDebt {
  siteId: string;
  siteName: string;
  totalDebt: number;
  monthsOverdue: number;
  agingBucket: "1-3m" | "3-6m" | "6-12m" | ">12m";
  lastPaymentDate: string;
  monthlyFee: number;
  contactPerson: string;
}

export interface CommonFeeDebt {
  siteId: string;
  siteName: string;
  totalUnits: number;
  unitsInDebt: number;
  totalDebt: number;
  avgDebtPerUnit: number;
  agingBucket: "1-3m" | "3-6m" | "6-12m" | ">12m";
  collectionRate: number;
}

export interface ManpowerRecord {
  siteId: string;
  siteName: string;
  positions: ManpowerPosition[];
}

export interface ManpowerPosition {
  role: "BM" | "VM" | "Admin" | "Tech" | "TechSup";
  required: number;
  actual: number;
}

export interface SitePortfolio {
  totalManaged: number;
  totalValue: number;
  newSitesThisYear: number;
  newSitesValue: number;
  withdrawnSitesThisYear: number;
  withdrawnSitesValue: number;
  kpiTarget: number;
  kpiActual: number;
  statusBreakdown: SiteStatusBreakdown[];
  recentChanges: SiteChange[];
}

export interface SiteStatusBreakdown {
  status: "active" | "transition-in" | "transition-out" | "pending";
  count: number;
  totalValue: number;
}

export interface SiteChange {
  siteName: string;
  type: "in" | "out";
  date: string;
  value: number;
  reason: string;
}

export interface ManagementContract {
  siteId: string;
  siteName: string;
  contractStart: string;
  contractEnd: string;
  status: "expired" | "expiring-60d" | "active-60d-plus";
  daysRemaining: number;
  monthlyFee: number;
  renewalStatus: "renewed" | "pending" | "negotiating" | "not-renewing";
}

export type ScoreStatus = "red" | "amber" | "green";

export interface ProjectScore {
  siteName: string;
  feeScore: { status: ScoreStatus; detail: string };
  commonFeeScore: { status: ScoreStatus; detail: string };
  manpowerScore: { status: ScoreStatus; detail: string };
  contractScore: { status: ScoreStatus; detail: string };
  complaintScore: { status: ScoreStatus; detail: string };
  csatScore: { status: ScoreStatus; detail: string };
  redCount: number;
  amberCount: number;
  greenCount: number;
  overallStatus: ScoreStatus;
}

// Escrow / เงินคงเหลือสะสม
export interface EscrowBuAging {
  buName: string;
  days0to45: number;
  days46to60: number;
  days61to90: number;
  days91to120: number;
  days121to365: number;
  total: number;
}

export interface EscrowRequester {
  name: string;
  amount: number;
  buGroup: string;
}

export interface EscrowData {
  totalEscrow: number;
  buAging: EscrowBuAging[];
  requesters: EscrowRequester[];
}
// Complaint
export interface ComplaintRecord {
  id: number;
  siteName: string;
  date: string;
  category: string;
  description: string;
}

export interface ComplaintSummary {
  siteName: string;
  totalCount: number;
  categories: { category: string; count: number; latest: string }[];
  hasRepeatIn6Months: boolean;
  repeatDetails: string[];
}
// CSAT / ความพึงพอใจกรรมการและลูกบ้าน
export interface CsatCategory {
  name: string;       // e.g. "Branding", "Operation", "Central Team"
  score: number;      // 0-100
  failingTopics: CsatFailingTopic[];
}

export interface CsatFailingTopic {
  topic: string;      // e.g. "การสื่อสาร", "ความรวดเร็ว"
  score: number;      // individual topic score
}

export interface CsatSiteData {
  siteName: string;
  overallScore: number;           // 0-100
  respondentType: "committee" | "resident" | "both";
  respondentCount: number;
  director: string;
  riskLevel: string;
  problemCat: string;
  problemDesc: string;
  categories: CsatCategory[];
}

export interface CsatData {
  sites: CsatSiteData[];
}

// ---------- MPW Budget Overall (จำนวนคนตามใบต้นทาง) ----------
export type BudgetPositionKey = "bm" | "vm" | "ass" | "admin" | "concierge" | "tech_sup" | "tech";

export interface BudgetOverallRollup {
  type: string | null;            // "High Rise" | "Low Rise" | null
  status: string | null;          // "Active" | "InActive"
  sites: number;
  bgTotal: number;
  actTotal: number;
  gapTotal: number;
  fillPct: number | null;
  byPosition: Record<BudgetPositionKey, { bg: number; act: number }>;
}

export interface BudgetSiteRow {
  costCenter: string;
  siteName: string;
  type: string | null;
  status: string | null;
  bgTotal: number;
  actTotal: number;
  gapTotal: number;
  fillPct: number | null;
  byPosition: Record<BudgetPositionKey, { bg: number; act: number }>;
}

export interface BudgetOverallData {
  rollups: BudgetOverallRollup[];
  sites: BudgetSiteRow[];
}