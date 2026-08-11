// frontend/news-mugen/src/components/admin/users/UsersView.jsx
"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

import UsersHeader from "./UsersHeader";
import UsersStats from "./UsersStats";
import UsersFilters from "./UsersFilters";
import UserTable from "./UserTable";
import UsersPagination from "./UsersPagination";
import UserRoleDialog from "./UserRoleDialog";
import UserToggleDialog from "./UserToggleDialog";
import UserDeleteDialog from "./UserDeleteDialog";

export default function UsersView() {
    const { token } = useAuth();

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("all");
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 10,
        total: 0,
        pages: 0,
    });
    const [actionLoading, setActionLoading] = useState({});

    // Dialog states
    const [roleDialog, setRoleDialog] = useState({ open: false, user: null });
    const [toggleDialog, setToggleDialog] = useState({ open: false, user: null });
    const [deleteDialog, setDeleteDialog] = useState({ open: false, user: null });

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                page: pagination.page,
                limit: pagination.limit,
                ...(search && { search }),
                ...(roleFilter !== "all" && { role: roleFilter }),
            });

            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/users?${params}`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                }
            );

            if (res.status === 401) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                window.location.href = "/login";
                return;
            }

            if (!res.ok) throw new Error("Failed to fetch users");

            const data = await res.json();
            setUsers(data.data || []);
            if (data.meta) {
                setPagination({
                    page: data.meta.page,
                    limit: data.meta.limit,
                    total: data.meta.total,
                    pages: data.meta.pages,
                });
            }
        } catch (error) {
            console.error("Failed to fetch users:", error);
            toast.error("Failed to load users");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, [pagination.page, pagination.limit, search, roleFilter]);

    // ============ HANDLERS ============

    const handleApproveRole = async (userId, newRole, adminNote = "") => {
        const user = users.find((u) => u.id === userId);
        if (!user) {
            toast.error("User not found");
            return;
        }

        if (user.upgradeRequestStatus !== "PENDING") {
            toast.warning(`User does not have a pending role request. Current status: ${user.upgradeRequestStatus || 'No request'}`);
            return;
        }

        setActionLoading((prev) => ({ ...prev, [userId]: true }));

        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/users/${userId}/role`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        role: newRole,
                        approved: true,
                        adminNote: adminNote || `Approved role change to ${newRole}`,
                    }),
                }
            );

            const data = await res.json();

            if (res.ok && data.success) {
                // ✅ Notifikasi sukses
                toast.success(
                    `✅ Role request approved!\n\n` +
                    `${user.name || user.username} is now ${newRole}`,
                    {
                        duration: 5000,
                    }
                );
                fetchUsers();
            } else {
                toast.error(data.message || "Failed to update role");
            }
        } catch (error) {
            toast.error(error.message || "Something went wrong");
        } finally {
            setActionLoading((prev) => ({ ...prev, [userId]: false }));
        }
    };

    const handleRejectRole = async (userId, adminNote = "") => {
        const user = users.find((u) => u.id === userId);
        if (!user) {
            toast.error("User not found");
            return;
        }

        if (user.upgradeRequestStatus !== "PENDING") {
            toast.warning(`User does not have a pending role request. Current status: ${user.upgradeRequestStatus || 'No request'}`);
            return;
        }

        setActionLoading((prev) => ({ ...prev, [userId]: true }));

        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/users/${userId}/role`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        role: user.role || "USER",
                        approved: false,
                        adminNote: adminNote || "Role request rejected",
                    }),
                }
            );

            const data = await res.json();

            if (res.ok && data.success) {
                // ✅ Notifikasi sukses
                toast.warning(
                    `❌ Role request rejected\n\n` +
                    `${user.name || user.username} role request has been rejected`,
                    {
                        duration: 5000,
                    }
                );
                fetchUsers();
            } else {
                toast.error(data.message || "Failed to reject role");
            }
        } catch (error) {
            toast.error(error.message || "Something went wrong");
        } finally {
            setActionLoading((prev) => ({ ...prev, [userId]: false }));
        }
    };

    const handleDirectRoleChange = async (userId, newRole, note = "") => {
        setActionLoading((prev) => ({ ...prev, [userId]: true }));

        try {
            const user = users.find((u) => u.id === userId);

            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/users/${userId}/role`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        role: newRole,
                        approved: true,
                        adminNote: note || `Direct role change to ${newRole}`,
                    }),
                }
            );

            const data = await res.json();

            if (res.ok && data.success) {
                // ✅ Notifikasi sukses (ini akan di-handle di dialog juga)
                toast.success(`✅ ${user?.name || user?.username} role updated to ${newRole}!`, {
                    duration: 4000,
                });
                fetchUsers();
                setRoleDialog({ open: false, user: null });
            } else {
                // ✅ Notifikasi error
                toast.error(data.message || "Failed to update role", {
                    duration: 4000,
                });
            }
        } catch (error) {
            toast.error(error.message || "Something went wrong", {
                duration: 4000,
            });
        } finally {
            setActionLoading((prev) => ({ ...prev, [userId]: false }));
        }
    };


    const handleToggleActive = async (userId, currentStatus) => {
        const user = users.find((u) => u.id === userId);
        if (!user) {
            toast.error("User not found");
            return;
        }

        setActionLoading((prev) => ({ ...prev, [userId]: true }));

        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/users/${userId}/toggle-active`,
                {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await res.json();

            if (res.ok && data.success) {
                // ✅ Toast dengan pesan lengkap
                if (currentStatus) {
                    toast.warning(`⛔ ${user.name || user.username} telah dinonaktifkan.`);
                } else {
                    toast.success(`✅ ${user.name || user.username} telah diaktifkan kembali.`);
                }
                fetchUsers();
                setToggleDialog({ open: false, user: null });
            } else {
                toast.error(data.message || "Failed to toggle user status");
            }
        } catch (error) {
            toast.error(error.message || "Something went wrong");
        } finally {
            setActionLoading((prev) => ({ ...prev, [userId]: false }));
        }
    };

    const handleDeleteUser = async (userId) => {
        const user = users.find((u) => u.id === userId);
        if (!user) {
            toast.error("User not found");
            return;
        }

        setActionLoading((prev) => ({ ...prev, [userId]: true }));

        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/users/${userId}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await res.json();

            if (res.ok && data.success) {
                // ✅ Toast dengan pesan lengkap
                toast.success(`🗑️ ${user.name || user.username} berhasil dihapus.`);
                fetchUsers();
                setDeleteDialog({ open: false, user: null });
            } else {
                toast.error(data.message || "Failed to delete user");
            }
        } catch (error) {
            toast.error(error.message || "Something went wrong");
        } finally {
            setActionLoading((prev) => ({ ...prev, [userId]: false }));
        }
    };

    // Dialog open handlers
    const openRoleDialog = (user) => setRoleDialog({ open: true, user });
    const openToggleDialog = (user) => setToggleDialog({ open: true, user });
    const openDeleteDialog = (user) => setDeleteDialog({ open: true, user });

    return (
        <div className="space-y-6">
            <UsersHeader />

            <UsersStats users={users} total={pagination.total} />

            <div className="bg-background rounded-lg border overflow-hidden">
                <UsersFilters
                    search={search}
                    onSearchChange={setSearch}
                    roleFilter={roleFilter}
                    onRoleFilterChange={setRoleFilter}
                    onRefresh={fetchUsers}
                />

                <UserTable
                    users={users}
                    loading={loading}
                    actionLoading={actionLoading}
                    onApproveRole={handleApproveRole}
                    onRejectRole={handleRejectRole}
                    onRoleChange={handleDirectRoleChange}        
                    onToggleActive={handleToggleActive}
                    onOpenRoleDialog={openRoleDialog}
                    onOpenToggleDialog={openToggleDialog}
                    onOpenDeleteDialog={openDeleteDialog}
                />

                <UsersPagination
                    pagination={pagination}
                    onPageChange={(page) => setPagination((p) => ({ ...p, page }))}
                />
            </div>

            {/* Dialogs */}
            <UserRoleDialog
                open={roleDialog.open}
                user={roleDialog.user}
                onClose={() => setRoleDialog({ open: false, user: null })}
                onConfirm={handleDirectRoleChange}
            />

            <UserToggleDialog
                open={toggleDialog.open}
                user={toggleDialog.user}
                onClose={() => setToggleDialog({ open: false, user: null })}
                onConfirm={handleToggleActive}
            />

            <UserDeleteDialog
                open={deleteDialog.open}
                user={deleteDialog.user}
                onClose={() => setDeleteDialog({ open: false, user: null })}
                onConfirm={handleDeleteUser}
            />
        </div>
    );
}