import React, { useEffect, useState } from "react";
import { Head } from "@inertiajs/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api/api";
import { MainPageHeader } from "@/components/shared/page/MainPageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Receipt, Users, FileSpreadsheet } from "lucide-react";
import { useRegisterGuide } from "@/components/GuideProvider";
import { STUDENT_FEES_GUIDE } from "@/constants/guides/studentPortal";
import StudentLedgerDetail from "@/pages/accounts/fee-hub/components/StudentLedgerDetail";
import FamilyFeeLedger from "@/pages/accounts/fee-hub/components/FamilyFeeLedger";
import { Badge } from "@/components/ui/badge";

const AVAILABLE_FEES_BREADCRUMBS = [
  { title: "My Portal", href: "/student-portal/dashboard" },
  { title: "Financial Ledger", href: "/student-portal/fees" },
];

const AvailableFeesIndex = () => {
  useRegisterGuide(STUDENT_FEES_GUIDE);
  const queryClient = useQueryClient();

  const { data: familyRes } = useQuery({
    queryKey: ["family-fee-ledger", "portal"],
    queryFn: () => api.get("/student/family-ledger"),
  });

  const children: any[] = familyRes?.data?.data?.children ?? familyRes?.data?.children ?? [];
  const childrenCount = Number(familyRes?.data?.data?.summary?.children_count ?? familyRes?.data?.summary?.children_count ?? (children.length || 1));
  const [activeTab, setActiveTab] = useState<"family" | "individual">("family");
  const [selectedChildId, setSelectedChildId] = useState<number | undefined>(undefined);
  const [hasAutoSwitched, setHasAutoSwitched] = useState(false);

  useEffect(() => {
    if (!hasAutoSwitched && familyRes) {
      setHasAutoSwitched(true);
      if (children.length > 0 && !selectedChildId) {
        setSelectedChildId(children[0].id);
      }
    }
  }, [familyRes, children, selectedChildId, hasAutoSwitched]);

  const handleOpenStudentMatrix = async (studentId: number) => {
    setSelectedChildId(studentId);
    try {
      await api.post("/communications/active-student", { user_id: studentId });
    } catch {
      // Allowed when matched via family/father_mobile as well
    }
    queryClient.invalidateQueries({ queryKey: ["student-ledger-matrix"] });
    setActiveTab("individual");
  };

  return (
    <>
      <Head title="Financial Ledger" />
      <div className="p-4 sm:p-6 space-y-6">
        <MainPageHeader
          id="student-fees-header"
          breadcrumbs={AVAILABLE_FEES_BREADCRUMBS}
          icon={Receipt}
          title={childrenCount > 1 ? "Family & Student Fee Ledger" : "My Financial Ledger"}
          subtitle={
            childrenCount > 1
              ? "View all your children's pending fees together and pay in one combined transaction."
              : "View your complete fee matrix, dues, and payment history in one place."
          }
        />

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "family" | "individual")} className="space-y-6">
          <TabsList className="h-auto p-1 bg-muted/50 border border-border/50 rounded-xl inline-flex gap-1">
            <TabsTrigger value="family" className="gap-1.5 font-semibold rounded-lg">
              <Users className="size-3.5 text-primary" />
              {childrenCount > 1 ? "All Children (Combined Pay)" : "Quick Fee Pay"}
              {childrenCount > 1 && (
                <Badge variant="secondary" className="ml-1 px-1.5 py-0 text-[10px] font-bold h-4">
                  {childrenCount}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="individual" className="gap-1.5 font-semibold rounded-lg">
              <FileSpreadsheet className="size-3.5" />
              12-Month Detailed Matrix
            </TabsTrigger>
          </TabsList>

          <TabsContent value="family" className="m-0 border-none p-0 outline-none">
            <FamilyFeeLedger
              isStudentPortal={true}
              onOpenStudentLedger={handleOpenStudentMatrix}
            />
          </TabsContent>

          <TabsContent value="individual" className="m-0 border-none p-0 outline-none space-y-4">
            {children.length > 1 && (
              <div className="flex flex-wrap items-center gap-2 p-3 rounded-xl border bg-muted/20">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider mr-1">
                  Select Child:
                </span>
                {children.map((c: any) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleOpenStudentMatrix(c.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                      Number(selectedChildId) === Number(c.id)
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-background text-foreground border-border hover:bg-muted"
                    }`}
                  >
                    {c.name} ({[c.class_name, c.section].filter(Boolean).join(" - ")})
                  </button>
                ))}
              </div>
            )}
            <StudentLedgerDetail isStudentPortal={true} studentId={selectedChildId} />
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
};

export default AvailableFeesIndex;
