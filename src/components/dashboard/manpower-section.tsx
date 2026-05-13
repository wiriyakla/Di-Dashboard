"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { Users, UserPlus, UserMinus } from "lucide-react";
import type { ManpowerRecord } from "@/types";

interface Props { data: ManpowerRecord[]; }

const ROLE_LABELS: Record<string, string> = { BM: "BM", VM: "VM", Admin: "Admin", Tech: "Tech", TechSup: "Tech Sup" };
const ROLE_ICONS: Record<string, string> = { BM: "bg-indigo-500", VM: "bg-blue-500", Admin: "bg-teal-500", Tech: "bg-amber-500", TechSup: "bg-violet-500" };

function RoleDiffBadge({ diff }: { diff: number }) {
  return (
    <Badge variant="outline" className={cn("text-xs",
      diff < 0 ? "border-red-200 text-red-600 bg-red-50" : diff > 0 ? "border-amber-200 text-amber-600 bg-amber-50" : "border-green-200 text-green-600 bg-green-50"
    )}>
      {diff < 0 ? `ขาด ${Math.abs(diff)}` : diff > 0 ? `เกิน +${diff}` : "พอดี"}
    </Badge>
  );
}

export function ManpowerSection({ data }: Props) {
  const allRequired = data.reduce((s, r) => s + r.positions.reduce((ps, p) => ps + p.required, 0), 0);
  const allActual = data.reduce((s, r) => s + r.positions.reduce((ps, p) => ps + p.actual, 0), 0);
  const globalDiff = allActual - allRequired;

  const roles = ["BM", "VM", "Admin", "Tech", "TechSup"] as const;
  const roleSummary = roles.map((role) => {
    const required = data.reduce((s, r) => s + (r.positions.find((p) => p.role === role)?.required ?? 0), 0);
    const actual = data.reduce((s, r) => s + (r.positions.find((p) => p.role === role)?.actual ?? 0), 0);
    return { role, required, actual, diff: actual - required };
  });

  // Red/Amber/Green classification: ขาด >1 = red, ขาด/เกิน 1 = amber, พอดี = green
  const redSites = data.filter((r) => {
    const net = r.positions.reduce((s, p) => s + (p.actual - p.required), 0);
    return Math.abs(net) > 1;
  }).length;
  const amberSites = data.filter((r) => {
    const net = r.positions.reduce((s, p) => s + (p.actual - p.required), 0);
    return Math.abs(net) === 1;
  }).length;
  const greenSites = data.length - redSites - amberSites;
  const t = Math.max(data.length, 1);
  const rpct = Math.round((redSites / t) * 100);
  const apct = Math.round((amberSites / t) * 100);
  const gpct = Math.round((greenSites / t) * 100);

  return (
    <section>
      <div className="flex items-center gap-3 mb-2">
        <div className="h-8 w-1 rounded-full bg-blue-500 shrink-0" aria-hidden="true" />
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Manpower ขาด / เกิน</h2>
          <p className="text-xs text-muted-foreground">อัตรากำลังตามตำแหน่ง BM / VM / Admin / Tech / Tech Sup — ขาด/เกิน {">"}1 แดง, 1 เหลือง, พอดีเขียว</p>
        </div>
      </div>

      <Card className="mb-5">
        <CardContent className="pt-4 pb-3">
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <div className="flex items-center gap-2"><Users className="h-4 w-4 text-muted-foreground" /><span className="text-sm text-muted-foreground">ต้องการทั้งหมด:</span><span className="font-bold tabular-nums">{allRequired}</span></div>
            <div className="flex items-center gap-2"><span className="text-sm text-muted-foreground">มีอยู่:</span><span className="font-bold tabular-nums">{allActual}</span></div>
            <div className={cn("flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium", globalDiff >= 0 ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700")}>
              {globalDiff >= 0 ? <UserPlus className="h-4 w-4" /> : <UserMinus className="h-4 w-4" />}
              {globalDiff >= 0 ? "เกิน" : "ขาด"} {Math.abs(globalDiff)} อัตรา ({allRequired > 0 ? Math.round((allActual / allRequired) * 100) : 0}%)
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="mb-5 grid gap-3 grid-cols-2 sm:grid-cols-5">
        {roleSummary.map((rs) => (
          <Card key={rs.role} className="group hover:shadow-md transition-shadow duration-200 cursor-default">
            <CardContent className="pt-3 pb-2 text-center">
              <div className={cn("inline-block h-2 w-2 rounded-full mb-1", ROLE_ICONS[rs.role])} />
              <p className="text-xs font-medium text-muted-foreground">{ROLE_LABELS[rs.role]}</p>
              <p className="text-lg font-bold mt-0.5 tabular-nums">{rs.actual}<span className="text-muted-foreground font-normal">/</span>{rs.required}</p>
              <RoleDiffBadge diff={rs.diff} />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Stacked Bar */}
      <div className="mb-5">
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-sm font-medium">จำนวนโครงการตามระดับ Manpower (แดง/เหลือง/เขียว)</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <div className="w-20 shrink-0 text-xs font-medium">Manpower</div>
              <div className="flex-1 h-8 rounded overflow-hidden flex">
                {rpct > 0 && <div className="h-full flex items-center justify-center text-xs text-white font-medium" style={{ width: rpct + "%", backgroundColor: "#ef4444" }}>{rpct >= 14 ? redSites : ""}</div>}
                {apct > 0 && <div className="h-full flex items-center justify-center text-xs text-white font-medium" style={{ width: apct + "%", backgroundColor: "#f59e0b" }}>{apct >= 14 ? amberSites : ""}</div>}
                {gpct > 0 && <div className="h-full flex items-center justify-center text-xs text-white font-medium" style={{ width: gpct + "%", backgroundColor: "#22c55e" }}>{gpct >= 14 ? greenSites : ""}</div>}
              </div>
              <div className="flex gap-3 text-xs font-mono w-36 shrink-0 justify-end">
                <span className="text-red-600">{redSites} แดง</span>
                <span className="text-amber-600">{amberSites} เหลือง</span>
                <span className="text-green-600">{greenSites} เขียว</span>
              </div>
            </div>
            <div className="flex justify-center gap-4 mt-3">
              <div className="flex items-center gap-1.5 text-xs"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "#ef4444" }} />ขาด/เกิน {">"}1</div>
              <div className="flex items-center gap-1.5 text-xs"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "#f59e0b" }} />ขาด/เกิน =1</div>
              <div className="flex items-center gap-1.5 text-xs"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "#22c55e" }} />พอดี</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-sm font-medium">รายโครงการ</CardTitle></CardHeader>
        <CardContent className="overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[160px]">โครงการ</TableHead>
                <TableHead className="text-center">BM</TableHead>
                <TableHead className="text-center">VM</TableHead>
                <TableHead className="text-center">Admin</TableHead>
                <TableHead className="text-center">Tech</TableHead>
                <TableHead className="text-center">Tech Sup</TableHead>
                <TableHead className="text-center">สุทธิ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.sort((a, b) => {
                const da = a.positions.reduce((s, p) => s + (p.actual - p.required), 0);
                const db = b.positions.reduce((s, p) => s + (p.actual - p.required), 0);
                return da - db;
              }).map((record) => {
                const netDiff = record.positions.reduce((s, p) => s + (p.actual - p.required), 0);
                return (
                  <TableRow key={record.siteId} className="group cursor-default hover:bg-muted/50">
                    <TableCell className="font-medium text-sm">{record.siteName}</TableCell>
                    {record.positions.map((pos) => {
                      const diff = pos.actual - pos.required;
                      const cellColor = diff < 0 ? "text-red-600" : diff > 0 ? "text-amber-600" : "text-green-600";
                      return (
                        <TableCell key={pos.role} className="text-center">
                          <span className={cn("text-sm font-mono tabular-nums", cellColor)}>{pos.actual}/{pos.required}</span>
                          {diff !== 0 && <span className={cn("text-xs ml-0.5", diff < 0 ? "text-red-500" : "text-amber-500")}>({diff > 0 ? "+" : ""}{diff})</span>}
                        </TableCell>
                      );
                    })}
                    <TableCell className="text-center"><RoleDiffBadge diff={netDiff} /></TableCell>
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