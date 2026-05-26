import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  ClipboardList,
  Clock3,
  FileText,
  Gauge,
  Landmark,
  MessageSquareWarning,
  ShieldAlert,
  Target,
  ThumbsDown,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { computeComplaintSummary } from "@/data/complaints";
import { computeProjectScores } from "@/data/score-engine";
import type {
  CommonFeeDebt,
  ComplaintRecord,
  CsatSiteData,
  ManagementContract,
  ManagementFeeDebt,
  ManpowerRecord,
  ScoreStatus,
  SitePortfolio,
} from "@/types";

interface Props {
  feeData: ManagementFeeDebt[];
  commonFeeData: CommonFeeDebt[];
  manpowerData: ManpowerRecord[];
  contractData: ManagementContract[];
  complaintData: ComplaintRecord[];
  csatData: CsatSiteData[];
  portfolioData: SitePortfolio;
}

const dimensionLabels = {
  feeScore: "ค่าบริหาร",
  commonFeeScore: "ค่าส่วนกลาง",
  manpowerScore: "Manpower",
  contractScore: "สัญญา",
  complaintScore: "Complaint",
  csatScore: "CSAT",
} as const;

const statusStyle: Record<ScoreStatus, string> = {
  red: "bg-red-50 text-red-700 ring-red-200",
  amber: "bg-amber-50 text-amber-700 ring-amber-200",
  green: "bg-emerald-50 text-emerald-700 ring-emerald-200",
};

function formatTHB(n: number): string {
  if (Math.abs(n) >= 1_000_000) return `฿${(n / 1_000_000).toFixed(1)}M`;
  if (Math.abs(n) >= 1_000) return `฿${(n / 1_000).toFixed(0)}K`;
  return `฿${n.toLocaleString()}`;
}

function scoreWeight(status: ScoreStatus): number {
  if (status === "red") return 3;
  if (status === "amber") return 1;
  return 0;
}

function MetricTile({
  label,
  value,
  sub,
  tone = "neutral",
  icon: Icon,
}: {
  label: string;
  value: string | number;
  sub: string;
  tone?: "red" | "amber" | "green" | "neutral";
  icon: React.ComponentType<{ className?: string }>;
}) {
  const toneClass = {
    red: "border-red-200 bg-red-50/70 text-red-700",
    amber: "border-amber-200 bg-amber-50/70 text-amber-700",
    green: "border-emerald-200 bg-emerald-50/70 text-emerald-700",
    neutral: "border-zinc-200 bg-white text-zinc-950",
  }[tone];

  return (
    <div className={cn("rounded-lg border p-4 shadow-[0_16px_35px_-28px_rgba(24,24,27,0.45)]", toneClass)}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium text-zinc-500">{label}</p>
        <Icon className="h-4 w-4 text-zinc-400" />
      </div>
      <p className="mt-2 font-mono text-3xl font-semibold tracking-tight">{value}</p>
      <p className="mt-1 text-xs leading-snug text-zinc-500">{sub}</p>
    </div>
  );
}

function RiskBar({ label, red, amber, green }: { label: string; red: number; amber: number; green: number }) {
  const total = Math.max(red + amber + green, 1);
  const redPct = (red / total) * 100;
  const amberPct = (amber / total) * 100;
  const greenPct = (green / total) * 100;

  return (
    <div className="grid grid-cols-[92px_1fr_92px] items-center gap-3">
      <p className="text-xs font-medium text-zinc-600">{label}</p>
      <div className="flex h-2.5 overflow-hidden rounded-full bg-zinc-100">
        <div className="bg-red-500" style={{ width: `${redPct}%` }} />
        <div className="bg-amber-500" style={{ width: `${amberPct}%` }} />
        <div className="bg-emerald-500" style={{ width: `${greenPct}%` }} />
      </div>
      <p className="text-right font-mono text-xs text-zinc-500">
        <span className="text-red-600">{red}</span>
        <span className="px-1 text-zinc-300">/</span>
        <span className="text-amber-600">{amber}</span>
        <span className="px-1 text-zinc-300">/</span>
        <span className="text-emerald-600">{green}</span>
      </p>
    </div>
  );
}

export function ExecutiveMonitor({
  feeData,
  commonFeeData,
  manpowerData,
  contractData,
  complaintData,
  csatData,
  portfolioData,
}: Props) {
  const complaintSummary = computeComplaintSummary(complaintData);
  const scores = computeProjectScores(
    feeData,
    commonFeeData,
    manpowerData,
    contractData,
    complaintSummary,
    csatData
  );

  const monitoredProjects = scores.length;
  const criticalProjects = scores.filter((s) => s.redCount > 0).length;
  const watchProjects = scores.filter((s) => s.redCount === 0 && s.amberCount > 0).length;
  const healthyProjects = scores.filter((s) => s.redCount === 0 && s.amberCount === 0).length;
  const totalManagementDebt = feeData.reduce((sum, d) => sum + d.totalDebt, 0);
  const totalCommonDebt = commonFeeData.reduce((sum, d) => sum + d.totalDebt, 0);
  const contractsNeedAction = contractData.filter(
    (d) =>
      d.status === "expired" ||
      (d.status === "expiring-60d" && d.renewalStatus !== "renewed" && d.renewalStatus !== "negotiating")
  ).length;
  const csatRed = csatData.filter((d) => d.overallScore < 80).length;
  const complaintRepeat = complaintSummary.filter((d) => d.hasRepeatIn6Months).length;
  const manpowerRed = manpowerData.filter((d) => {
    const net = d.positions.reduce((sum, position) => sum + position.actual - position.required, 0);
    return Math.abs(net) > 1;
  }).length;

  const riskRows = Object.entries(dimensionLabels).map(([key, label]) => {
    const statuses = scores.map((score) => score[key as keyof typeof dimensionLabels]?.status);
    return {
      label,
      red: statuses.filter((status) => status === "red").length,
      amber: statuses.filter((status) => status === "amber").length,
      green: statuses.filter((status) => status === "green").length,
    };
  });

  const topRisks = scores
    .map((score) => {
      const dimensions = Object.entries(dimensionLabels)
        .map(([key, label]) => {
          const item = score[key as keyof typeof dimensionLabels];
          return { label, status: item.status, detail: item.detail };
        })
        .filter((item) => item.status !== "green");

      return {
        ...score,
        riskWeight: dimensions.reduce((sum, item) => sum + scoreWeight(item.status), 0),
        dimensions,
      };
    })
    .filter((score) => score.riskWeight > 0)
    .sort((a, b) => b.riskWeight - a.riskWeight || b.redCount - a.redCount)
    .slice(0, 5);

  const decisionItems = [
    {
      label: "เก็บหนี้และ follow-up",
      value: formatTHB(totalManagementDebt + totalCommonDebt),
      detail: "ยอดค้างรวมที่ควรมี owner และ due date ชัดเจน",
      icon: Landmark,
      tone: "red" as const,
    },
    {
      label: "เร่งสัญญา critical",
      value: contractsNeedAction,
      detail: "สัญญาหมดหรือใกล้หมดที่ยังไม่เรียบร้อย",
      icon: FileText,
      tone: contractsNeedAction > 0 ? ("red" as const) : ("green" as const),
    },
    {
      label: "กู้ความพึงพอใจ",
      value: csatRed,
      detail: "โครงการ CSAT ต่ำกว่า 80 ต้องมี recovery plan",
      icon: ThumbsDown,
      tone: csatRed > 0 ? ("amber" as const) : ("green" as const),
    },
    {
      label: "แก้ repeat issue",
      value: complaintRepeat,
      detail: "โครงการที่มี complaint ซ้ำใน 6 เดือน",
      icon: MessageSquareWarning,
      tone: complaintRepeat > 0 ? ("amber" as const) : ("green" as const),
    },
  ];

  return (
    <section className="space-y-5">
      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-zinc-950 text-white shadow-[0_24px_70px_-46px_rgba(24,24,27,0.75)]">
        <div className="grid gap-0 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="border-white/15 bg-white/10 text-white hover:bg-white/10">Director Monitor</Badge>
              <Badge variant="outline" className="border-emerald-400/30 bg-emerald-400/10 text-emerald-100">
                ข้อมูล ณ 18 May 2026
              </Badge>
            </div>
            <div className="mt-8 max-w-3xl">
              <p className="text-sm font-medium text-zinc-400">Operations portfolio health</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                มี {criticalProjects} โครงการเสี่ยงสูงจาก {monitoredProjects} โครงการที่ monitor
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-300">
                โฟกัสผู้บริหารควรอยู่ที่โครงการสีแดง, สัญญาที่ต้องเร่ง, ยอดค้างที่กระทบ cash flow และคะแนน CSAT ต่ำกว่าเกณฑ์
              </p>
            </div>
          </div>

          <div className="border-t border-white/10 bg-white/[0.04] p-5 sm:p-7 lg:border-l lg:border-t-0">
            <div className="grid grid-cols-3 gap-3 text-center">
              <div>
                <p className="font-mono text-3xl font-semibold text-red-300">{criticalProjects}</p>
                <p className="mt-1 text-xs text-zinc-400">Critical</p>
              </div>
              <div>
                <p className="font-mono text-3xl font-semibold text-amber-200">{watchProjects}</p>
                <p className="mt-1 text-xs text-zinc-400">Watch</p>
              </div>
              <div>
                <p className="font-mono text-3xl font-semibold text-emerald-200">{healthyProjects}</p>
                <p className="mt-1 text-xs text-zinc-400">Healthy</p>
              </div>
            </div>
            <div className="mt-6 rounded-lg border border-white/10 bg-white/[0.04] p-4">
              <div className="flex items-center gap-2 text-sm font-medium text-zinc-200">
                <Target className="h-4 w-4 text-emerald-200" />
                KPI portfolio
              </div>
              <div className="mt-3 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs text-zinc-400">Managed / Target</p>
                  <p className="mt-1 font-mono text-2xl font-semibold">
                    {portfolioData.kpiActual}/{portfolioData.kpiTarget}
                  </p>
                </div>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-emerald-300"
                    style={{ width: `${Math.min((portfolioData.kpiActual / portfolioData.kpiTarget) * 100, 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <MetricTile
          label="โครงการเสี่ยงสูง"
          value={criticalProjects}
          sub={`${Math.round((criticalProjects / Math.max(monitoredProjects, 1)) * 100)}% ของ monitored scope`}
          tone="red"
          icon={ShieldAlert}
        />
        <MetricTile
          label="หนี้ค้างรวม"
          value={formatTHB(totalManagementDebt + totalCommonDebt)}
          sub={`ค่าบริหาร ${formatTHB(totalManagementDebt)} + ส่วนกลาง ${formatTHB(totalCommonDebt)}`}
          tone="red"
          icon={Landmark}
        />
        <MetricTile
          label="สัญญาต้อง action"
          value={contractsNeedAction}
          sub="หมดแล้วหรือใกล้หมดและยังไม่จบกระบวนการ"
          tone={contractsNeedAction > 0 ? "amber" : "green"}
          icon={Clock3}
        />
        <MetricTile
          label="Service risk"
          value={csatRed + complaintRepeat + manpowerRed}
          sub={`CSAT แดง ${csatRed}, complaint ซ้ำ ${complaintRepeat}, manpower แดง ${manpowerRed}`}
          tone="amber"
          icon={Gauge}
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="rounded-xl border-zinc-200 bg-white shadow-[0_20px_55px_-42px_rgba(24,24,27,0.55)]">
          <CardContent className="p-0">
            <div className="flex items-center justify-between border-b px-5 py-4">
              <div>
                <h3 className="text-sm font-semibold">Top 5 โครงการที่ควรคุยก่อน</h3>
                <p className="mt-1 text-xs text-zinc-500">เรียงจากจำนวนและน้ำหนักของจุดแดง/เหลือง</p>
              </div>
              <AlertTriangle className="h-4 w-4 text-red-500" />
            </div>
            <div className="divide-y">
              {topRisks.map((risk, index) => (
                <div key={risk.siteName} className="grid gap-3 px-5 py-4 md:grid-cols-[36px_1fr_180px] md:items-start">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 font-mono text-xs text-zinc-600">
                    {index + 1}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-zinc-950">{risk.siteName}</p>
                      <Badge variant="outline" className="border-red-200 bg-red-50 text-red-700">
                        {risk.redCount} แดง
                      </Badge>
                      {risk.amberCount > 0 && (
                        <Badge variant="outline" className="border-amber-200 bg-amber-50 text-amber-700">
                          {risk.amberCount} เหลือง
                        </Badge>
                      )}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {risk.dimensions.slice(0, 3).map((item) => (
                        <span
                          key={`${risk.siteName}-${item.label}`}
                          className={cn("rounded-full px-2 py-1 text-xs ring-1", statusStyle[item.status])}
                          title={item.detail}
                        >
                          {item.label}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-lg bg-zinc-50 p-3 text-xs text-zinc-600">
                    <p className="font-medium text-zinc-900">Next action</p>
                    <p className="mt-1 leading-5">ตั้ง owner และ due date สำหรับประเด็นสีแดง</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-5">
          <Card className="rounded-xl border-zinc-200 bg-white shadow-[0_20px_55px_-42px_rgba(24,24,27,0.55)]">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold">Risk mix ตามมิติ</h3>
                  <p className="mt-1 text-xs text-zinc-500">แดง / เหลือง / เขียว</p>
                </div>
                <ClipboardList className="h-4 w-4 text-zinc-400" />
              </div>
              <div className="mt-5 space-y-3">
                {riskRows.map((row) => (
                  <RiskBar key={row.label} {...row} />
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-xl border-zinc-200 bg-white shadow-[0_20px_55px_-42px_rgba(24,24,27,0.55)]">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold">Decision board</h3>
                  <p className="mt-1 text-xs text-zinc-500">ประเด็นที่ควรมีคนรับผิดชอบหลังประชุม</p>
                </div>
                <ArrowUpRight className="h-4 w-4 text-zinc-400" />
              </div>
              <div className="mt-4 space-y-3">
                {decisionItems.map((item) => (
                  <div key={item.label} className="grid grid-cols-[32px_1fr_auto] items-center gap-3 rounded-lg border border-zinc-100 bg-zinc-50/70 p-3">
                    <div className={cn("flex h-8 w-8 items-center justify-center rounded-md", item.tone === "red" ? "bg-red-100 text-red-700" : item.tone === "amber" ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700")}>
                      <item.icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-zinc-900">{item.label}</p>
                      <p className="truncate text-xs text-zinc-500">{item.detail}</p>
                    </div>
                    <p className="font-mono text-sm font-semibold text-zinc-950">{item.value}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="grid gap-3 rounded-xl border border-zinc-200 bg-white p-4 text-xs text-zinc-500 md:grid-cols-6">
        <div className="flex items-center gap-2 md:col-span-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          <span>Data coverage เพื่ออ่านตัวเลขให้ถูก scope</span>
        </div>
        <span>ค่าบริหาร {feeData.length}</span>
        <span>ค่าส่วนกลาง {commonFeeData.length}</span>
        <span>Manpower {manpowerData.length}</span>
        <span>CSAT {csatData.length}</span>
      </div>
    </section>
  );
}
