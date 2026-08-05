// frontend/news-mugen/src/app/admin/users/page.js
"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Search, 
  MoreVertical, 
  CheckCircle, 
  XCircle, 
  Loader2,
  RefreshCw,
  Shield,
  UserCog,
  UserCheck,
  UserX,
  Eye,
  Edit2
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const roleColors = {
  ADMIN: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
  EDITOR: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
  USER: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
};

const statusColors = {
  PENDING: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300",
  APPROVED: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
  REJECTED: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
};

export default function AdminUsersPage() {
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
  
  // ✅ Dialog untuk change role
  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedNewRole, setSelectedNewRole] = useState("");
  const [roleNote, setRoleNote] = useState("");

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

  // ✅ APPROVE role request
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
        toast.success(`Role updated to ${newRole} successfully!`);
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

  // ✅ REJECT role request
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
        toast.success("Role request rejected");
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

  // ✅ DIRECT CHANGE ROLE (tanpa pending request)
  const handleDirectRoleChange = async (userId, newRole, note = "") => {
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
            adminNote: note || `Direct role change to ${newRole}`,
          }),
        }
      );

      const data = await res.json();

      if (res.ok && data.success) {
        toast.success(`Role updated to ${newRole} successfully!`);
        fetchUsers();
        setRoleDialogOpen(false);
        setSelectedUser(null);
      } else {
        toast.error(data.message || "Failed to update role");
      }
    } catch (error) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setActionLoading((prev) => ({ ...prev, [userId]: false }));
    }
  };

  // ✅ Open role dialog
  const openRoleDialog = (user) => {
    setSelectedUser(user);
    setSelectedNewRole(user.role);
    setRoleNote("");
    setRoleDialogOpen(true);
  };

  const getStatusBadge = (status) => {
    if (status === "PENDING") {
      return <Badge className="bg-yellow-500 hover:bg-yellow-600">Pending</Badge>;
    } else if (status === "APPROVED") {
      return <Badge className="bg-green-500 hover:bg-green-600">Approved</Badge>;
    } else if (status === "REJECTED") {
      return <Badge className="bg-red-500 hover:bg-red-600">Rejected</Badge>;
    } else {
      return <Badge variant="outline">No Request</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">Users</h1>
          <p className="text-sm text-muted-foreground">
            Manage all users and their roles
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Users</p>
            <p className="text-2xl font-bold">{pagination.total}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Pending Requests</p>
            <p className="text-2xl font-bold">
              {users.filter((u) => u.upgradeRequestStatus === "PENDING").length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Editors</p>
            <p className="text-2xl font-bold">
              {users.filter((u) => u.role === "EDITOR").length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Admins</p>
            <p className="text-2xl font-bold">
              {users.filter((u) => u.role === "ADMIN").length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Table */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search users..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex gap-2">
              <select
                className="px-3 py-2 border rounded-md bg-background"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <option value="all">All Roles</option>
                <option value="USER">User</option>
                <option value="EDITOR">Editor</option>
                <option value="ADMIN">Admin</option>
              </select>
              <Button variant="outline" size="sm" onClick={fetchUsers}>
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Request Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  [...Array(5)].map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                      <TableCell><Skeleton className="h-6 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-6 w-16" /></TableCell>
                      <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                      <TableCell><Skeleton className="h-8 w-20 ml-auto" /></TableCell>
                    </TableRow>
                  ))
                ) : users.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      <p className="text-muted-foreground">No users found</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  users.map((user) => {
                    const isLoading = actionLoading[user.id];
                    const hasPendingRequest = user.upgradeRequestStatus === "PENDING";
                    
                    return (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium">
                          {user.name || "—"}
                        </TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell>
                          <Badge className={roleColors[user.role] || "bg-gray-100"}>
                            {user.role}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant={user.isActive ? "default" : "destructive"}>
                            {user.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(user.upgradeRequestStatus)}
                        </TableCell>
                        <TableCell className="text-right">
                          {/* ✅ Actions - Selalu tersedia */}
                          <div className="flex items-center justify-end gap-1">
                            {/* Approve/Reject - hanya jika pending */}
                            {hasPendingRequest && (
                              <>
                                <Button
                                  size="sm"
                                  variant="default"
                                  className="h-8 gap-1"
                                  onClick={() => {
                                    const requestedRole = user.requestedRole || "EDITOR";
                                    handleApproveRole(user.id, requestedRole);
                                  }}
                                  disabled={isLoading}
                                >
                                  {isLoading ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                  ) : (
                                    <CheckCircle className="h-3 w-3" />
                                  )}
                                  Approve
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  className="h-8 gap-1"
                                  onClick={() => handleRejectRole(user.id)}
                                  disabled={isLoading}
                                >
                                  {isLoading ? (
                                    <Loader2 className="h-3 w-3 animate-spin" />
                                  ) : (
                                    <XCircle className="h-3 w-3" />
                                  )}
                                  Reject
                                </Button>
                              </>
                            )}

                            {/* ✅ Always show Change Role button */}
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 gap-1"
                              onClick={() => openRoleDialog(user)}
                              disabled={isLoading}
                            >
                              <Edit2 className="h-3 w-3" />
                              Change Role
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-between p-4 border-t">
              <p className="text-sm text-muted-foreground">
                Page {pagination.page} of {pagination.pages}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setPagination((p) => ({ ...p, page: p.page - 1 }))
                  }
                  disabled={pagination.page <= 1}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setPagination((p) => ({ ...p, page: p.page + 1 }))
                  }
                  disabled={pagination.page >= pagination.pages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ✅ Dialog Change Role */}
      <Dialog open={roleDialogOpen} onOpenChange={setRoleDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change User Role</DialogTitle>
            <DialogDescription>
              Change role for <strong>{selectedUser?.name || selectedUser?.username}</strong>
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Current Role</label>
              <div className="p-2 bg-muted rounded-md text-sm">
                {selectedUser?.role}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">New Role</label>
              <Select value={selectedNewRole} onValueChange={setSelectedNewRole}>
                <SelectTrigger>
                  <SelectValue placeholder="Select new role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="USER">User</SelectItem>
                  <SelectItem value="EDITOR">Editor</SelectItem>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Note (Optional)</label>
              <Input
                placeholder="Reason for role change..."
                value={roleNote}
                onChange={(e) => setRoleNote(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setRoleDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (selectedUser) {
                  handleDirectRoleChange(
                    selectedUser.id,
                    selectedNewRole,
                    roleNote
                  );
                }
              }}
              disabled={
                !selectedUser ||
                selectedNewRole === selectedUser?.role ||
                actionLoading[selectedUser?.id]
              }
            >
              {actionLoading[selectedUser?.id] ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}