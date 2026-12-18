"use client";

import { LoaderCircle, ShieldCheck, UserRound } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useDashboardSessionReady } from "@/components/dashboard-session-context";
import { DashboardStatusBadge } from "@/components/dashboard-status-badge";
import { fetchDashboardData, mutateDashboardData } from "@/lib/dashboard-api";
import { formatAdminDate, formatAdminStatus, type AdminUser } from "@/lib/admin-dashboard";

const roleFilters = [
  { value: "all", label: "All roles" },
  { value: "user", label: "Buyers" },
  { value: "operator", label: "Operators" },
  { value: "admin", label: "Admins" },
] as const;

function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase() || "U";
}

export function AdminUsers() {
  const sessionReady = useDashboardSessionReady();
  const [role, setRole] = useState<(typeof roleFilters)[number]["value"]>("all");
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!sessionReady) return;
    const controller = new AbortController();
    void fetchDashboardData<{ users: AdminUser[] }>(
      `/admin/users?role=${encodeURIComponent(role)}`,
      controller.signal,
    )
      .then((result) => setUsers(result.users))
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : "Users could not be loaded.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
    return () => controller.abort();
  }, [role, sessionReady]);

  async function setVerification(user: AdminUser) {
    setIsUpdating(user.id);
    try {
      const result = await mutateDashboardData<{ user: AdminUser }>(
        `/admin/users/${encodeURIComponent(user.id)}/verification`,
        "PATCH",
        { isVerified: !user.isVerified },
      );
      setUsers((current) =>
        current.map((item) => (item.id === user.id ? result.user : item)),
      );
      toast.success(`${user.name} ${result.user.isVerified ? "verified" : "unverified"}.`);
    } catch (cause: unknown) {
      toast.error(cause instanceof Error ? cause.message : "Operator verification could not be updated.");
    } finally {
      setIsUpdating(null);
    }
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-semibold text-emerald-700">Account administration</p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-emerald-950">Manage Users</h2>
          <p className="mt-1 text-sm text-stone-500">Review accounts and verify operator farms.</p>
        </div>
        <label className="flex items-center gap-3 text-sm font-semibold text-stone-700">
          Role
          <select
            value={role}
            onChange={(event) => {
              const nextRole = roleFilters.find((filter) => filter.value === event.target.value);
              if (nextRole) {
                setIsLoading(true);
                setError("");
                setRole(nextRole.value);
              }
            }}
            className="h-11 min-w-40 rounded-xl border border-stone-200 bg-white px-3 text-sm font-medium outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/10"
          >
            {roleFilters.map((filter) => <option key={filter.value} value={filter.value}>{filter.label}</option>)}
          </select>
        </label>
      </div>

      {error ? (
        <p role="alert" className="rounded-2xl border border-red-200 bg-white p-5 text-sm text-red-800">{error}</p>
      ) : isLoading ? (
        <div className="flex min-h-52 items-center justify-center rounded-2xl border border-stone-200 bg-white">
          <LoaderCircle aria-hidden="true" size={26} className="animate-spin text-emerald-800" />
        </div>
      ) : users.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-5 py-14 text-center">
          <UserRound aria-hidden="true" size={36} className="mx-auto text-stone-400" />
          <h3 className="mt-3 font-bold text-emerald-950">No users found</h3>
          <p className="mt-1 text-sm text-stone-500">Try another role filter.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
                <tr>
                  <th scope="col" className="px-5 py-4 font-bold">User</th>
                  <th scope="col" className="px-4 py-4 font-bold">Role</th>
                  <th scope="col" className="px-4 py-4 font-bold">District</th>
                  <th scope="col" className="px-4 py-4 font-bold">Joined</th>
                  <th scope="col" className="px-4 py-4 font-bold">Verification</th>
                  <th scope="col" className="px-4 py-4 font-bold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {users.map((user) => (
                  <tr key={user.id}>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        {user.image ? (
                          <Image src={user.image} alt="" width={42} height={42} unoptimized className="size-10 rounded-full object-cover" />
                        ) : (
                          <span className="flex size-10 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-900">
                            {initials(user.name)}
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="truncate font-bold text-stone-900">{user.name}</p>
                          <p className="truncate text-xs text-stone-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-bold text-stone-700">
                        {formatAdminStatus(user.role)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-stone-700">{user.district || "—"}</td>
                    <td className="px-4 py-3.5 text-stone-700">{formatAdminDate(user.joinedAt)}</td>
                    <td className="px-4 py-3.5">
                      {user.role === "operator" ? (
                        <span className="inline-flex items-center gap-1.5">
                          {user.isVerified && <ShieldCheck size={13} aria-hidden="true" />}
                          <DashboardStatusBadge
                            status={user.isVerified ? "active" : "pending"}
                            label={user.isVerified ? "Verified" : "Waiting"}
                          />
                        </span>
                      ) : <span className="text-stone-400">—</span>}
                    </td>
                    <td className="px-4 py-3.5">
                      {user.role === "operator" ? (
                        <button
                          type="button"
                          disabled={isUpdating === user.id}
                          onClick={() => void setVerification(user)}
                          className={`inline-flex min-h-9 min-w-24 items-center justify-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold disabled:opacity-50 ${
                            user.isVerified
                              ? "border-amber-200 text-amber-800 hover:bg-amber-50"
                              : "border-emerald-200 text-emerald-800 hover:bg-emerald-50"
                          }`}
                        >
                          {isUpdating === user.id && <LoaderCircle size={13} className="animate-spin" aria-hidden="true" />}
                          {user.isVerified ? "Unverify" : "Verify"}
                        </button>
                      ) : <span className="text-stone-400">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
