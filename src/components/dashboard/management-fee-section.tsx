"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { DollarSign, AlertTriangle, Clock, ArrowUpRight } from "lucide-react";
import type { ManagementFeeDebt } from "@/types";

interface Props { data: ManagementFeeDebt[]; }

const agingConfig: Record<string, { color: string; bg: string; border: string }> = {
  "1-3m":  { color: "text-green-700", bg: "bg-green-50", border: "border-green-200" },
  "3-6m":  { color: "text-amber-700", bg: "bg-amber-50", border: "border-amber-200" },
  "6-12m": { color: "text-orange-700", bg: "bg-orange-50", border: "border-orange-200" },
  ">12m":  { color: "text-red-800", bg: "bg-red-100", border: "border-red-300" },
};

const agingLabel: Record<string, string> = {
  "1-3m": "1-3 เดือน",
  "3-6m": "3-6 เดือน",
  "6-12m": "6-12 เดือน",
  ">12m": ">12 เดือน",
};

function formatTHB(n: number): string {
  if (Math.abs(n) >= 1_000_000) return (n / 1_000_000).toFixed(2) + "M";
  if (Math.abs(n) >= 1_000) return (n / 1_000).toFixed(0) + "K";
  return n.toLocaleString();
}

export function ManagementFeeSection({ data }: Props) {
  const totalDebt = data.reduce((s, d) => s + d.totalDebt, 0);
  const redCount = data.filter((d) => d.monthsOverdue >= 3).length;   // >= 90 days
  const amberCount = data.filter((d) => d.monthsOverdue >= 2 && d.monthsOverdue < 3).length; // 60-89 days
  const greenCount = data.filter((d) => d.monthsOverdue < 2).length; // < 60 days
  const t = data.length;
  const rpct = Math.round((redCount / t) * 100);
  const apct = Math.round((amberCount / t) * 100);
  const gpct = Math.round((greenCount / t) * 100);

  return (
    <section>
      <div className="flex items-center gap-3 mb-2">
        <div className="h-8 w-1 rounded-full bg-red-500 shrink-0" aria-hidden="true" />
        <div>
          <h2 className="text-lg font-semibold tracking-tight">เงินค่าบริหารคงค้าง</h2>
          <p className="text-xs text-muted-foreground">หนี้ค่าบริหารที่ค้างชำระของแต่ละโครงการ — เกิน 90 วันแดง, 60-89 เหลือง, ต่ำกว่า 60 เขียว</p>
        </div>
      </div>

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <Card className="group hover:shadow-md transition-shadow duration-200 cursor-default">
          <CardContent className="pt-4 pb-3">
            <div className="flex items-start justify-between">
              <p className="text-xs text-muted-foreground">ยอดค้างรวม</p>
              <DollarSign className="h-4 w-4 text-red-500" />
            </div>
            <p className="text-2xl font-bold text-red-600 mt-1">฿{formatTHB(totalDebt)}</p>
          </CardContent>
        </Card>
        <Card className="group hover:shadow-md transition-shadow duration-200 cursor-default">
          <CardContent className="pt-4 pb-3">
            <div className="flex items-start justify-between">
              <p className="text-xs text-muted-foreground">ค้างเกิน 90 วัน (แดง)</p>
              <AlertTriangle className="h-4 w-4 text-red-500" />
            </div>
            <p className="text-2xl font-bold text-red-600 mt-1">{redCount} <span className="text-sm font-normal text-muted-foreground">โครงการ</span></p>
          </CardContent>
        </Card>
        <Card className="group hover:shadow-md transition-shadow duration-200 cursor-default">
          <CardContent className="pt-4 pb-3">
            <div className="flex items-start justify-between">
              <p className="text-xs text-muted-foreground">ค้างนานสุด</p>
              <Clock className="h-4 w-4 text-amber-500" />
            </div>
            <p className="text-2xl font-bold text-amber-600 mt-1">{Math.max(...data.map((d) => d.monthsOverdue))} <span className="text-sm font-normal text-muted-foreground">เดือน</span></p>
          </CardContent>
        </Card>
      </div>

      {/* Stacked Bar */}
      <div className="mb-5">
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-sm font-medium">จำนวนโครงการตามระดับหนี้ (แดง/เหลือง/เขียว)</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <div className="w-24 shrink-0 text-xs font-medium">ค่าบริหาร</div>
              <div className="flex-1 h-8 rounded overflow-hidden flex">
                {rpct > 0 && <div className="h-full flex items-center justify-center text-xs text-white font-medium" style={{ width: rpct + "%", backgroundColor: "#ef4444" }}>{rpct >= 12 ? redCount : ""}</div>}
                {apct > 0 && <div className="h-full flex items-center justify-center text-xs text-white font-medium" style={{ width: apct + "%", backgroundColor: "#f59e0b" }}>{apct >= 12 ? amberCount : ""}</div>}
                {gpct > 0 && <div className="h-full flex items-center justify-center text-xs text-white font-medium" style={{ width: gpct + "%", backgroundColor: "#22c55e" }}>{gpct >= 12 ? greenCount : ""}</div>}
              </div>
              <div className="flex gap-3 text-xs font-mono w-36 shrink-0 justify-end">
                <span className="text-red-600">{redCount} แดง</span>
                <span className="text-amber-600">{amberCount} เหลือง</span>
                <span className="text-green-600">{greenCount} เขียว</span>
              </div>
            </div>
            <div className="flex justify-center gap-4 mt-3">
              <div className="flex items-center gap-1.5 text-xs"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "#ef4444" }} />{">"}=90 วัน</div>
              <div className="flex items-center gap-1.5 text-xs"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "#f59e0b" }} />60-89 วัน</div>
              <div className="flex items-center gap-1.5 text-xs"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "#22c55e" }} />{"<"}60 วัน</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-sm font-medium">รายละเอียดรายโครงการ</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[180px]">โครงการ</TableHead>
                <TableHead className="text-right">ยอดค้าง</TableHead>
                <TableHead className="text-right">ค่าบริหาร/เดือน</TableHead>
                <TableHead className="text-right">ค้าง (เดือน)</TableHead>
                <TableHead>อายุหนี้</TableHead>
                <TableHead>ชำระล่าสุด</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.sort((a, b) => b.totalDebt - a.totalDebt).map((row) => {
                const cfg = agingConfig[row.agingBucket];
                return (
                  <TableRow key={row.siteId} className={cn("group cursor-default hover:bg-muted/50", row.monthsOverdue >= 3 && "bg-red-50/20")}>
                    <TableCell className="font-medium text-sm">{row.siteName}</TableCell>
                    <TableCell className={cn("text-right font-mono font-semibold", row.monthsOverdue >= 3 ? "text-red-600" : "text-foreground")}>฿{row.totalDebt.toLocaleString()}</TableCell>
                    <TableCell className="text-right font-mono text-muted-foreground">฿{row.monthlyFee.toLocaleString()}</TableCell>
                    <TableCell className="text-right font-mono">{row.monthsOverdue}</TableCell>
                    <TableCell><Badge variant="outline" className={cn("text-xs", cfg.color, cfg.bg, cfg.border)}>{agingLabel[row.agingBucket]}</Badge></TableCell>
                    <TableCell className="text-muted-foreground text-sm">{row.lastPaymentDate}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </section>
  );
}