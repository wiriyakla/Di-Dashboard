"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { ClipboardList } from "lucide-react";
import type { BudgetOverallData, BudgetPositionKey } from "@/types";

interface Props { data: BudgetOverallData; }

const POSITIONS: { key: BudgetPositionKey; label: string; full: string }[] = [
  { key: "bm",        label: "BM",       full: "Building Manager" },
  { key: "vm",        label: "VM",       full: "Village Manager" },
  { key: "ass",       label: "ASS",      full: "Assistant Manager" },
  { key: "admin",     label: "Admin",    full: "Admin Officer" },
  { key: "concierge", label: "Concier.", full: "Concierge" },
  { key: "tech_sup",  label: "Tech.Sup", full: "Technician Supervisor" },
  { key: "tech",      label: "Tech",     full: "Technician" },
];

function fillVariant(pct: number | null): "success" | "warning" | "danger" | "muted" {
  if (pct === null) return "muted";
  if (pct >= 90) return "success";
  if (pct >= 70) return "warning";
  return "danger";
}

function FillBadge({ pct }: { pct: number | null }) {
  const v = fillVariant(pct);
  const cls =
    v === "success" ? "border-green-200 text-green-700 bg-green-50"
    : v === "warning" ? "border-amber-200 text-amber-700 bg-amber-50"
    : v === "danger"  ? "border-red-200 text-red-700 bg-red-50"
    : "border-zinc-200 text-zinc-500 bg-zinc-50";
  return (
    <Badge variant="outline" className={cn("text-xs tabular-nums", cls)}>
      {pct === null ? "—" : `${pct}%`}
    </Badge>
  );
}

function GapCell({ gap }: { gap: number }) {
  if (gap === 0) return <span className="text-zinc-400 tabular-nums">0</span>;
  if (gap > 0) return <span className="text-emerald-600 font-medium tabular-nums">+{gap}</span>;
  return <span className="text-red-600 font-medium tabular-nums">{gap}</span>;
}

export function BudgetOverallSection({ data }: Props) {
  const { rollups, sites } = data;

  // Grand totals
  const grand = rollups.reduce(
    (acc, r) => {
      acc.sites += r.sites;
      acc.bgTotal += r.bgTotal;
      acc.actTotal += r.actTotal;
      for (const k of POSITIONS) {
        acc.pos[k.key].bg += r.byPosition[k.key].bg;
        acc.pos[k.key].act += r.byPosition[k.key].act;
      }
      return acc;
    },
    {
      sites: 0, bgTotal: 0, actTotal: 0,
      pos: POSITIONS.reduce((m, p) => ({ ...m, [p.key]: { bg: 0, act: 0 } }), {} as Record<BudgetPositionKey, { bg: number; act: number }>),
    },
  );

  const grandGap = grand.actTotal - grand.bgTotal;
  const grandFill = grand.bgTotal > 0 ? Math.round((grand.actTotal / grand.bgTotal) * 1000) / 10 : null;

  const activeSites = sites.filter(s => s.status === "Active");
  const inactiveCount = sites.length - activeSites.length;

  return (
    <section>
      <div className="flex items-center gap-3 mb-2">
        <div className="h-8 w-1 rounded-full bg-indigo-500 shrink-0" aria-hidden="true" />
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Budget Overall · จำนวนคนตามใบต้นทาง</h2>
          <p className="text-xs text-muted-foreground">
            เทียบ BG (Budget) กับคนทำงานจริง (manpower · Status=Working) · ที่มา: ชีท MPW_Budget
          </p>
        </div>
      </div>

      {/* Grand totals row */}
      <div className="grid gap-3 grid-cols-2 md:grid-cols-4 mb-5">
        <Card>
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground">ไซต์ทั้งหมด</p>
            <p className="text-2xl font-bold tabular-nums mt-0.5">{grand.sites}</p>
            <p className="text-xs text-muted-foreground mt-1">
              Active {activeSites.length} · InActive {inactiveCount}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground">BG ทั้งหมด</p>
            <p className="text-2xl font-bold tabular-nums mt-0.5">{grand.bgTotal}</p>
            <p className="text-xs text-muted-foreground mt-1">จำนวนคนตามใบต้นทาง</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground">คนทำงานจริง</p>
            <p className={cn("text-2xl font-bold tabular-nums mt-0.5", grandGap < 0 ? "text-red-700" : "text-emerald-700")}>
              {grand.actTotal}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Gap {grandGap >= 0 ? "+" : ""}{grandGap}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground">Fill Rate</p>
            <div className="mt-0.5"><FillBadge pct={grandFill} /></div>
            <p className="text-xs text-muted-foreground mt-1">
              {grandFill === null ? "ไม่มีข้อมูล BG"
                : grandFill >= 90 ? "ครบถ้วน"
                : grandFill >= 70 ? "ใกล้เกณฑ์" : "ขาดคน"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* By position */}
      <Card className="mb-5">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
            สรุปตามตำแหน่ง
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ตำแหน่ง</TableHead>
                <TableHead className="text-right">BG</TableHead>
                <TableHead className="text-right">Actual</TableHead>
                <TableHead className="text-right">Gap</TableHead>
                <TableHead className="text-right">Fill %</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {POSITIONS.map(p => {
                const { bg, act } = grand.pos[p.key];
                const gap = act - bg;
                const pct = bg > 0 ? Math.round((act / bg) * 1000) / 10 : null;
                return (
                  <TableRow key={p.key}>
                    <TableCell>
                      <div className="text-sm font-medium">{p.label}</div>
                      <div className="text-xs text-muted-foreground">{p.full}</div>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{bg}</TableCell>
                    <TableCell className="text-right tabular-nums">{act}</TableCell>
                    <TableCell className="text-right"><GapCell gap={gap} /></TableCell>
                    <TableCell className="text-right"><FillBadge pct={pct} /></TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* By Type x Status */}
      <Card className="mb-5">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium">สรุปตามประเภทไซต์</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">ไซต์</TableHead>
                <TableHead className="text-right">BG</TableHead>
                <TableHead className="text-right">Actual</TableHead>
                <TableHead className="text-right">Gap</TableHead>
                <TableHead className="text-right">Fill %</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rollups.map((r, i) => (
                <TableRow key={i}>
                  <TableCell className="font-medium">{r.type ?? "—"}</TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={cn("text-xs",
                        r.status === "Active"
                          ? "border-green-200 text-green-700 bg-green-50"
                          : "border-zinc-200 text-zinc-500 bg-zinc-50",
                      )}
                    >
                      {r.status ?? "—"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{r.sites}</TableCell>
                  <TableCell className="text-right tabular-nums">{r.bgTotal}</TableCell>
                  <TableCell className="text-right tabular-nums">{r.actTotal}</TableCell>
                  <TableCell className="text-right"><GapCell gap={r.gapTotal} /></TableCell>
                  <TableCell className="text-right"><FillBadge pct={r.fillPct} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Per-site (Active only) */}
      <Card>
        <CardHeader className="pb-3 flex flex-row items-baseline justify-between">
          <CardTitle className="text-sm font-medium">
            รายไซต์ · Active · เรียงจากขาดมากที่สุด
          </CardTitle>
          <span className="text-xs text-muted-foreground">{activeSites.length} ไซต์</span>
        </CardHeader>
        <CardContent className="overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[90px]">Cost Ctr</TableHead>
                <TableHead className="min-w-[180px]">Site</TableHead>
                <TableHead className="text-right">BG</TableHead>
                <TableHead className="text-right">Act</TableHead>
                <TableHead className="text-right">Gap</TableHead>
                <TableHead className="text-right">Fill</TableHead>
                {POSITIONS.map(p => (
                  <TableHead key={p.key} className="text-center" title={p.full}>{p.label}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {activeSites.map(s => (
                <TableRow key={s.costCenter}>
                  <TableCell className="font-mono text-xs text-muted-foreground">{s.costCenter}</TableCell>
                  <TableCell className="text-sm font-medium">{s.siteName}</TableCell>
                  <TableCell className="text-right tabular-nums">{s.bgTotal}</TableCell>
                  <TableCell className="text-right tabular-nums">{s.actTotal}</TableCell>
                  <TableCell className="text-right"><GapCell gap={s.gapTotal} /></TableCell>
                  <TableCell className="text-right"><FillBadge pct={s.fillPct} /></TableCell>
                  {POSITIONS.map(p => {
                    const { bg, act } = s.byPosition[p.key];
                    if (bg === 0 && act === 0)
                      return <TableCell key={p.key} className="text-center text-zinc-300">—</TableCell>;
                    const cellColor = act < bg ? "text-red-600" : act > bg ? "text-amber-600" : "text-emerald-600";
                    return (
                      <TableCell key={p.key} className="text-center">
                        <span className={cn("text-xs font-mono tabular-nums", cellColor)}>
                          {act}/{bg}
                        </span>
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {inactiveCount > 0 && (
            <p className="text-xs text-muted-foreground mt-3">
              ซ่อนไซต์ InActive {inactiveCount} ไซต์ (ไม่มีอัตรากำลังในระบบ manpower แล้ว)
            </p>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
