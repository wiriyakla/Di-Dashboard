"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { FileText, AlertTriangle, Clock, CheckCircle2 } from "lucide-react";
import type { ManagementContract } from "@/types";

interface Props { data: ManagementContract[]; }

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; border: string; icon: React.ReactNode }> = {
  expired: { label: "หมดสัญญา", color: "text-red-700", bg: "bg-red-50", border: "border-red-200", icon: <AlertTriangle className="h-3.5 w-3.5" /> },
  "expiring-60d": { label: "ใกล้หมด (60 วัน)", color: "text-amber-700", bg: "bg-amber-50", border: "border-amber-200", icon: <Clock className="h-3.5 w-3.5" /> },
  "active-60d-plus": { label: "อายุเกิน 60 วัน", color: "text-green-700", bg: "bg-green-50", border: "border-green-200", icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
};

const RENEWAL_LABELS: Record<string, string> = { renewed: "ต่อแล้ว", pending: "รอดำเนินการ", negotiating: "กำลังเจรจา", "not-renewing": "ไม่ต่อ" };
const RENEWAL_COLORS: Record<string, string> = {
  renewed: "border-green-200 text-green-700 bg-green-50", pending: "border-zinc-200 text-zinc-600 bg-zinc-50",
  negotiating: "border-blue-200 text-blue-700 bg-blue-50", "not-renewing": "border-red-200 text-red-700 bg-red-50",
};

export function ContractsSection({ data }: Props) {
  const redCount = data.filter((d) => d.status === "expired" || (d.status === "expiring-60d" && d.renewalStatus !== "renewed" && d.renewalStatus !== "negotiating")).length;
  const amberCount = data.filter((d) => d.status === "expiring-60d" && d.renewalStatus === "negotiating").length;
  const greenCount = data.length - redCount - amberCount;
  const t = Math.max(data.length, 1);
  const rpct = Math.round((redCount / t) * 100);
  const apct = Math.round((amberCount / t) * 100);
  const gpct = Math.round((greenCount / t) * 100);

  return (
    <section>
      <div className="flex items-center gap-3 mb-2">
        <div className="h-8 w-1 rounded-full bg-sky-500 shrink-0" aria-hidden="true" />
        <div>
          <h2 className="text-lg font-semibold tracking-tight">สัญญาค่าบริหาร</h2>
          <p className="text-xs text-muted-foreground">แสดงจำนวนวันคงเหลือ / เกินกำหนด — หมดแล้ว+ยังไม่เซ็น=แดง, กำลังเจรจา=เหลือง, ปกติ=เขียว</p>
        </div>
      </div>

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <Card className={cn("border-l-4 border-l-red-500 hover:shadow-md transition-shadow")}>
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground flex items-center gap-1"><AlertTriangle className="h-3 w-3 text-red-500" /> หมดแล้ว / ใกล้หมดยังไม่เซ็น</p>
            <p className="text-2xl font-bold text-red-600 mt-1">{redCount} <span className="text-sm font-normal text-muted-foreground">สัญญา</span></p>
          </CardContent>
        </Card>
        <Card className={cn("border-l-4 border-l-amber-500 hover:shadow-md transition-shadow")}>
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="h-3 w-3 text-amber-500" /> ใกล้หมด กำลังเจรจา</p>
            <p className="text-2xl font-bold text-amber-600 mt-1">{amberCount} <span className="text-sm font-normal text-muted-foreground">สัญญา</span></p>
          </CardContent>
        </Card>
        <Card className={cn("border-l-4 border-l-green-500 hover:shadow-md transition-shadow")}>
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground flex items-center gap-1"><CheckCircle2 className="h-3 w-3 text-green-500" /> ปกติ / ต่อแล้ว</p>
            <p className="text-2xl font-bold text-green-600 mt-1">{greenCount} <span className="text-sm font-normal text-muted-foreground">สัญญา</span></p>
          </CardContent>
        </Card>
      </div>

      {/* Stacked Bar */}
      <div className="mb-5">
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-sm font-medium">จำนวนสัญญาตามสถานะ (แดง/เหลือง/เขียว)</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <div className="w-16 shrink-0 text-xs font-medium">สัญญา</div>
              <div className="flex-1 h-8 rounded overflow-hidden flex">
                {rpct > 0 && <div className="h-full flex items-center justify-center text-xs text-white font-medium" style={{ width: rpct + "%", backgroundColor: "#ef4444" }}>{rpct >= 14 ? redCount : ""}</div>}
                {apct > 0 && <div className="h-full flex items-center justify-center text-xs text-white font-medium" style={{ width: apct + "%", backgroundColor: "#f59e0b" }}>{apct >= 14 ? amberCount : ""}</div>}
                {gpct > 0 && <div className="h-full flex items-center justify-center text-xs text-white font-medium" style={{ width: gpct + "%", backgroundColor: "#22c55e" }}>{gpct >= 14 ? greenCount : ""}</div>}
              </div>
              <div className="flex gap-3 text-xs font-mono w-36 shrink-0 justify-end">
                <span className="text-red-600">{redCount} แดง</span>
                <span className="text-amber-600">{amberCount} เหลือง</span>
                <span className="text-green-600">{greenCount} เขียว</span>
              </div>
            </div>
            <div className="flex justify-center gap-4 mt-3">
              <div className="flex items-center gap-1.5 text-xs"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "#ef4444" }} />หมดแล้ว / ยังไม่เซ็น</div>
              <div className="flex items-center gap-1.5 text-xs"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "#f59e0b" }} />ใกล้หมด กำลังเจรจา</div>
              <div className="flex items-center gap-1.5 text-xs"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "#22c55e" }} />ปกติ / ต่อแล้ว</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-sm font-medium">รายละเอียดสัญญาทั้งหมด</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>โครงการ</TableHead>
                <TableHead>เริ่มสัญญา</TableHead>
                <TableHead>หมดสัญญา</TableHead>
                <TableHead className="text-right">คงเหลือ / เกิน</TableHead>
                <TableHead className="text-right">ค่าบริหาร</TableHead>
                <TableHead>สถานะ</TableHead>
                <TableHead>การต่อสัญญา</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.sort((a, b) => { const o: Record<string, number> = { expired: 0, "expiring-60d": 1, "active-60d-plus": 2 }; return (o[a.status] ?? 3) - (o[b.status] ?? 3); }).map((row) => {
                const sc = STATUS_CONFIG[row.status];
                return (
                  <TableRow key={row.siteId} className={cn("group cursor-default hover:bg-muted/50", row.status === "expired" && "bg-red-50/20")}>
                    <TableCell className="font-medium text-sm">{row.siteName}</TableCell>
                    <TableCell className="text-sm">{row.contractStart}</TableCell>
                    <TableCell className="text-sm">{row.contractEnd}</TableCell>
                    <TableCell className="text-right text-sm">
                      {row.status === "expired" ? (<span className="text-red-600 font-semibold">เกิน {Math.abs(row.daysRemaining)} วัน</span>) : (
                        <span className={cn(row.daysRemaining <= 30 ? "text-red-600 font-semibold" : "text-muted-foreground")}>{row.daysRemaining} วัน</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm">฿{row.monthlyFee.toLocaleString()}</TableCell>
                    <TableCell><Badge variant="outline" className={cn("text-xs gap-1", sc.color, sc.bg, sc.border)}>{sc.icon}{sc.label}</Badge></TableCell>
                    <TableCell><Badge variant="outline" className={cn("text-xs", RENEWAL_COLORS[row.renewalStatus])}>{RENEWAL_LABELS[row.renewalStatus]}</Badge></TableCell>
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