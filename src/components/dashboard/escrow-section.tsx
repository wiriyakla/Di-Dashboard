"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { Landmark, Users, Clock, TrendingUp } from "lucide-react";
import type { EscrowData, EscrowBuAging } from "@/types";

interface Props {
  data: EscrowData;
}

const AGING_KEYS: (keyof EscrowBuAging)[] = ["days0to45", "days46to60", "days61to90", "days91to120", "days121to365"];
const AGING_COLORS = ["#22c55e", "#eab308", "#f97316", "#ef4444", "#7f1d1d"];
const AGING_LABELS = ["0-45", "46-60", "61-90", "91-120", "121-365"] as const;

function formatTHB(n: number): string {
  if (Math.abs(n) >= 1_000_000) return (n / 1_000_000).toFixed(2) + "M";
  if (Math.abs(n) >= 1_000) return (n / 1_000).toFixed(0) + "K";
  return n.toLocaleString();
}

export function EscrowSection({ data }: Props) {
  const totalAll = data.buAging.reduce((s, bu) => s + bu.total, 0);
  const total61Plus = data.buAging.reduce((s, bu) => s + bu.days61to90 + bu.days91to120 + bu.days121to365, 0);
  const criticalPct = totalAll > 0 ? Math.round((total61Plus / totalAll) * 100) : 0;

  const buChartData = data.buAging
    .filter((bu) => bu.total > 0)
    .sort((a, b) => {
      const aCrit = (a.days61to90 + a.days91to120 + a.days121to365) / Math.max(a.total, 1);
      const bCrit = (b.days61to90 + b.days91to120 + b.days121to365) / Math.max(b.total, 1);
      return bCrit - aCrit;
    })
    .map((bu) => {
      const t = bu.total || 1;
      const pcts = AGING_KEYS.map((k) => Math.round((Number(bu[k]) / t) * 1000) / 10);
      const amounts = AGING_KEYS.map((k) => Number(bu[k]));
      return { name: bu.buName, total: bu.total, pcts, amounts };
    });

  return (
    <section>
      <div className="flex items-center gap-3 mb-2">
        <div className="h-8 w-1 rounded-full bg-emerald-500 shrink-0" aria-hidden="true" />
        <div>
          <h2 className="text-lg font-semibold tracking-tight">เงินทดลองจ่ายคงค้าง</h2>
          <p className="text-xs text-muted-foreground">เงินทดลองจ่ายที่ยังไม่ได้คืน แยกตาม BU และอายุหนี้</p>
        </div>
      </div>

      <div className="mb-5 grid gap-3 sm:grid-cols-4">
        <Card className="group hover:shadow-md transition-shadow duration-200 cursor-default">
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <Landmark className="h-3 w-3" /> ยอดทดลองจ่ายคงค้างทั้งหมด
            </p>
            <p className="text-2xl font-bold">฿{formatTHB(data.totalEscrow)}</p>
          </CardContent>
        </Card>
        <Card className="group hover:shadow-md transition-shadow duration-200 cursor-default">
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <Users className="h-3 w-3" /> จำนวนผู้ขอเบิก
            </p>
            <p className="text-2xl font-bold">{data.requesters.length} <span className="text-sm font-normal text-muted-foreground">คน</span></p>
          </CardContent>
        </Card>
        <Card className={cn("group hover:shadow-md transition-shadow duration-200 cursor-default", criticalPct > 30 && "ring-1 ring-red-200")}>
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="h-3 w-3 text-red-500" /> ค้างเกิน 60 วัน
            </p>
            <p className={cn("text-2xl font-bold", criticalPct > 30 ? "text-red-600" : "text-amber-600")}>
              ฿{formatTHB(total61Plus)}
              <span className="text-sm font-normal text-muted-foreground ml-1">({criticalPct}%)</span>
            </p>
          </CardContent>
        </Card>
        <Card className="group hover:shadow-md transition-shadow duration-200 cursor-default">
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <TrendingUp className="h-3 w-3" /> BU ที่ค้างนาน
            </p>
            <p className="text-2xl font-bold text-red-600">
              {data.buAging.filter((bu) => (bu.days61to90 + bu.days91to120 + bu.days121to365) > 0).length}
              <span className="text-sm font-normal text-muted-foreground ml-1">BU</span>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* CSS-only 100% Stacked Bar Chart */}
      <div className="mb-5">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">สัดส่วนหนี้ตามอายุ ราย BU (100% Stacked)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {buChartData.map((item) => (
                <div key={item.name} className="flex items-center gap-3">
                  <div className="w-44 shrink-0 text-xs text-muted-foreground truncate" title={item.name}>
                    {item.name}
                  </div>
                  <div className="flex-1 h-6 rounded overflow-hidden flex">
                    {item.pcts.map((pct, i) =>
                      pct > 0 ? (
                        <div
                          key={i}
                          className="h-full flex items-center justify-center text-[10px] text-white font-medium transition-all"
                          style={{ width: `${pct}%`, backgroundColor: AGING_COLORS[i] }}
                          title={`${AGING_LABELS[i]} วัน: ${pct}%`}
                        >
                          {pct >= 8 ? `${pct}%` : ""}
                        </div>
                      ) : null
                    )}
                  </div>
                  <div className="w-24 shrink-0 text-right text-xs font-mono text-muted-foreground">
                    ฿{formatTHB(item.total)}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-center gap-4 mt-3 flex-wrap">
              {AGING_LABELS.map((label, i) => (
                <div key={label} className="flex items-center gap-1.5 text-xs">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: AGING_COLORS[i] }} />
                  {label} วัน
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* BU Detail Table */}
      <Card className="mb-5">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">รายละเอียดราย BU</CardTitle>
        </CardHeader>
        <CardContent className="overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Business Unit</TableHead>
                {AGING_LABELS.map((label) => (
                  <TableHead key={label} className="text-right">{label} วัน</TableHead>
                ))}
                <TableHead className="text-right font-semibold">รวม</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.buAging
                .filter((bu) => bu.total > 0)
                .sort((a, b) => b.total - a.total)
                .map((bu) => (
                  <TableRow key={bu.buName} className="group cursor-default hover:bg-muted/50">
                    <TableCell className="font-medium text-sm">{bu.buName}</TableCell>
                    {AGING_KEYS.map((key, i) => (
                      <TableCell key={key} className="text-right text-sm">
                        <span className={cn(Number(bu[key]) > 0 ? "font-mono" : "text-muted-foreground", i >= 2 && Number(bu[key]) > 0 ? "text-red-600 font-semibold" : "")}>
                          {Number(bu[key]) > 0 ? Number(bu[key]).toLocaleString() : "-"}
                        </span>
                      </TableCell>
                    ))}
                    <TableCell className="text-right font-mono font-semibold text-sm">{bu.total.toLocaleString()}</TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Requester list */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">ผู้ขอเบิกทั้งหมด ({data.requesters.length} ราย)</CardTitle>
        </CardHeader>
        <CardContent className="max-h-[360px] overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ชื่อผู้ขอเบิก</TableHead>
                <TableHead>Business Unit</TableHead>
                <TableHead className="text-right">ยอดคงค้าง</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.requesters
                .sort((a, b) => b.amount - a.amount)
                .map((r, i) => (
                  <TableRow key={i} className="group cursor-default hover:bg-muted/50">
                    <TableCell className="font-medium text-sm">{r.name}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{r.buGroup}</TableCell>
                    <TableCell className="text-right font-mono text-sm">{r.amount.toLocaleString()}</TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </section>
  );
}