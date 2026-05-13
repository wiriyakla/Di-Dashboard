"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { AlertTriangle, MessageSquareWarning, Repeat, ShieldCheck, ArrowUpRight } from "lucide-react";
import type { ComplaintRecord, ComplaintSummary } from "@/types";
import { computeComplaintSummary } from "@/data/complaints";

interface Props {
  data: ComplaintRecord[];
}

function ComplaintLevelBadge({ summary }: { summary: ComplaintSummary }) {
  const isRed = summary.totalCount > 6 || summary.hasRepeatIn6Months;
  if (isRed) {
    return (
      <Badge variant="outline" className="bg-red-50 border-red-200 text-red-700 gap-1 text-xs">
        <AlertTriangle className="h-3 w-3" /> {summary.totalCount > 6 ? summary.totalCount + " ครั้ง" : "ซ้ำ"} แดง
      </Badge>
    );
  }
  if (summary.totalCount >= 4) {
    return (
      <Badge variant="outline" className="bg-amber-50 border-amber-200 text-amber-700 text-xs">
        {summary.totalCount} ครั้ง เหลือง
      </Badge>
    );
  }
  return (
    <Badge variant="outline" className="bg-green-50 border-green-200 text-green-700 text-xs">
      <ShieldCheck className="h-3 w-3 mr-0.5" /> {summary.totalCount} ครั้ง
    </Badge>
  );
}

export function ComplaintSection({ data }: Props) {
  const summaries = useMemo(() => computeComplaintSummary(data), [data]);

  const totalComplaints = data.length;
  const sitesWithRepeats = summaries.filter((s) => s.hasRepeatIn6Months).length;
  const topCategories = useMemo(() => {
    const catCount = new Map<string, number>();
    data.forEach((r) => catCount.set(r.category, (catCount.get(r.category) ?? 0) + 1));
    return [...catCount.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6);
  }, [data]);

  return (
    <section>
      <div className="flex items-center gap-3 mb-2">
        <div className="h-8 w-1 rounded-full bg-violet-500 shrink-0" aria-hidden="true" />
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Complaint / ร้องเรียน</h2>
          <p className="text-xs text-muted-foreground">เรื่องร้องเรียน — {"<"}4 เขียว, 4-6 เหลือง, {">"}6 หรือซ้ำ = แดง</p>
        </div>
      </div>

      {/* Summary cards */}
      <div className="mb-5 grid gap-3 sm:grid-cols-4">
        <Card className="group hover:shadow-md transition-shadow duration-200 cursor-default">
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <MessageSquareWarning className="h-3 w-3" /> ร้องเรียนทั้งหมด
            </p>
            <p className="text-2xl font-bold">{totalComplaints} <span className="text-sm font-normal text-muted-foreground">ครั้ง</span></p>
          </CardContent>
        </Card>
        <Card className={cn("group hover:shadow-md transition-shadow duration-200 cursor-default", sitesWithRepeats > 0 && "ring-1 ring-red-200")}>
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <Repeat className="h-3 w-3 text-red-500" /> ซ้ำเรื่องเดิม (6 เดือน)
            </p>
            <p className={cn("text-2xl font-bold", sitesWithRepeats > 0 ? "text-red-600" : "text-green-600")}>
              {sitesWithRepeats} <span className="text-sm font-normal text-muted-foreground">โครงการ</span>
            </p>
          </CardContent>
        </Card>
        <Card className="group hover:shadow-md transition-shadow duration-200 cursor-default">
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground">โครงการที่โดน complaint</p>
            <p className="text-2xl font-bold">{summaries.length} <span className="text-sm font-normal text-muted-foreground">โครงการ</span></p>
          </CardContent>
        </Card>
        <Card className="group hover:shadow-md transition-shadow duration-200 cursor-default">
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground">เรื่องที่โดนมากสุด</p>
            <p className="text-lg font-bold text-muted-foreground mt-1">{topCategories[0]?.[0] ?? "—"}</p>
            <p className="text-xs text-muted-foreground">{topCategories[0]?.[1] ?? 0} ครั้ง</p>
          </CardContent>
        </Card>
      </div>

      {/* Stacked Bar: Red/Amber/Green */}
      <div className="mb-5">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">จำนวนโครงการตามระดับ complaint (แดง/เหลือง/เขียว)</CardTitle>
          </CardHeader>
          <CardContent>
            {(() => {
              const red = summaries.filter(s => s.totalCount > 6 || s.hasRepeatIn6Months).length;
              const amber = summaries.filter(s => s.totalCount >= 4 && s.totalCount <= 6 && !s.hasRepeatIn6Months).length;
              const green = summaries.filter(s => s.totalCount < 4 && !s.hasRepeatIn6Months).length;
              const t = Math.max(summaries.length, 1);
              const rpct = Math.round((red/t)*100);
              const apct = Math.round((amber/t)*100);
              const gpct = Math.round((green/t)*100);
              return (
                <div className="flex items-center gap-3">
                  <div className="w-20 shrink-0 text-xs font-medium">Complaint</div>
                  <div className="flex-1 h-8 rounded overflow-hidden flex">
                    {rpct > 0 && <div className="h-full flex items-center justify-center text-xs text-white font-medium" style={{width:rpct+"%",backgroundColor:"#ef4444"}}>{rpct >= 12 ? red : ""}</div>}
                    {apct > 0 && <div className="h-full flex items-center justify-center text-xs text-white font-medium" style={{width:apct+"%",backgroundColor:"#f59e0b"}}>{apct >= 12 ? amber : ""}</div>}
                    {gpct > 0 && <div className="h-full flex items-center justify-center text-xs text-white font-medium" style={{width:gpct+"%",backgroundColor:"#22c55e"}}>{gpct >= 12 ? green : ""}</div>}
                  </div>
                  <div className="flex gap-3 text-xs font-mono w-32 shrink-0 justify-end">
                    <span className="text-red-600">{red} แดง</span>
                    <span className="text-amber-600">{amber} เหลือง</span>
                    <span className="text-green-600">{green} เขียว</span>
                  </div>
                </div>
              );
            })()}
            <div className="flex justify-center gap-4 mt-3">
              <div className="flex items-center gap-1.5 text-xs"><span className="h-2.5 w-2.5 rounded-full" style={{backgroundColor:"#ef4444"}}/>{">"}6 ครั้ง หรือซ้ำ</div>
              <div className="flex items-center gap-1.5 text-xs"><span className="h-2.5 w-2.5 rounded-full" style={{backgroundColor:"#f59e0b"}}/>4-6 ครั้ง</div>
              <div className="flex items-center gap-1.5 text-xs"><span className="h-2.5 w-2.5 rounded-full" style={{backgroundColor:"#22c55e"}}/>{"<"}4 ครั้ง</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Category breakdown */}
      <div className="mb-5">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">หมวดหมู่ complaint ทั้งหมด</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {topCategories.map(([cat, count]) => (
                <div key={cat} className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm">
                  <span className="font-medium">{cat}</span>
                  <Badge variant="secondary" className="text-xs ml-auto">{count}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Per-site summary table */}
      <Card className="mb-5">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">สรุปรายโครงการ</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>โครงการ</TableHead>
                <TableHead className="text-center">ทั้งหมด</TableHead>
                <TableHead>หมวดหมู่ที่โดน</TableHead>
                <TableHead>ล่าสุด</TableHead>
                <TableHead className="text-center">ซ้ำ 6 ด.</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {summaries.map((s) => (
                <TableRow
                  key={s.siteName}
                  className={cn(
                    "group cursor-default hover:bg-muted/50",
                    s.hasRepeatIn6Months && "bg-red-50/20"
                  )}
                >
                  <TableCell className="font-medium text-sm">
                    <span className="flex items-center gap-1.5">
                      {s.hasRepeatIn6Months && <ArrowUpRight className="h-3 w-3 text-red-400 shrink-0" />}
                      {s.siteName}
                    </span>
                  </TableCell>
                  <TableCell className="text-center text-sm font-semibold">{s.totalCount}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {s.categories.map((c) => (
                        <Badge key={c.category} variant="outline" className="text-xs">
                          {c.category} ({c.count})
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {s.categories.reduce((latest, c) => c.latest > latest ? c.latest : latest, "")}
                  </TableCell>
                  <TableCell className="text-center">
                    <ComplaintLevelBadge summary={s} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Full complaint log */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">บันทึก complaint ทั้งหมด ({data.length} รายการ)</CardTitle>
        </CardHeader>
        <CardContent className="max-h-[400px] overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[50px]">#</TableHead>
                <TableHead>วันที่</TableHead>
                <TableHead>โครงการ</TableHead>
                <TableHead>หมวดหมู่</TableHead>
                <TableHead>รายละเอียด</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((r) => (
                  <TableRow key={r.id} className="group cursor-default hover:bg-muted/50">
                    <TableCell className="text-xs text-muted-foreground">{r.id}</TableCell>
                    <TableCell className="text-sm">{r.date}</TableCell>
                    <TableCell className="font-medium text-sm">{r.siteName}</TableCell>
                    <TableCell><Badge variant="secondary" className="text-xs">{r.category}</Badge></TableCell>
                    <TableCell className="text-sm text-muted-foreground">{r.description}</TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </section>
  );
}