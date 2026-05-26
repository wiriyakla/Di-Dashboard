import { DashboardShell } from "@/components/dashboard-shell";
import {
  getManagementFeeDebts,
  getCommonFeeDebts,
  getManpowerRecords,
  getSitePortfolio,
  getManagementContracts,
  getEscrowData,
  getComplaints,
  getCsatData,
  getBudgetOverall,
} from "@/lib/queries";

export const revalidate = 60;

export default async function Home() {
  const [
    managementFeeDebts,
    commonFeeDebts,
    manpowerRecords,
    sitePortfolio,
    managementContracts,
    escrowData,
    complaintRecords,
    csatData,
    budgetOverall,
  ] = await Promise.all([
    getManagementFeeDebts(),
    getCommonFeeDebts(),
    getManpowerRecords(),
    getSitePortfolio(),
    getManagementContracts(),
    getEscrowData(),
    getComplaints(),
    getCsatData(),
    getBudgetOverall(),
  ]);

  return (
    <DashboardShell
      managementFeeDebts={managementFeeDebts}
      commonFeeDebts={commonFeeDebts}
      manpowerRecords={manpowerRecords}
      sitePortfolio={sitePortfolio}
      managementContracts={managementContracts}
      escrowData={escrowData}
      complaintRecords={complaintRecords}
      csatData={csatData}
      budgetOverall={budgetOverall}
    />
  );
}
