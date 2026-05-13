"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { ThumbsUp, ThumbsDown, TrendingDown, Users, Award, AlertTriangle, Shield, Wrench, MessageCircle, CheckCircle } from "lucide-react";
import type { CsatData, CsatSiteData, CsatCategory } from "@/types";

interface Props { data: CsatData; }

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = { Branding: Award, Operation: Wrench, "Central Team": MessageCircle };

function ScoreBadge({ score }: { score: number }) {
  if (score >= 90) return <Badge variant="outline" className="bg-green-50 border-green-200 text-green-700 text-xs">{score}</Badge>;
  if (score >= 80) return <Badge variant="outline" className="bg-amber-50 border-amber-200 text-amber-700 text-xs">{score}</Badge>;
  return <Badge variant="outline" className="bg-red-50 border-red-200 text-red-700 text-xs">{score}</Badge>;
}

function OverallBadge({ score }: { score: number }) {
  if (score >= 90) return <Badge className="bg-green-500 hover:bg-green-600 text-white gap-1 text-sm">{score} <ThumbsUp className="h-3.5 w-3.5" /></Badge>;
  if (score >= 80) return <Badge className="bg-amber-500 hover:bg-amber-600 text-white gap-1 text-sm">{score} <AlertTriangle className="h-3.5 w-3.5" /></Badge>;
  return <Badge className="bg-red-500 hover:bg-red-600 text-white gap-1 text-sm">{score} <ThumbsDown className="h-3.5 w-3.5" /></Badge>;
}

function SentBadge() {
  return <Badge variant="outline" className="bg-green-50 border-green-200 text-green-700 gap-1 text-xs"><CheckCircle className="h-3 w-3" /> ครบ</Badge>;
}

function SiteRow({ site }: { site: CsatSiteData }) {
  const allFailing = site.categories.flatMap((c) => c.failingTopics);
  const topIssue = allFailing.sort((a, b) => a.score - b.score)[0];
  return (
    <TableRow className={cn("group cursor-default hover:bg-muted/50", site.overallScore < 80 && "bg-red-50/20")}>
      <TableCell className="font-medium text-sm">
        <div className="flex items-center gap-1.5">
          {site.siteName}
          <span className="text-[10px] text-muted-foreground font-normal">{site.director}</span>
        </div>
      </TableCell>
      <TableCell className="text-center"><SentBadge /></TableCell>
      <TableCell className="text-center"><OverallBadge score={site.overallScore} /></TableCell>
      {site.categories.map((cat) => (
        <TableCell key={cat.name} className="text-center">
          <ScoreBadge score={cat.score} />
          {cat.failingTopics.length > 0 && (
            <div className="mt-1 text-[11px] text-red-500 leading-tight">
              {cat.failingTopics.map((ft) => (<div key={ft.topic} className="flex items-center gap-0.5"><TrendingDown className="h-2.5 w-2.5 shrink-0" />{ft.topic} ({ft.score})</div>))}
            </div>
          )}
        </TableCell>
      ))}
      <TableCell className="text-sm">
        {topIssue ? (<div className="text-red-600"><span className="font-medium">{topIssue.topic}</span><span className="text-muted-foreground"> ({topIssue.score})</span></div>) : (<span className="text-green-600 text-xs">—</span>)}
      </TableCell>
    </TableRow>
  );
}

function SummaryCard({ label, value, unit, tone, icon: Icon }: { label: string; value: string | number; unit?: string; tone: "red" | "green" | "neutral"; icon: React.ComponentType<{ className?: string }> }) {
  const t = { red: { text: "text-red-600" }, green: { text: "text-green-600" }, neutral: { text: "text-foreground" } }[tone];
  return (
    <Card className="group hover:shadow-md transition-shadow duration-200 cursor-default">
      <CardContent className="pt-4 pb-3">
        <p className="text-xs text-muted-foreground flex items-center gap-1"><Icon className="h-3 w-3" /> {label}</p>
        <p className={cn("text-2xl font-bold mt-1", t.text)}>{value}{unit && <span className="text-sm font-normal text-muted-foreground ml-1">{unit}</span>}</p>
      </CardContent>
    </Card>
  );
}

export function CsatSection({ data }: Props) {
  const allSites = data.sites;
  const avgScore = Math.round(allSites.reduce((s, site) => s + site.overallScore, 0) / allSites.length);
  const below80 = allSites.filter((s) => s.overallScore < 80).length;
  const above90 = allSites.filter((s) => s.overallScore >= 90).length;
  const totalRespondents = allSites.reduce((s, site) => s + site.respondentCount, 0);
  const t = Math.max(allSites.length, 1);
  const red = below80;
  const amber = allSites.filter((s) => s.overallScore >= 80 && s.overallScore < 90).length;
  const green = above90;
  const rpct = Math.round((red / t) * 100);
  const apct = Math.round((amber / t) * 100);
  const gpct = Math.round((green / t) * 100);

  const catAgg = ["Branding", "Operation", "Central Team"].map((name) => {
    const scores = allSites.map((s) => s.categories.find((c) => c.name === name)?.score ?? 0);
    const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    const topFailures = allSites.flatMap((s) => {
      const cat = s.categories.find((c) => c.name === name);
      return cat ? cat.failingTopics.map((ft) => ({ topic: ft.topic, score: ft.score, site: s.siteName })) : [];
    }).sort((a, b) => a.score - b.score).slice(0, 3);
    return { name, avg, topFailures };
  });

  return (
    <section>
      <div className="flex items-center gap-3 mb-2">
        <div className="h-8 w-1 rounded-full bg-pink-500 shrink-0" aria-hidden="true" />
        <div>
          <h2 className="text-lg font-semibold tracking-tight">CSAT — ความพึงพอใจกรรมการ</h2>
          <p className="text-xs text-muted-foreground">คะแนนความพึงพอใจ — &lt;80 แดง, 80-89 เหลือง, &ge;90 เขียว | Mock 11 โครงการ</p>
        </div>
      </div>

      <div className="mb-5 grid gap-3 sm:grid-cols-4">
        <SummaryCard label="คะแนนเฉลี่ยทุกโครงการ" value={avgScore} tone={avgScore >= 80 ? "green" : "red"} icon={Award} />
        <SummaryCard label="ต่ำกว่า 80 (แดง)" value={below80} unit="โครงการ" tone={below80 > 0 ? "red" : "green"} icon={ThumbsDown} />
        <SummaryCard label="90+ (เขียว)" value={above90} unit="โครงการ" tone={above90 > 0 ? "green" : "neutral"} icon={ThumbsUp} />
        <SummaryCard label="ผู้ตอบทั้งหมด" value={totalRespondents} unit="คน" tone="neutral" icon={Users} />
      </div>

      {/* Stacked Bar */}
      <div className="mb-5">
        <Card>
          <CardHeader className="pb-3"><CardTitle className="text-sm font-medium">จำนวนโครงการตามคะแนน CSAT (แดง/เหลือง/เขียว)</CardTitle></CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <div className="w-16 shrink-0 text-xs font-medium">CSAT</div>
              <div className="flex-1 h-8 rounded overflow-hidden flex">
                {rpct > 0 && <div className="h-full flex items-center justify-center text-xs text-white font-medium" style={{ width: rpct + "%", backgroundColor: "#ef4444" }}>{rpct >= 14 ? red : ""}</div>}
                {apct > 0 && <div className="h-full flex items-center justify-center text-xs text-white font-medium" style={{ width: apct + "%", backgroundColor: "#f59e0b" }}>{apct >= 14 ? amber : ""}</div>}
                {gpct > 0 && <div className="h-full flex items-center justify-center text-xs text-white font-medium" style={{ width: gpct + "%", backgroundColor: "#22c55e" }}>{gpct >= 14 ? green : ""}</div>}
              </div>
              <div className="flex gap-3 text-xs font-mono w-36 shrink-0 justify-end">
                <span className="text-red-600">{red} แดง</span>
                <span className="text-amber-600">{amber} เหลือง</span>
                <span className="text-green-600">{green} เขียว</span>
              </div>
            </div>
            <div className="flex justify-center gap-4 mt-3">
              <div className="flex items-center gap-1.5 text-xs"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "#ef4444" }} />&lt;80</div>
              <div className="flex items-center gap-1.5 text-xs"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "#f59e0b" }} />80-89</div>
              <div className="flex items-center gap-1.5 text-xs"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "#22c55e" }} />&ge;90</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Per-category aggregate */}
      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        {catAgg.map((cat) => {
          const Icon = CATEGORY_ICONS[cat.name] ?? Shield;
          return (
            <Card key={cat.name} className={cn("group hover:shadow-md transition-shadow", cat.avg < 80 && "ring-1 ring-red-200")}>
              <CardHeader className="pb-2"><CardTitle className="text-sm font-medium flex items-center gap-1.5"><Icon className="h-4 w-4 text-muted-foreground" />{cat.name}</CardTitle></CardHeader>
              <CardContent>
                <p className={cn("text-3xl font-bold", cat.avg >= 90 ? "text-green-600" : cat.avg >= 80 ? "text-amber-600" : "text-red-600")}>{cat.avg}</p>
                <p className="text-xs text-muted-foreground mt-1">เฉลี่ยทุกโครงการ</p>
                {cat.topFailures.length > 0 && (
                  <div className="mt-2 space-y-1">
                    <p className="text-[11px] font-medium text-red-500">Top issues:</p>
                    {cat.topFailures.map((f, i) => (<div key={i} className="text-[11px] text-red-500 flex items-center gap-1"><TrendingDown className="h-2.5 w-2.5 shrink-0" /><span className="truncate">{f.topic} ({f.score}) — {f.site}</span></div>))}
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader className="pb-3"><CardTitle className="text-sm font-medium">คะแนน CSAT รายโครงการ</CardTitle></CardHeader>
        <CardContent className="overflow-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[180px]">โครงการ / Director</TableHead>
                <TableHead className="text-center">ส่ง</TableHead>
                <TableHead className="text-center">คะแนนรวม</TableHead>
                <TableHead className="text-center">Branding</TableHead>
                <TableHead className="text-center">Operation</TableHead>
                <TableHead className="text-center">Central Team</TableHead>
                <TableHead>ประเด็นหลัก</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allSites.sort((a, b) => a.overallScore - b.overallScore).map((site) => (<SiteRow key={site.siteName} site={site} />))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </section>
  );
}