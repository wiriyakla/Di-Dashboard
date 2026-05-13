"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { cn } from "@/lib/utils";
import { Building2 } from "lucide-react";
import type { CommonFeeDebt } from "@/types";

interface Props {
  data: CommonFeeDebt[];
}

const agingConfig: Record<string, { color: string; bg: string; border: string }> = {
  "1-3m":  { color: "text-amber-700", bg: "bg-amber-50", border: "border-amber-200" },
  "3-6m":  { color: "text-orange-700", bg: "bg-orange-50", border: "border-orange-200" },
  "6-12m": { color: "text-red-700", bg: "bg-red-50", border: "border-red-200" },
  ">12m":  { color: "text-red-800", bg: "bg-red-100", border: "border-red-300" },
};

const agingLabel: Record<string, string> = {
  "1-3m": "1–3 เดือน",
  "3-6m": "3–6 เดือน",
  "6-12m": "6–12 เดือน",
  ">12m": ">12 เดือน",
};

function formatTHB(n: number): string {
  if (Math.abs(n) >= 1_000_000) return (n / 1_000_000).toFixed(2) + "M";
  if (Math.abs(n) >= 1_000) return (n / 1_000).toFixed(0) + "K";
  return n.toLocaleString();
}

function StatCard({ label, value, unit, tone }: {
  label: string; value: string | number; unit?: string;
  tone: "red" | "green" | "neutral";
}) {
  const toneMap = {
    red: { textColor: "text-red-600" },
    green: { textColor: "text-green-600" },
    neutral: { textColor: "text-foreground" },
  };
  const t = toneMap[tone];
  return (
    <Card className="group hover:shadow-md transition-shadow duration-200 cursor-default">
      <CardContent className="pt-4 pb-3">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className={cn("text-2xl font-bold mt-1", t.textColor)}>
          {value}
          {unit && <span className="text-sm font-normal text-muted-foreground ml-1">{unit}</span>}
        </p>
      </CardContent>
    </Card>
  );
}

const BAR_COLORS = ["#ef4444", "#f97316", "#eab308", "#22c55e", "#3b82f6"];

export function CommonFeeSection({ data }: Props) {
  const totalDebt = data.reduce((s, d) => s + d.totalDebt, 0);
  const totalUnits = data.reduce((s, d) => s + d.totalUnits, 0);
  const totalUnitsInDebt = data.reduce((s, d) => s + d.unitsInDebt, 0);
  const avgCollectionRate = data.reduce((s, d) => s + d.collectionRate, 0) / data.length;

  const chartData = data
    .map((d) => ({
      name: d.siteName.length > 12 ? d.siteName.slice(0, 12) + "…" : d.siteName,
      unitsInDebt: d.unitsInDebt,
      totalDebtM: d.totalDebt / 1e6,
    }))
    .sort((a, b) => b.totalDebtM - a.totalDebtM);

  return (
    <section>
      <div className="flex items-center gap-3 mb-2">
        <div className="h-8 w-1 rounded-full bg-orange-500 shrink-0" aria-hidden="true" />
        <div>
          <h2 className="text-lg font-semibold tracking-tight">หนี้ค่าส่วนกลาง</h2>
          <p className="text-xs text-muted-foreground">ภาพรวมหนี้ค่าส่วนกลางคงค้าง รายโครงการ และจำนวนห้องที่ค้าง</p>
        </div>
      </div>

      <div className="mb-5 grid gap-3 sm:grid-cols-4">
        <StatCard label="ยอดหนี้รวม" value={`฿${formatTHB(totalDebt)}`} tone="red" />
        <StatCard label="ห้องที่ค้างชำระ" value={`${totalUnitsInDebt} / ${totalUnits}`} tone="neutral" />
        <StatCard label="เฉลี่ยต่อห้องที่ค้าง" value={`฿${formatTHB(Math.round(totalDebt / Math.max(totalUnitsInDebt, 1)))}`} tone="neutral" />
        <StatCard label="อัตราจัดเก็บเฉลี่ย" value={`${avgCollectionRate.toFixed(1)}%`} tone={avgCollectionRate >= 80 ? "green" : "red"} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-sm font-medium">จำนวนห้องค้าง รายโครงการ</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={chartData} layout="vertical" margin={{ left: 10, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Bar dataKey="unitsInDebt" name="ห้องค้าง" radius={[0, 4, 4, 0]} barSize={18}>
                  {chartData.map((_, i) => (
                    <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-sm font-medium">รายละเอียดรายโครงการ</CardTitle></CardHeader>
          <CardContent className="max-h-[300px] overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>โครงการ</TableHead>
                  <TableHead className="text-right">ห้องค้าง</TableHead>
                  <TableHead className="text-right">หนี้รวม</TableHead>
                  <TableHead className="text-right">เก็บได้</TableHead>
                  <TableHead>อายุหนี้</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data
                  .sort((a, b) => b.totalDebt - a.totalDebt)
                  .map((row) => {
                    const cfg = agingConfig[row.agingBucket];
                    return (
                      <TableRow key={row.siteId} className="group cursor-default hover:bg-muted/50">
                        <TableCell className="font-medium text-sm">{row.siteName}</TableCell>
                        <TableCell className="text-right text-sm">{row.unitsInDebt}/{row.totalUnits}</TableCell>
                        <TableCell className="text-right font-mono text-sm text-red-600">฿{row.totalDebt.toLocaleString()}</TableCell>
                        <TableCell className="text-right text-sm">{row.collectionRate}%</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={cn("text-xs", cfg.color, cfg.bg, cfg.border)}>
                            {agingLabel[row.agingBucket]}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}