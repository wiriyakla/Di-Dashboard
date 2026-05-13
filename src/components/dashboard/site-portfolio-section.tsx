"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { cn } from "@/lib/utils";
import { Building2, TrendingDown, TrendingUp, Gauge, ArrowRightLeft } from "lucide-react";
import type { SitePortfolio } from "@/types";

interface Props {
  data: SitePortfolio;
}

function formatTHB(n: number): string {
  return (n / 1_000_000).toFixed(0) + "M";
}

const STATUS_COLORS: Record<string, string> = {
  active: "#22c55e",
  "transition-in": "#3b82f6",
  "transition-out": "#ef4444",
  pending: "#a1a1aa",
};

const STATUS_LABELS: Record<string, string> = {
  active: "บริหาร",
  "transition-in": "กำลังเข้า",
  "transition-out": "กำลังถอน",
  pending: "รอดำเนินการ",
};

export function SitePortfolioSection({ data }: Props) {
  const kpiGap = data.kpiActual - data.kpiTarget;
  const kpiPct = data.kpiTarget > 0 ? Math.round((data.kpiActual / data.kpiTarget) * 100) : 0;

  const pieData = data.statusBreakdown.map((s) => ({
    name: STATUS_LABELS[s.status],
    value: s.count,
    color: STATUS_COLORS[s.status],
  }));

  return (
    <section>
      <div className="flex items-center gap-3 mb-2">
        <div className="h-8 w-1 rounded-full bg-indigo-500 shrink-0" aria-hidden="true" />
        <div>
          <h2 className="text-lg font-semibold tracking-tight">โครงการ เข้า / ถอน / สถานะ</h2>
          <p className="text-xs text-muted-foreground">พอร์ตโครงการปัจจุบัน การเข้า-ออกปีนี้ และมูลค่าที่ถือ</p>
        </div>
      </div>

      <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="ถือบริหารทั้งหมด" value={data.totalManaged} unit="โครงการ" sub={`มูลค่า ฿${formatTHB(data.totalValue)}`} />
        <StatCard label="เข้าใหม่ปีนี้" value={data.newSitesThisYear} unit="โครงการ" sub={`มูลค่า ฿${formatTHB(data.newSitesValue)}`} tone="green" />
        <StatCard label="ถอนปีนี้" value={data.withdrawnSitesThisYear} unit="โครงการ" sub={`มูลค่า ฿${formatTHB(data.withdrawnSitesValue)}`} tone="red" />
        <KpiCard actual={data.kpiActual} target={data.kpiTarget} gap={kpiGap} pct={kpiPct} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-sm font-medium">สัดส่วนสถานะโครงการ</CardTitle></CardHeader>
          <CardContent className="flex items-center justify-center gap-6">
            <ResponsiveContainer width="55%" height={200}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value" stroke="none">
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-col gap-2">
              {pieData.map((entry) => (
                <div key={entry.name} className="flex items-center gap-2 text-sm">
                  <span className="h-2.5 w-2.5 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
                  <span className="text-muted-foreground">{entry.name}:</span>
                  <span className="font-medium tabular-nums">{entry.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-1.5">
              <ArrowRightLeft className="h-4 w-4" />
              ความเคลื่อนไหวล่าสุด
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>โครงการ</TableHead>
                  <TableHead>เข้า/ถอน</TableHead>
                  <TableHead>วันที่</TableHead>
                  <TableHead className="text-right">มูลค่า</TableHead>
                  <TableHead>เหตุผล</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.recentChanges.map((c, i) => (
                  <TableRow key={i} className="group cursor-default hover:bg-muted/50">
                    <TableCell className="font-medium text-sm">{c.siteName}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={cn("text-xs", c.type === "in" ? "border-green-300 text-green-700 bg-green-50" : "border-red-300 text-red-700 bg-red-50")}>
                        {c.type === "in" ? "เข้าใหม่" : "ถอน"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{c.date}</TableCell>
                    <TableCell className="text-right text-sm font-mono tabular-nums">฿{formatTHB(c.value)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-[140px] truncate">{c.reason}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

function StatCard({ label, value, unit, sub, tone }: {
  label: string; value: number; unit: string; sub?: string; tone?: "green" | "red";
}) {
  return (
    <Card className="group hover:shadow-md transition-shadow duration-200 cursor-default">
      <CardContent className="pt-4 pb-3">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className={cn("text-2xl font-bold mt-1", tone === "green" ? "text-green-600" : tone === "red" ? "text-red-600" : "text-foreground")}>
          {value} <span className="text-sm font-normal text-muted-foreground">{unit}</span>
        </p>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
      </CardContent>
    </Card>
  );
}

function KpiCard({ actual, target, gap, pct }: { actual: number; target: number; gap: number; pct: number }) {
  return (
    <Card className={cn("group hover:shadow-md transition-shadow duration-200 cursor-default", gap < 0 && "ring-1 ring-red-200")}>
      <CardContent className="pt-4 pb-3">
        <p className="flex items-center gap-1 text-xs text-muted-foreground"><Gauge className="h-3.5 w-3.5" /> KPI เทียบเป้า</p>
        <p className={cn("text-2xl font-bold mt-1", gap >= 0 ? "text-green-600" : "text-red-600")}>
          {actual}<span className="text-muted-foreground font-normal">/{target}</span>
        </p>
        <p className={cn("text-xs mt-0.5 font-medium", gap >= 0 ? "text-green-600" : "text-red-600")}>
          {gap >= 0 ? "เกิน" : "ขาด"} {Math.abs(gap)} โครงการ ({pct}%)
        </p>
      </CardContent>
    </Card>
  );
}