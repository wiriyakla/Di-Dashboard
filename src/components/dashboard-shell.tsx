"use client";

import { useState, useEffect } from "react";
import {
  ManagementFeeSection,
  CommonFeeSection,
  ManpowerSection,
  BudgetOverallSection,
  SitePortfolioSection,
  ContractsSection,
  ProjectScoreSection,
  EscrowSection,
  ComplaintSection,
  CsatSection,
  ExecutiveMonitor,
} from "@/components/dashboard";
import { computeComplaintSummary } from "@/data/complaints";
import {
  MessageSquareWarning,
  ThumbsUp,
  DollarSign,
  Building2,
  Users,
  Gauge,
  FileText,
  ShieldCheck,
  Landmark,
  Zap,
  ClipboardList,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type {
  ManagementFeeDebt,
  CommonFeeDebt,
  ManpowerRecord,
  SitePortfolio,
  ManagementContract,
  EscrowData,
  ComplaintRecord,
  CsatData,
  BudgetOverallData,
} from "@/types";

const SECTIONS = [
  { id: "exec",       label: "Monitor",        icon: Zap },
  { id: "scorecard",  label: "Scorecard",      icon: ShieldCheck },
  { id: "escrow",     label: "เงินทดลองจ่าย",   icon: Landmark },
  { id: "complaint",  label: "Complaint",      icon: MessageSquareWarning },
  { id: "csat",       label: "CSAT",           icon: ThumbsUp },
  { id: "fees",       label: "ค่าบริหาร",       icon: DollarSign },
  { id: "common",     label: "ค่าส่วนกลาง",     icon: Building2 },
  { id: "manpower",   label: "Manpower",       icon: Users },
  { id: "budget",     label: "Budget Overall", icon: ClipboardList },
  { id: "portfolio",  label: "โครงการ",         icon: Gauge },
  { id: "contracts",  label: "สัญญา",          icon: FileText },
] as const;

interface DashboardShellProps {
  managementFeeDebts: ManagementFeeDebt[];
  commonFeeDebts: CommonFeeDebt[];
  manpowerRecords: ManpowerRecord[];
  sitePortfolio: SitePortfolio;
  managementContracts: ManagementContract[];
  escrowData: EscrowData;
  complaintRecords: ComplaintRecord[];
  csatData: CsatData;
  budgetOverall: BudgetOverallData;
}

export function DashboardShell({
  managementFeeDebts,
  commonFeeDebts,
  manpowerRecords,
  sitePortfolio,
  managementContracts,
  escrowData,
  complaintRecords,
  csatData,
  budgetOverall,
}: DashboardShellProps) {
  const [activeSection, setActiveSection] = useState("exec");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-80px 0px -60% 0px", threshold: 0 }
    );

    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen bg-zinc-100/70">
      <header className="sticky top-0 z-50 border-b bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/80">
        <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 sm:px-6 h-14">
          <h1 className="text-base font-semibold tracking-tight shrink-0">
            Operations Dashboard
          </h1>
          <nav className="flex items-center gap-1 overflow-x-auto text-sm" aria-label="Section navigation">
            {SECTIONS.map((s) => (
              <button
                key={s.id}
                onClick={() => scrollTo(s.id)}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-3 py-1.5 whitespace-nowrap transition-colors",
                  activeSection === s.id
                    ? "bg-zinc-900 text-white"
                    : "text-muted-foreground hover:bg-zinc-100 hover:text-foreground"
                )}
              >
                <s.icon className="h-3.5 w-3.5" />
                {s.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-10">
        <div id="exec" className="scroll-mt-20">
          <ExecutiveMonitor
            feeData={managementFeeDebts}
            commonFeeData={commonFeeDebts}
            manpowerData={manpowerRecords}
            contractData={managementContracts}
            complaintData={complaintRecords}
            csatData={csatData.sites}
            portfolioData={sitePortfolio}
          />
        </div>
        <div id="scorecard" className="scroll-mt-20">
          <ProjectScoreSection
            feeData={managementFeeDebts}
            commonFeeData={commonFeeDebts}
            manpowerData={manpowerRecords}
            contractData={managementContracts}
            complaintData={computeComplaintSummary(complaintRecords)}
            csatData={csatData.sites}
          />
        </div>
        <div id="escrow" className="scroll-mt-20">
          <EscrowSection data={escrowData} />
        </div>
        <div id="complaint" className="scroll-mt-20">
          <ComplaintSection data={complaintRecords} />
        </div>
        <div id="csat" className="scroll-mt-20">
          <CsatSection data={csatData} />
        </div>
        <div id="fees" className="scroll-mt-20">
          <ManagementFeeSection data={managementFeeDebts} />
        </div>
        <div id="common" className="scroll-mt-20">
          <CommonFeeSection data={commonFeeDebts} />
        </div>
        <div id="manpower" className="scroll-mt-20">
          <ManpowerSection data={manpowerRecords} />
        </div>
        <div id="budget" className="scroll-mt-20">
          <BudgetOverallSection data={budgetOverall} />
        </div>
        <div id="portfolio" className="scroll-mt-20">
          <SitePortfolioSection data={sitePortfolio} />
        </div>
        <div id="contracts" className="scroll-mt-20">
          <ContractsSection data={managementContracts} />
        </div>
      </main>
    </div>
  );
}
