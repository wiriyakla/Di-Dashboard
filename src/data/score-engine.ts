import type { ManagementFeeDebt, CommonFeeDebt, ManpowerRecord, ManagementContract, ProjectScore, ScoreStatus, ComplaintSummary, CsatSiteData } from "@/types";

function feeStatus(d: ManagementFeeDebt): { status: ScoreStatus; detail: string } {
  if (d.monthsOverdue >= 3) return { status: "red", detail: "ค้าง " + d.monthsOverdue + " เดือน (ยอด " + d.totalDebt.toLocaleString() + ")" };
  if (d.monthsOverdue >= 2) return { status: "amber", detail: "ค้าง " + d.monthsOverdue + " เดือน" };
  return { status: "green", detail: "ค้าง " + d.monthsOverdue + " เดือน" };
}

function commonFeeStatus(d: CommonFeeDebt): { status: ScoreStatus; detail: string } {
  if (d.collectionRate < 90) return { status: "red", detail: "เก็บได้ " + d.collectionRate.toFixed(0) + "% (" + d.unitsInDebt + "/" + d.totalUnits + " ห้องค้าง)" };
  if (d.collectionRate < 95) return { status: "amber", detail: "เก็บได้ " + d.collectionRate.toFixed(0) + "%" };
  return { status: "green", detail: "เก็บได้ " + d.collectionRate.toFixed(0) + "%" };
}

function manpowerStatus(m: ManpowerRecord): { status: ScoreStatus; detail: string } {
  const netDiff = m.positions.reduce((s, p) => s + (p.actual - p.required), 0);
  const absDiff = Math.abs(netDiff);
  if (absDiff > 1) {
    const label = netDiff < 0 ? "ขาด " + absDiff : "เกิน " + absDiff;
    const detail = label + " อัตรา (" + m.positions.map(p => {
      const d = p.actual - p.required;
      return d !== 0 ? p.role + (d > 0 ? "+" : "") + d : null;
    }).filter(Boolean).join(", ") + ")";
    return { status: "red", detail };
  }
  if (absDiff === 1) {
    const label = netDiff < 0 ? "ขาด 1" : "เกิน 1";
    return { status: "amber", detail: label + " อัตรา" };
  }
  return { status: "green", detail: "ครบทุกตำแหน่ง" };
}

function contractStatus(c: ManagementContract): { status: ScoreStatus; detail: string } {
  if (c.status === "expired") {
    const overdueDays = Math.abs(c.daysRemaining);
    if (c.renewalStatus === "renewed") return { status: "amber", detail: "เกิน " + overdueDays + " วัน (ต่อแล้ว)" };
    return { status: "red", detail: "เกิน " + overdueDays + " วัน (" + (c.renewalStatus === "not-renewing" ? "ไม่ต่อ" : "ยังไม่ต่อ") + ")" };
  }
  if (c.status === "expiring-60d") {
    if (c.renewalStatus === "renewed") return { status: "green", detail: "เหลือ " + c.daysRemaining + " วัน (ต่อแล้ว)" };
    if (c.renewalStatus === "negotiating") return { status: "amber", detail: "เหลือ " + c.daysRemaining + " วัน (กำลังเจรจา)" };
    return { status: "red", detail: "เหลือ " + c.daysRemaining + " วัน (ยังไม่เซ็น)" };
  }
  return { status: "green", detail: "เหลือ " + c.daysRemaining + " วัน" };
}


function complaintStatus(cs: ComplaintSummary | undefined): { status: ScoreStatus; detail: string } {
  if (!cs || cs.totalCount === 0) return { status: "green", detail: "0 ครั้ง" };
  if (cs.totalCount > 6 || cs.hasRepeatIn6Months) return { status: "red", detail: cs.totalCount + " ครั้ง" + (cs.hasRepeatIn6Months ? " (ซ้ำ)" : "") };
  if (cs.totalCount >= 4) return { status: "amber", detail: cs.totalCount + " ครั้ง" };
  return { status: "green", detail: cs.totalCount + " ครั้ง" };
}

function csatStatus(cs: CsatSiteData | undefined): { status: ScoreStatus; detail: string } {
  if (!cs) return { status: "green", detail: "ไม่มีข้อมูล" };
  const s = cs.overallScore;
  if (s < 80) {
    const failingCats = cs.categories.filter(c => c.score < 80);
    const failingDetails = failingCats.map(c => c.name + "(" + c.score + ")").join(", ");
    return { status: "red", detail: "คะแนน " + s + " — ปัญหาที่: " + (failingDetails || "ภาพรวม") };
  }
  if (s < 90) {
    const weakCats = cs.categories.filter(c => c.score < 90);
    const weakDetails = weakCats.map(c => c.name + "(" + c.score + ")").join(", ");
    return { status: "amber", detail: "คะแนน " + s + (weakDetails ? " — ต้องปรับ: " + weakDetails : "") };
  }
  return { status: "green", detail: "คะแนน " + s };
}function overallStatus(allStatuses: ScoreStatus[]): ScoreStatus {
  const scoreMap: Record<ScoreStatus, number> = { red: 0, amber: 0.5, green: 1 };
  const avg = allStatuses.reduce((s, st) => s + scoreMap[st], 0) / Math.max(allStatuses.length, 1);
  const pct = Math.round(avg * 100);
  if (pct < 70) return "red";
  if (pct < 80) return "amber";
  return "green";
}

export function computeProjectScores(
  fees: ManagementFeeDebt[],
  commonFees: CommonFeeDebt[],
  manpower: ManpowerRecord[],
  contracts: ManagementContract[],
  complaintSummaries: ComplaintSummary[],
  csatSites: CsatSiteData[]
): ProjectScore[] {
  const siteNames = new Set([
    ...fees.map(d => d.siteName),
    ...commonFees.map(d => d.siteName),
    ...manpower.map(d => d.siteName),
    ...contracts.map(d => d.siteName),
  ]);

  const feeMap = new Map(fees.map(d => [d.siteName, d]));
  const cfMap = new Map(commonFees.map(d => [d.siteName, d]));
  const mpMap = new Map(manpower.map(d => [d.siteName, d]));
  const ctMap = new Map(contracts.map(d => [d.siteName, d]));
  const cpMap = new Map(complaintSummaries.map(d => [d.siteName, d]));
  const csMap = new Map(csatSites.map(d => [d.siteName, d]));

  const results: ProjectScore[] = [];

  for (const name of siteNames) {
    const fee = feeMap.get(name);
    const cf = cfMap.get(name);
    const mp = mpMap.get(name);
    const ct = ctMap.get(name);

    const feeScore = fee ? feeStatus(fee) : { status: "green" as ScoreStatus, detail: "ไม่มีข้อมูล" };
    const commonFeeScore = cf ? commonFeeStatus(cf) : { status: "green" as ScoreStatus, detail: "ไม่มีข้อมูล" };
    const manpowerScore = mp ? manpowerStatus(mp) : { status: "green" as ScoreStatus, detail: "ไม่มีข้อมูล" };
    const contractScore = ct ? contractStatus(ct) : { status: "green" as ScoreStatus, detail: "ไม่มีข้อมูล" };
    const cp = cpMap.get(name);
    const complaintScore = complaintStatus(cp);
    const cs = csMap.get(name);
    const csatScore = csatStatus(cs);

    let redCount = 0, amberCount = 0, greenCount = 0;
    [feeScore, commonFeeScore, manpowerScore, contractScore, complaintScore, csatScore].forEach(s => {
      if (s.status === "red") redCount++;
      else if (s.status === "amber") amberCount++;
      else greenCount++;
    });

    results.push({
      siteName: name,
      feeScore,
      commonFeeScore,
      manpowerScore,
      contractScore,
      complaintScore,
      csatScore,
      redCount,
      amberCount,
      greenCount,
      overallStatus: overallStatus([feeScore.status, commonFeeScore.status, manpowerScore.status, contractScore.status, complaintScore.status, csatScore.status]),
    });
  }

  results.sort((a, b) => {
    if (a.redCount !== b.redCount) return b.redCount - a.redCount;
    if (a.amberCount !== b.amberCount) return b.amberCount - a.amberCount;
    return a.siteName.localeCompare(b.siteName);
  });

  return results;
}