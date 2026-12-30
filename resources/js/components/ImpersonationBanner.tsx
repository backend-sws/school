import React, { useState } from "react";
import { usePage } from "@inertiajs/react";
import { Eye, Loader2, LogOut } from "lucide-react";
import type { SharedData } from "@/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { leaveImpersonation } from "@/lib/impersonate";

export function ImpersonationBanner() {
  const { auth } = usePage<SharedData>().props;
  const impersonation = auth?.impersonation;
  const [exiting, setExiting] = useState(false);

  if (!impersonation?.active) {
    return null;
  }

  const handleLeave = async () => {
    setExiting(true);
    try {
      await leaveImpersonation();
    } catch {
      setExiting(false);
    }
  };

  return (
    <div className="shrink-0 bg-amber-50/90 dark:bg-amber-950/50 text-amber-950 dark:text-amber-100 px-4 sm:px-6 py-1.5 text-xs flex flex-wrap items-center justify-between gap-2 border-b border-amber-300/60 dark:border-amber-800/50 backdrop-blur-md z-50">
      <div className="flex items-center gap-2 min-w-0">
        <span className="flex h-5 w-5 items-center justify-center rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 shrink-0">
          <Eye className="h-3.5 w-3.5" />
        </span>
        <span className="truncate">
          <span className="font-semibold">Viewing as {impersonation.impersonated_user_name || auth?.user?.name}</span>
          {impersonation.impersonated_role && (
            <Badge
              variant="outline"
              className="ml-2 text-[10px] uppercase tracking-wider px-1.5 py-0 border-amber-400/50 bg-amber-500/10 text-amber-800 dark:text-amber-200"
            >
              {impersonation.impersonated_role}
            </Badge>
          )}
          {impersonation.impersonator_name && (
            <span className="hidden sm:inline text-amber-800/75 dark:text-amber-200/75 ml-2">
              • Signed in from {impersonation.impersonator_name}
            </span>
          )}
        </span>
      </div>

      <Button
        type="button"
        size="sm"
        variant="outline"
        onClick={handleLeave}
        disabled={exiting}
        className="h-7 px-2.5 text-[11px] font-semibold border-amber-400/60 bg-background/80 hover:bg-background text-foreground shrink-0 rounded-lg"
      >
        {exiting ? <Loader2 className="mr-1.5 h-3 w-3 animate-spin" /> : <LogOut className="mr-1.5 h-3 w-3" />}
        Exit Impersonation
      </Button>
    </div>
  );
}
