import React, { useState } from "react";
import { usePage } from "@inertiajs/react";
import { AlertTriangle, Loader2, LogOut } from "lucide-react";
import type { SharedData } from "@/types";
import { Button } from "@/components/ui/button";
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
    <div className="shrink-0 bg-amber-500 text-amber-950 px-4 py-2 text-xs sm:text-sm font-medium flex flex-wrap items-center justify-between gap-2 border-b border-amber-600/30 z-50">
      <div className="flex items-center gap-2 min-w-0">
        <AlertTriangle className="h-4 w-4 shrink-0" />
        <span className="truncate">
          <strong>Impersonation Mode:</strong> Viewing as{" "}
          <strong>{impersonation.impersonated_user_name || auth?.user?.name}</strong>
          {impersonation.impersonated_role ? ` (${impersonation.impersonated_role})` : ""}
          {impersonation.impersonator_name ? ` • Signed in from ${impersonation.impersonator_name}` : ""}
        </span>
      </div>

      <Button
        type="button"
        size="sm"
        variant="secondary"
        onClick={handleLeave}
        disabled={exiting}
        className="h-7 px-2.5 text-xs font-semibold bg-amber-950 text-amber-50 hover:bg-amber-900 shrink-0"
      >
        {exiting ? <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" /> : <LogOut className="mr-1.5 h-3.5 w-3.5" />}
        Exit Impersonation
      </Button>
    </div>
  );
}
