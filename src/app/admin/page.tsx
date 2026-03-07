"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { useAuth } from "@/lib/auth-context";
import { useApp } from "@/lib/app-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import {
  UserPlus,
  Trash2,
  Pencil,
  Loader2,
  Key,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface AuthUserInfo {
  id: string;
  caregiver_id: string;
  email: string;
  role: string;
  created_at: string;
  updated_at: string;
}

export default function AdminPage() {
  const { user, isAdmin } = useAuth();
  const { state } = useApp();
  const router = useRouter();
  const [authUsers, setAuthUsers] = useState<AuthUserInfo[]>([]);
  const [loading, setLoading] = useState(true);

  // Create account form state
  const [createOpen, setCreateOpen] = useState(false);
  const [createCaregiverId, setCreateCaregiverId] = useState("");
  const [createPassword, setCreatePassword] = useState("");
  const [createRole, setCreateRole] = useState<"admin" | "caregiver">("caregiver");
  const [creating, setCreating] = useState(false);

  // Edit form state
  const [editOpen, setEditOpen] = useState(false);
  const [editUser, setEditUser] = useState<AuthUserInfo | null>(null);
  const [editPassword, setEditPassword] = useState("");
  const [editRole, setEditRole] = useState<"admin" | "caregiver">("caregiver");
  const [editing, setEditing] = useState(false);

  // Redirect non-admin
  useEffect(() => {
    if (!isAdmin && !loading) {
      router.replace("/");
    }
  }, [isAdmin, loading, router]);

  const fetchAuthUsers = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/caregivers");
      if (res.ok) {
        const data = await res.json();
        setAuthUsers(data.authUsers || []);
      }
    } catch {
      toast.error("Failed to load accounts");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAuthUsers();
  }, [fetchAuthUsers]);

  // Caregivers that don't have accounts yet
  const unlinkedCaregivers = state.caregivers.filter(
    (cg) => !authUsers.some((au) => au.caregiver_id === cg.id)
  );

  async function handleCreate() {
    if (!createCaregiverId || !createPassword) {
      toast.error("Please select a caregiver and set a password");
      return;
    }
    if (createPassword.length < 4) {
      toast.error("Password must be at least 4 characters");
      return;
    }
    setCreating(true);
    try {
      const res = await fetch("/api/admin/caregivers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caregiver_id: createCaregiverId,
          password: createPassword,
          role: createRole,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to create account");
      } else {
        const cg = state.caregivers.find((c) => c.id === createCaregiverId);
        toast.success(`Account created for ${cg?.name || "caregiver"}`);
        setCreateOpen(false);
        setCreateCaregiverId("");
        setCreatePassword("");
        setCreateRole("caregiver");
        fetchAuthUsers();
      }
    } catch {
      toast.error("Network error");
    } finally {
      setCreating(false);
    }
  }

  function openEdit(au: AuthUserInfo) {
    setEditUser(au);
    setEditPassword("");
    setEditRole(au.role as "admin" | "caregiver");
    setEditOpen(true);
  }

  async function handleEdit() {
    if (!editUser) return;
    setEditing(true);
    try {
      const body: Record<string, string> = {};
      if (editPassword) body.password = editPassword;
      if (editRole !== editUser.role) body.role = editRole;

      if (Object.keys(body).length === 0) {
        toast.info("No changes to save");
        setEditOpen(false);
        setEditing(false);
        return;
      }

      const res = await fetch(`/api/admin/caregivers/${editUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to update");
      } else {
        toast.success("Account updated");
        setEditOpen(false);
        fetchAuthUsers();
      }
    } catch {
      toast.error("Network error");
    } finally {
      setEditing(false);
    }
  }

  async function handleDelete(au: AuthUserInfo) {
    const caregiver = state.caregivers.find((c) => c.id === au.caregiver_id);
    if (!confirm(`Remove login for ${caregiver?.name || "this caregiver"}? Their care data stays.`)) return;

    try {
      const res = await fetch(`/api/admin/caregivers/${au.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Failed to delete");
      } else {
        toast.success("Account removed");
        fetchAuthUsers();
      }
    } catch {
      toast.error("Network error");
    }
  }

  if (!isAdmin) return null;

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold">Admin Panel</h1>
            <p className="text-sm text-muted-foreground">
              Manage care team login accounts
            </p>
          </div>
          <Dialog open={createOpen} onOpenChange={setCreateOpen}>
            <DialogTrigger render={<Button size="sm" disabled={unlinkedCaregivers.length === 0} />}>
              <UserPlus className="mr-2 h-4 w-4" />
              Add Account
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Create Login</DialogTitle>
                <DialogDescription>
                  Set up a password so this caregiver can sign in.
                </DialogDescription>
              </DialogHeader>

              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label>Caregiver</Label>
                  <div className="flex flex-col gap-2">
                    {unlinkedCaregivers.map((cg) => (
                      <button
                        key={cg.id}
                        type="button"
                        onClick={() => setCreateCaregiverId(cg.id)}
                        className={cn(
                          "flex items-center gap-3 rounded-xl border-2 px-3 py-3 text-left transition-all",
                          createCaregiverId === cg.id
                            ? "border-[#0F766E] bg-[#F0FDFA]"
                            : "border-transparent bg-muted/30 hover:bg-muted/60"
                        )}
                      >
                        <div
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
                          style={{ backgroundColor: cg.color }}
                        >
                          {cg.initials}
                        </div>
                        <span className="text-sm font-medium">{cg.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="create-password">Password</Label>
                  <Input
                    id="create-password"
                    type="password"
                    value={createPassword}
                    onChange={(e) => setCreatePassword(e.target.value)}
                    placeholder="At least 4 characters"
                    className="h-11 rounded-xl"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label>Role</Label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setCreateRole("caregiver")}
                      className={cn(
                        "flex-1 rounded-xl border-2 px-3 py-2 text-sm font-medium transition-all",
                        createRole === "caregiver"
                          ? "border-[#0F766E] bg-[#F0FDFA] text-[#0F766E]"
                          : "border-transparent bg-muted/30 hover:bg-muted/60"
                      )}
                    >
                      Caregiver
                    </button>
                    <button
                      type="button"
                      onClick={() => setCreateRole("admin")}
                      className={cn(
                        "flex-1 rounded-xl border-2 px-3 py-2 text-sm font-medium transition-all",
                        createRole === "admin"
                          ? "border-violet-500 bg-violet-50 text-violet-700"
                          : "border-transparent bg-muted/30 hover:bg-muted/60"
                      )}
                    >
                      Admin
                    </button>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button onClick={handleCreate} disabled={creating} className="rounded-xl">
                  {creating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Create Account"
                  )}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Accounts list */}
        <div className="space-y-1">
          <h2 className="px-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Team Accounts
          </h2>
          <div className="rounded-xl border bg-card">
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : authUsers.length === 0 ? (
              <div className="py-8 text-center text-sm text-muted-foreground">
                No accounts created yet.
              </div>
            ) : (
              authUsers.map((au, i) => {
                const caregiver = state.caregivers.find((c) => c.id === au.caregiver_id);
                const isYou = au.id === user?.id;
                return (
                  <div key={au.id}>
                    {i > 0 && <Separator />}
                    <div className="flex items-center gap-3 px-3 py-3">
                      <div
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
                        style={{ backgroundColor: caregiver?.color || "#6B7280" }}
                      >
                        {caregiver?.initials || "?"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium truncate">
                            {caregiver?.name || "Unknown"}
                          </span>
                          {isYou && (
                            <span className="text-[10px] font-semibold text-[#0F766E] bg-[#F0FDFA] px-1.5 py-0.5 rounded">
                              You
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>{caregiver?.role}</span>
                          <span className={cn(
                            "px-1.5 py-0.5 rounded text-[10px] font-semibold",
                            au.role === "admin"
                              ? "bg-violet-50 text-violet-700"
                              : "bg-muted text-muted-foreground"
                          )}>
                            {au.role}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(au)}
                          className="rounded-lg p-2 hover:bg-muted transition-colors"
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4 text-muted-foreground" />
                        </button>
                        {!isYou && (
                          <button
                            type="button"
                            onClick={() => handleDelete(au)}
                            className="rounded-lg p-2 hover:bg-red-50 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Unlinked caregivers */}
        {unlinkedCaregivers.length > 0 && (
          <div className="space-y-1">
            <h2 className="px-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              No Account Yet
            </h2>
            <div className="rounded-xl border bg-card">
              {unlinkedCaregivers.map((cg, i) => (
                <div key={cg.id}>
                  {i > 0 && <Separator />}
                  <div className="flex items-center gap-3 px-3 py-3">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
                      style={{ backgroundColor: cg.color }}
                    >
                      {cg.initials}
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">{cg.name}</div>
                      <div className="text-xs text-muted-foreground">{cg.role}</div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-xl"
                      onClick={() => {
                        setCreateCaregiverId(cg.id);
                        setCreateOpen(true);
                      }}
                    >
                      <Key className="mr-1 h-3 w-3" />
                      Add Login
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Account</DialogTitle>
            <DialogDescription>
              Update settings for {state.caregivers.find(c => c.id === editUser?.caregiver_id)?.name || "caregiver"}.
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="edit-password">New Password</Label>
              <Input
                id="edit-password"
                type="password"
                value={editPassword}
                onChange={(e) => setEditPassword(e.target.value)}
                placeholder="Leave blank to keep current"
                className="h-11 rounded-xl"
              />
            </div>

            {editUser?.id !== user?.id && (
              <div className="flex flex-col gap-1.5">
                <Label>Role</Label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setEditRole("caregiver")}
                    className={cn(
                      "flex-1 rounded-xl border-2 px-3 py-2 text-sm font-medium transition-all",
                      editRole === "caregiver"
                        ? "border-[#0F766E] bg-[#F0FDFA] text-[#0F766E]"
                        : "border-transparent bg-muted/30 hover:bg-muted/60"
                    )}
                  >
                    Caregiver
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditRole("admin")}
                    className={cn(
                      "flex-1 rounded-xl border-2 px-3 py-2 text-sm font-medium transition-all",
                      editRole === "admin"
                        ? "border-violet-500 bg-violet-50 text-violet-700"
                        : "border-transparent bg-muted/30 hover:bg-muted/60"
                    )}
                  >
                    Admin
                  </button>
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button onClick={handleEdit} disabled={editing} className="rounded-xl">
              {editing ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
