import React, { useState, useEffect } from "react";
import { Head } from "@inertiajs/react";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api/api";
import StudentApi from "@/lib/api/studentApi";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
    Users,
    Search,
    ChevronRight,
    Phone,
    IndianRupee,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/shared/page/PageContainer";
import Each from "@/components/Each";
import StudentLedgerDetail from "./components/StudentLedgerDetail";
import FamilyFeeLedger from "./components/FamilyFeeLedger";
import { formatCurrency } from "@/constants/accounts/ledgerDetailConfig";

export default function StudentLedgers() {
    const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);
    const [familyAnchorId, setFamilyAnchorId] = useState<number | null>(null);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const famId = params.get("family");
        const studentId = params.get("student");
        if (famId) {
            setFamilyAnchorId(parseInt(famId, 10));
        } else if (studentId) {
            setSelectedStudentId(parseInt(studentId, 10));
        }
    }, []);

    const { data: studentsRes, isLoading: searching } = useQuery({
        queryKey: ["student-search", searchTerm],
        queryFn: () => StudentApi.getStudentList({ search: searchTerm }),
        enabled: searchTerm.length > 2,
    });
    const studentsList = studentsRes?.data?.data || [];

    const { data: familiesRes, isLoading: searchingFamilies } = useQuery({
        queryKey: ["family-search", searchTerm],
        queryFn: () => api.get("/fees/ledger/families", { params: { search: searchTerm } }),
        enabled: searchTerm.length > 2,
    });
    const familiesList: any[] = familiesRes?.data?.data?.families || familiesRes?.data?.families || [];
    const multiChildFamilies = familiesList.filter((f: any) => (f.children_count || 0) > 1);

    return (
        <>
            <Head title="Student Ledgers - Fee Hub" />

            <PageContainer maxWidth="6xl">

                {familyAnchorId ? (
                    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <FamilyFeeLedger
                            anchorStudentId={familyAnchorId}
                            onOpenStudentLedger={(cid) => {
                                setFamilyAnchorId(null);
                                setSelectedStudentId(cid);
                            }}
                            onBack={() => {
                                const params = new URLSearchParams(window.location.search);
                                if (params.has("family")) {
                                    window.history.back();
                                } else {
                                    setFamilyAnchorId(null);
                                }
                            }}
                        />
                    </div>
                ) : selectedStudentId ? (
                    <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                        <StudentLedgerDetail
                            studentId={selectedStudentId}
                            onSelectSibling={(cid) => setSelectedStudentId(cid)}
                            onOpenFamilyLedger={(cid) => {
                                setSelectedStudentId(null);
                                setFamilyAnchorId(cid);
                            }}
                            onBack={() => {
                                const params = new URLSearchParams(window.location.search);
                                if (params.has("student")) {
                                    window.history.back();
                                } else {
                                    setSelectedStudentId(null);
                                }
                            }}
                        />
                    </div>
                ) : (
                    <div className="space-y-8 animate-in fade-in duration-500">
                        {/* Search Focus Area */}
                        <div className="flex flex-col items-center justify-center py-10 px-4 text-center space-y-6">
                            <div className="size-20 bg-primary/10 rounded-[32px] flex items-center justify-center text-primary border border-primary/20">
                                <Search className="size-10" />
                            </div>
                            <div className="space-y-2 max-w-lg">
                                <h2 className="text-2xl font-black tracking-tight">Search Student or Family Records</h2>
                                <p className="text-muted-foreground text-sm font-medium">
                                    Enter Student Name, Roll/Reg No, Father Name, or Father Mobile to open an individual ledger or combined sibling family ledger.
                                </p>
                            </div>
                            <div className="w-full max-w-xl relative">
                                <Search className="absolute left-6 top-1/2 -translate-y-1/2 size-6 text-muted-foreground/40" />
                                <Input
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="e.g. Rahul Kumar, Father Mobile (98765...), or REG-001"
                                    className="h-20 pl-16 pr-8 text-lg font-bold rounded-[24px] border-none shadow-sm focus-visible:ring-primary/20 bg-background border"
                                />
                                {(searching || searchingFamilies) && (
                                    <div className="absolute right-6 top-1/2 -translate-y-1/2">
                                        <div className="size-5 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Matched Sibling Family Groups */}
                        {multiChildFamilies.length > 0 && (
                            <div className="space-y-3">
                                <div className="flex items-center gap-2 px-1">
                                    <Users className="size-4 text-primary" />
                                    <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground">
                                        Matched Families (Multiple Children — Pay Together)
                                    </h3>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {multiChildFamilies.map((fam: any) => (
                                        <Card
                                            key={`fam-${fam.anchor_student_id}`}
                                            onClick={() => setFamilyAnchorId(fam.anchor_student_id)}
                                            className="group cursor-pointer border-primary/30 bg-primary/[0.02] hover:border-primary transition-all shadow-sm rounded-2xl overflow-hidden hover:shadow-md"
                                        >
                                            <CardContent className="p-5 space-y-3">
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="flex items-center gap-3">
                                                        <div className="size-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                                            <Users className="size-5" />
                                                        </div>
                                                        <div>
                                                            <div className="flex items-center gap-2">
                                                                <p className="font-extrabold text-base">{fam.parent?.name || "Parent / Family"}</p>
                                                                <Badge className="text-[10px] font-bold">{fam.children_count} Children</Badge>
                                                            </div>
                                                            {fam.parent?.mobile && (
                                                                <p className="text-xs text-muted-foreground inline-flex items-center gap-1 mt-0.5">
                                                                    <Phone className="size-3" /> {fam.parent.mobile}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="text-right shrink-0">
                                                        <p className="text-[10px] font-bold uppercase text-muted-foreground">Combined Due</p>
                                                        <p className="text-base font-black text-rose-600 tabular-nums">
                                                            {formatCurrency(fam.total_pending || 0)}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex flex-wrap gap-1.5">
                                                    {(fam.children || []).map((c: any) => (
                                                        <Badge key={c.id} variant="secondary" className="text-[11px] font-semibold">
                                                            {c.name} ({c.class_name})
                                                        </Badge>
                                                    ))}
                                                </div>

                                                <div className="flex items-center justify-end">
                                                    <Button size="sm" variant="outline" className="rounded-xl text-xs font-bold gap-1.5 border-primary/30 text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                                                        <IndianRupee className="size-3.5" />
                                                        Open Combined Family Ledger
                                                        <ChevronRight className="size-3.5" />
                                                    </Button>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Individual Student Search Results */}
                        {studentsList.length > 0 && (
                            <div className="space-y-3">
                                {multiChildFamilies.length > 0 && (
                                    <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground px-1">
                                        Individual Students
                                    </h3>
                                )}
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    <Each
                                        of={studentsList}
                                        keyExtractor={(student: any) => String(student.id)}
                                        render={(student: any) => (
                                            <Card
                                                key={student.id}
                                                onClick={() => setSelectedStudentId(student.id)}
                                                className="group cursor-pointer hover:border-primary/50 transition-all border shadow-sm rounded-2xl overflow-hidden hover:shadow-md"
                                            >
                                                <CardContent className="p-0">
                                                    <div className="p-6 flex items-center justify-between">
                                                        <div className="flex items-center gap-4">
                                                            <div className="size-12 bg-muted rounded-xl flex items-center justify-center font-bold text-lg text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                                                                {student.name.charAt(0)}
                                                            </div>
                                                            <div className="space-y-0.5">
                                                                <p className="font-bold tracking-tight">{student.name}</p>
                                                                <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">
                                                                    {[
                                                                        (student.student_id || student.student_profile?.student_id) ? `ID: ${student.student_id || student.student_profile?.student_id}` : null,
                                                                        (student.student_profile?.reg_no || student.reg_no) ? `Reg: ${student.student_profile?.reg_no || student.reg_no}` : null,
                                                                        student.roll_no ? `Roll: ${student.roll_no}` : null,
                                                                        student.lms_class?.name || student.student_profile?.stream?.name || "No Class"
                                                                    ].filter(Boolean).join(" • ")}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <div className="size-8 rounded-full border flex items-center justify-center opacity-0 group-hover:opacity-100 group-hover:bg-primary group-hover:border-primary group-hover:text-white transition-all -translate-x-2 group-hover:translate-x-0">
                                                            <ChevronRight className="size-4" />
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        )}
                                    />
                                </div>
                            </div>
                        )}

                        {searchTerm.length > 2 && studentsList.length === 0 && familiesList.length === 0 && !searching && !searchingFamilies && (
                            <div className="text-center py-12 space-y-3 opacity-40">
                                <Search className="size-12 mx-auto" />
                                <p className="text-sm font-black uppercase tracking-widest">No matching students or families found</p>
                            </div>
                        )}
                    </div>
                )}
            </PageContainer>
        </>
    );
}

StudentLedgers.layoutProps = () => {
    const params = new URLSearchParams(typeof window !== "undefined" ? window.location.search : "");
    const studentId = params.get("student");
    if (studentId) {
        return {
            backHref: `/students/manage/${studentId}`,
            backLabel: "Back to Student Profile",
        };
    }
    return {
        backHref: "/accounts/fee-hub",
        backLabel: "Back to Fee Hub",
    };
};
