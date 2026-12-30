import React, { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, LogIn, Search, UserCheck } from "lucide-react";
import api from "@/lib/api/api";
import { startImpersonation } from "@/lib/impersonate";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type ImpersonatableUser = {
  id: number;
  name: string;
  email: string;
  role: string;
  subtitle?: string | null;
  is_staff: boolean;
  is_student: boolean;
};

interface ImpersonateUserModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const FILTER_TABS = [
  { key: "all", label: "All" },
  { key: "staff", label: "Staff / Teachers" },
  { key: "student", label: "Students" },
  { key: "parent", label: "Parents" },
] as const;

export function ImpersonateUserModal({ open, onOpenChange }: ImpersonateUserModalProps) {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [type, setType] = useState<"all" | "staff" | "student" | "parent">("all");
  const [switchingId, setSwitchingId] = useState<number | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(t);
  }, [search]);

  const { data: users = [], isLoading } = useQuery<ImpersonatableUser[]>({
    queryKey: ["impersonation-users", type, debouncedSearch],
    queryFn: async () => {
      const res = await api.get("/impersonation/users", {
        params: { type, search: debouncedSearch || undefined },
      });
      return res.data?.data ?? [];
    },
    enabled: open,
  });

  const handleImpersonate = async (u: ImpersonatableUser) => {
    setSwitchingId(u.id);
    try {
      await startImpersonation(u.id, u.name);
    } catch {
      setSwitchingId(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserCheck className="h-5 w-5 text-primary" />
            Login As Staff or Student (Impersonation)
          </DialogTitle>
          <DialogDescription>
            Preview another user&apos;s exact dashboard &amp; permissions without logging out. You can exit back to your Admin account anytime.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {FILTER_TABS.map((tab) => (
              <Button
                key={tab.key}
                type="button"
                size="sm"
                variant={type === tab.key ? "default" : "outline"}
                onClick={() => setType(tab.key)}
                className="h-8 text-xs"
              >
                {tab.label}
              </Button>
            ))}
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, phone, employee ID, or roll no..."
              className="pl-9"
              autoFocus
            />
          </div>

          <div className="max-h-[340px] overflow-y-auto divide-y divide-border/60 rounded-xl border">
            {isLoading ? (
              <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading accounts...
              </div>
            ) : users.length === 0 ? (
              <div className="py-10 text-center text-sm text-muted-foreground">
                No matching active users found.
              </div>
            ) : (
              users.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-muted/30 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-sm text-foreground truncate">{u.name}</span>
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-[10px] capitalize px-1.5 py-0",
                          u.is_staff && "bg-blue-500/10 text-blue-700 border-blue-500/20",
                          u.is_student && "bg-emerald-500/10 text-emerald-700 border-emerald-500/20"
                        )}
                      >
                        {u.role}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {u.subtitle ? `${u.subtitle} • ` : ""}
                      {u.email}
                    </p>
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => handleImpersonate(u)}
                    disabled={switchingId !== null}
                    className="shrink-0 h-8 text-xs"
                  >
                    {switchingId === u.id ? (
                      <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <LogIn className="mr-1.5 h-3.5 w-3.5" />
                    )}
                    Login As
                  </Button>
                </div>
              ))
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
