"use client";

import { useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  DollarSign, Building2, Users, FileText, MessageSquareWarning, ThumbsUp, Landmark,
  AlertTriangle, CheckCircle2, TrendingUp, TrendingDown, Shield,
} from "lucide-react";
import type {
  ManagementFeeDebt, CommonFeeDebt, ManpowerRecord, ManagementContract,
  ComplaintRecord, CsatSiteData,
} from "@/types";
import { computeComplaintSummary } from "@/data/complaints";

interface Props {
  feeData: ManagementFeeDebt[];
  commonFeeData: CommonFeeDebt[];
  manpowerData: ManpowerRecord[];
  contractData: ManagementContract[];
  complaintData: ComplaintRecord[];
  csatData: CsatSiteData[];
}

function MetricCard({ label, value, sub, tone, icon: Icon }: {
  label: string; value: string | number; sub?: string;
  tone: "red" | "amber" | "green" | "neutral";
  icon: React.ComponentType<{ className?: string }>;
}) {
  const toneMap = {
    red: { bg: "bg-red-50/50 border-red-200", text: "text-red-600" },
    amber: { bg: "bg-amber-50/50 border-amber-200", text: "text-amber-600" },
    green: { bg: "bg-green-50/50 border-green-200", text: "text-green-600" },
    neutral: { bg: "bg-zinc-50/50 border-zinc-200", text: "text-foreground" },
  };
  const t = toneMap[tone];
  return (
    <div className={cn("rounded-lg border px-4 py-3", t.bg)}>
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">{label}</p>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </div>
      <p className={cn("text-xl font-bold mt-1", t.text)}>{value}</p>
      {sub && <p className="text-[11px] text-muted-foreground mt-0.5">{sub}</p>}
    </div>
  );
}

function StatRow({ label, total, problem, problemPct, tone, icon: Icon }: {
  label: string; total: number; problem: number; problemPct: number;
  tone: "red" | "amber" | "green";
  icon: React.ComponentType<{ className?: string }>;
}) {
  const config = {
    red: { barColor: "bg-red-500", badge: "bg-red-50 border-red-200 text-red-700" },
    amber: { barColor: "bg-amber-500", badge: "bg-amber-50 border-amber-200 text-amber-700" },
    green: { barColor: "bg-green-500", badge: "bg-green-50 border-green-200 text-green-700" },
  };
  const c = config[tone];
  return (
    <div className="flex items-center gap-3 py-2">
      <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
      <span className="text-sm font-medium w-24 shrink-0">{label}</span>
      <div className="flex-1 h-2 bg-zinc-100 rounded-full overflow-hidden">
        <div
          className={cn("h-full rounded-full transition-all", c.barColor)}
          style={{ width: problemPct + "%" }}
        />
      </div>
      <span className={cn("text-sm font-semibold tabular-nums", tone === "red" ? "text-red-600" : tone === "amber" ? "text-amber-600" : "text-green-600")}>
        {problemPct}%
      </span>
      <Badge variant="outline" className={cn("text-xs", c.badge)}>
        {problem}/{total}
      </Badge>
    </div>
  );
}

export function ExecutiveSummary({
  feeData, commonFeeData, manpowerData, contractData,
  complaintData, csatData,
}: Props) {
  const stats = useMemo(() => {
    const totalProjects = 11;
    // Fees: > 3 months overdue
    const feeProblem = feeData.filter(d => d.monthsOverdue >= 3).length;
    // Common fee: collection < 90%
    const cfProblem = commonFeeData.filter(d => d.collectionRate < 90).length;
    // Manpower: |diff| > 1
    const mpProblem = manpowerData.filter(d => {
      const net = d.positions.reduce((s, p) => s + (p.actual - p.required), 0);
      return Math.abs(net) > 1;
    }).length;
    // Contracts: expired or expiring within 60d without renewal in progress
    const ctProblem = contractData.filter(d =>
      d.status === "expired" ||
      (d.status === "expiring-60d" && d.renewalStatus !== "renewed" && d.renewalStatus !== "negotiating")
    ).length;
    // Complaints: has repeat in 6 months
    const compSummaries = computeComplaintSummary(complaintData);
    const cpProblem = compSummaries.filter(s => s.hasRepeatIn6Months).length;
    // CSAT: overall < 80
    const csatProblem = csatData.filter(s => s.overallScore < 80).length;

    return { totalProjects, feeProblem, cfProblem, mpProblem, ctProblem, cpProblem, csatProblem };
  }, [feeData, commonFeeData, manpowerData, contractData, complaintData, csatData]);

  const { totalProjects, feeProblem, cfProblem, mpProblem, ctProblem, cpProblem, csatProblem } = stats;

  const totalProblemProjects = feeData.filter((d, i) => {
    const cf = commonFeeData[i];
    const mp = manpowerData[i];
    const ct = contractData[i];
    const scores = [
      d.monthsOverdue >= 3,
      cf && cf.collectionRate < 90,
      mp && Math.abs(mp.positions.reduce((s, p) => s + (p.actual - p.required), 0)) > 1,
      ct && (ct.status === "expired" || (ct.status === "expiring-60d" && ct.renewalStatus !== "renewed" && ct.renewalStatus !== "negotiating")),
    ];
    return scores.filter(Boolean).length > 0;
  }).length;

  return (
    <section>
      <div className="flex items-center gap-3 mb-2">
        <div className="h-8 w-1 rounded-full bg-zinc-900 shrink-0" aria-hidden="true" />
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Executive Summary</h2>
          <p className="text-xs text-muted-foreground">ภาพรวมทุกมิติ — Director View</p>
        </div>
      </div>

      {/* Top-level numbers */}
      <div className="mb-5 grid gap-3 sm:grid-cols-4">
        <MetricCard label="โครงการทั้งหมด" value={totalProjects} sub="ใน portfolio" tone="neutral" icon={Building2} />
        <MetricCard label="โครงการมีปัญหา" value={totalProblemProjects} sub={`${Math.round((totalProblemProjects/totalProjects)*100)}% ของทั้งหมด`} tone="red" icon={AlertTriangle} />
        <MetricCard label="โครงการผ่านหมด" value={totalProjects - totalProblemProjects} sub="ไม่มีจุดแดงเลย" tone="green" icon={CheckCircle2} />
        <MetricCard label="จุดแดงที่พบ" value={feeProblem + cfProblem + mpProblem + ctProblem + cpProblem + csatProblem} sub="รวมทุกมิติ" tone="red" icon={Shield} />
      </div>

      {/* Problem breakdown bars */}
      <Card>
        <CardContent className="pt-4 pb-3">
          <p className="text-xs font-medium text-muted-foreground mb-3">สัดส่วนปัญหาตามมิติ (% ของโครงการ)</p>
          <div className="space-y-2">
            <StatRow
              label="ค่าบริหาร" total={totalProjects} problem={feeProblem}
              problemPct={Math.round((feeProblem / totalProjects) * 100)} tone={feeProblem > 3 ? "red" : feeProblem > 1 ? "amber" : "green"}
              icon={DollarSign}
            />
            <StatRow
              label="ค่าส่วนกลาง" total={commonFeeData.length} problem={cfProblem}
              problemPct={Math.round((cfProblem / Math.max(commonFeeData.length, 1)) * 100)} tone={cfProblem > 3 ? "red" : cfProblem > 1 ? "amber" : "green"}
              icon={Building2}
            />
            <StatRow
              label="Manpower" total={manpowerData.length} problem={mpProblem}
              problemPct={Math.round((mpProblem / Math.max(manpowerData.length, 1)) * 100)} tone={mpProblem > 3 ? "red" : mpProblem > 1 ? "amber" : "green"}
              icon={Users}
            />
            <StatRow
              label="สัญญา" total={contractData.length} problem={ctProblem}
              problemPct={Math.round((ctProblem / Math.max(contractData.length, 1)) * 100)} tone={ctProblem > 3 ? "red" : ctProblem > 1 ? "amber" : "green"}
              icon={FileText}
            />
            <StatRow
              label="Complaint" total={totalProjects} problem={cpProblem}
              problemPct={Math.round((cpProblem / totalProjects) * 100)} tone={cpProblem > 3 ? "red" : cpProblem > 1 ? "amber" : "green"}
              icon={MessageSquareWarning}
            />
            <StatRow
              label="CSAT" total={csatData.length} problem={csatProblem}
              problemPct={Math.round((csatProblem / Math.max(csatData.length, 1)) * 100)} tone={csatProblem > 4 ? "red" : csatProblem > 2 ? "amber" : "green"}
              icon={ThumbsUp}
            />
          </div>
        </CardContent>
      </Card>
    </section>
  );
}