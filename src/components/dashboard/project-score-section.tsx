"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DataTable } from "@/components/common/data-table";
import { cn } from "@/lib/utils";
import { AlertTriangle, CheckCircle2, ShieldAlert, Building2, ArrowUpRight } from "lucide-react";
import type {
  ManagementFeeDebt, CommonFeeDebt, ManpowerRecord, ManagementContract,
  ProjectScore, ComplaintSummary, CsatSiteData,
} from "@/types";
import { computeProjectScores } from "@/data/score-engine";

interface Props {
  feeData: ManagementFeeDebt[];
  commonFeeData: CommonFeeDebt[];
  manpowerData: ManpowerRecord[];
  contractData: ManagementContract[];
  complaintData: ComplaintSummary[];
  csatData: CsatSiteData[];
}

const DIMENSION_LABELS = ["ค่าบริหาร", "ค่าส่วนกลาง", "Manpower", "สัญญา", "Complaint", "CSAT"] as const;
const DIMENSION_KEYS = ["feeScore","commonFeeScore","manpowerScore","contractScore","complaintScore","csatScore"] as const;

function ScoreCell({ score }: { score: ProjectScore["feeScore"] }) {
  const config = {
    red:   { bg: "bg-red-100", dot: "bg-red-500", text: "text-red-700", border: "border-red-200" },
    amber: { bg: "bg-amber-50", dot: "bg-amber-500", text: "text-amber-700", border: "border-amber-200" },
    green: { bg: "bg-green-50", dot: "bg-green-500", text: "text-green-700", border: "border-green-200" },
  };
  const c = config[score.status];
  return (
    <div className={cn("flex items-center gap-1.5 rounded px-2 py-1 text-xs", c.bg, c.border, "border")}>
      <span className={cn("h-2 w-2 rounded-full shrink-0", c.dot)} />
      <span className={cn("font-medium truncate max-w-[200px]", c.text)} title={score.detail}>
        {score.detail}
      </span>
    </div>
  );
}

function OverallBadge({ redCount, amberCount, greenCount, overallStatus }: ProjectScore) {
  if (redCount === 0 && amberCount === 0) {
    return (
      <Badge variant="outline" className="bg-green-50 border-green-200 text-green-700 gap-1 text-xs">
        <CheckCircle2 className="h-3 w-3" /> ผ่านหมด
      </Badge>
    );
  }
  const parts: string[] = [];
  if (redCount > 0) parts.push(redCount + " แดง");
  if (amberCount > 0) parts.push(amberCount + " เหลือง");
  if (greenCount > 0) parts.push(greenCount + " เขียว");
  return (
    <Badge variant="outline" className={cn("gap-1 text-xs",
      overallStatus === "red" ? "bg-red-50 border-red-200 text-red-700" : "bg-amber-50 border-amber-200 text-amber-700"
    )}>
      {overallStatus === "red" ? <AlertTriangle className="h-3 w-3" /> : <ShieldAlert className="h-3 w-3" />}
      {parts.join(" / ")}
    </Badge>
  );
}

export function ProjectScoreSection({ feeData, commonFeeData, manpowerData, contractData, complaintData, csatData }: Props) {
  const scores = useMemo(
    () => computeProjectScores(feeData, commonFeeData, manpowerData, contractData, complaintData, csatData),
    [feeData, commonFeeData, manpowerData, contractData, complaintData, csatData]
  );

  const totalProjects = scores.length;
  const cleanProjects = scores.filter((s) => s.redCount === 0 && s.amberCount === 0).length;

  const avgScore = useMemo(() => {
    const map: Record<string, number> = { red: 0, amber: 50, green: 100 };
    const sum = scores.reduce((s, sc) => s + (map[sc.overallStatus] ?? 0), 0);
    return Math.round(sum / Math.max(scores.length, 1));
  }, [scores]);
  const avgTone = avgScore >= 80 ? "green" : avgScore >= 70 ? "amber" : "red";

  return (
    <section>
      <div className="flex items-center gap-3 mb-2">
        <div className="h-8 w-1 rounded-full bg-rose-500 shrink-0" aria-hidden="true" />
        <div>
          <h2 className="text-lg font-semibold tracking-tight">Project Scorecard</h2>
          <p className="text-xs text-muted-foreground">สุขภาพรายโครงการ 6 มิติ — แดง=0 / เหลือง=50 / เขียว=100</p>
        </div>
      </div>

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        <Card className="group hover:shadow-md transition-shadow duration-200 cursor-default">
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground">โครงการทั้งหมด</p>
            <p className="text-2xl font-bold">{totalProjects}</p>
          </CardContent>
        </Card>
        <Card className="group hover:shadow-md transition-shadow duration-200 cursor-default">
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <CheckCircle2 className="h-3 w-3 text-green-500" /> ผ่านหมด
            </p>
            <p className="text-2xl font-bold text-green-600">{cleanProjects} <span className="text-sm font-normal text-muted-foreground">โครงการ</span></p>
          </CardContent>
        </Card>
        <Card className="group hover:shadow-md transition-shadow duration-200 cursor-default">
          <CardContent className="pt-4 pb-3">
            <p className="text-xs text-muted-foreground">คะแนนเฉลี่ย (0-100)</p>
            <p className={cn("text-2xl font-bold", avgTone === "green" ? "text-green-600" : avgTone === "amber" ? "text-amber-600" : "text-red-600")}>
              {avgScore}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">กฎ: แดง=0 เหลือง=50 เขียว=100, &lt;70 แดง, 70-79 เหลือง, &ge;80 เขียว</p>
          </CardContent>
        </Card>
      </div>

      {/* Stacked Bar: Red/Amber/Green per dimension */}
      <div className="mb-5">
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-sm font-medium">จำนวนโครงการ แดง/เหลือง/เขียว รายมิติ</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {DIMENSION_KEYS.map((key, di) => {
                const red = scores.filter((s) => s[key]?.status === "red").length;
                const amber = scores.filter((s) => s[key]?.status === "amber").length;
                const green = scores.filter((s) => s[key]?.status === "green").length;
                const t = Math.max(scores.length, 1);
                const rpct = Math.round((red / t) * 100);
                const apct = Math.round((amber / t) * 100);
                const gpct = Math.round((green / t) * 100);
                return (
                  <div key={key} className="flex items-center gap-3">
                    <div className="w-20 shrink-0 text-xs font-medium">{DIMENSION_LABELS[di]}</div>
                    <div className="flex-1 h-6 rounded overflow-hidden flex">
                      {rpct > 0 && <div className="h-full flex items-center justify-center text-[10px] text-white font-medium" style={{ width: rpct + "%", backgroundColor: "#ef4444" }}>{rpct >= 12 ? red : ""}</div>}
                      {apct > 0 && <div className="h-full flex items-center justify-center text-[10px] text-white font-medium" style={{ width: apct + "%", backgroundColor: "#f59e0b" }}>{apct >= 12 ? amber : ""}</div>}
                      {gpct > 0 && <div className="h-full flex items-center justify-center text-[10px] text-white font-medium" style={{ width: gpct + "%", backgroundColor: "#22c55e" }}>{gpct >= 12 ? green : ""}</div>}
                    </div>
                    <div className="flex gap-2 text-[10px] font-mono w-28 shrink-0 justify-end">
                      <span className="text-red-600">{red} แดง</span>
                      <span className="text-amber-600">{amber} เหลือง</span>
                      <span className="text-green-600">{green} เขียว</span>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-center gap-4 mt-3">
              <div className="flex items-center gap-1.5 text-xs"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "#ef4444" }} />แดง</div>
              <div className="flex items-center gap-1.5 text-xs"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "#f59e0b" }} />เหลือง</div>
              <div className="flex items-center gap-1.5 text-xs"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "#22c55e" }} />เขียว</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Scorecard table */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Building2 className="h-4 w-4" /> Scorecard รายโครงการ (Top 10)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable title="Scorecard รายโครงการ" totalCount={scores.length} maxRows={10}>
            {(truncated) => (<Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[140px]">โครงการ</TableHead>
                {DIMENSION_LABELS.map((label) => (<TableHead key={label}>{label}</TableHead>))}
                <TableHead className="text-center">สรุป</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {scores.slice(0, truncated ? 10 : scores.length).map((row) => (
                <TableRow key={row.siteName} className={cn("group cursor-default hover:bg-muted/50", row.overallStatus === "red" && "bg-red-50/20")}>
                  <TableCell className="font-medium text-sm">
                    <span className="flex items-center gap-1.5">
                      {row.overallStatus === "red" && <ArrowUpRight className="h-3 w-3 text-red-400 shrink-0" />}
                      {row.siteName}
                    </span>
                  </TableCell>
                  <TableCell><ScoreCell score={row.feeScore} /></TableCell>
                  <TableCell><ScoreCell score={row.commonFeeScore} /></TableCell>
                  <TableCell><ScoreCell score={row.manpowerScore} /></TableCell>
                  <TableCell><ScoreCell score={row.contractScore} /></TableCell>
                  <TableCell><ScoreCell score={row.complaintScore} /></TableCell>
                  <TableCell><ScoreCell score={row.csatScore} /></TableCell>
                  <TableCell className="text-center"><OverallBadge {...row} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>)}
          </DataTable>
        </CardContent>
      </Card>
    </section>
  );
}