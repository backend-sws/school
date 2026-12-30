import api from "@/lib/api/api";
import { toast } from "sonner";

export async function startImpersonation(userId: number, label?: string): Promise<void> {
  try {
    const res = await api.post(`/impersonation/${userId}`);
    const redirectUrl = res.data?.data?.redirect_url || "/dashboard";
    toast.success(label ? `Switching view to ${label}...` : "Switching account view...");
    window.location.href = redirectUrl;
  } catch (err: any) {
    const msg = err?.response?.data?.message || err?.message || "Failed to impersonate user.";
    toast.error(msg);
    throw err;
  }
}

export async function leaveImpersonation(): Promise<void> {
  try {
    const res = await api.post("/impersonation/leave");
    const redirectUrl = res.data?.data?.redirect_url || "/dashboard";
    toast.success("Returning to your admin account...");
    window.location.href = redirectUrl;
  } catch (err: any) {
    const msg = err?.response?.data?.message || err?.message || "Failed to leave impersonation.";
    toast.error(msg);
    throw err;
  }
}
