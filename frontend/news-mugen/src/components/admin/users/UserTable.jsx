// frontend/news-mugen/src/components/admin/users/UserTable.jsx
"use client";

import { useState } from "react";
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
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MoreHorizontal, UserCog, Shield, ShieldCheck, ShieldOff, Loader2, CheckCircle, XCircle } from "lucide-react";

const roleColors = {
  ADMIN: "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-300",
  EDITOR: "bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300",
  USER: "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-300",
};

const roleIcons = {
  ADMIN: <ShieldCheck className="w-3 h-3" />,
  EDITOR: <Shield className="w-3 h-3" />,
  USER: <ShieldOff className="w-3 h-3" />,
};

const roleLabels = {
  ADMIN: "Admin",
  EDITOR: "Editor",
  USER: "User",
};

const getRequestStatusBadge = (status) => {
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

export default function UserTable({ 
  users, 
  loading, 
  onRoleChange, 
  onToggleActive,
  onApproveRole,
  onRejectRole,
  actionLoading = {},
}) {
  const [roleChangeTarget, setRoleChangeTarget] = useState(null);
  const [newRole, setNewRole] = useState("");
  const [localLoading, setLocalLoading] = useState({});

  const isLoading = (userId) => actionLoading[userId] || localLoading[userId];

  const handleRoleChange = async (userId, role) => {
    setLocalLoading((prev) => ({ ...prev, [userId]: true }));
    try {
      await onRoleChange(userId, role);
    } finally {
      setLocalLoading((prev) => ({ ...prev, [userId]: false }));
      setRoleChangeTarget(null);
    }
  };

  const handleToggleActive = async (userId, currentStatus) => {
    setLocalLoading((prev) => ({ ...prev, [userId]: true }));
    try {
      await onToggleActive(userId, currentStatus);
    } finally {
      setLocalLoading((prev) => ({ ...prev, [userId]: false }));
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="text-center py-12 border rounded-lg bg-muted/20">
        <div className="text-4xl mb-3">👥</div>
        <p className="text-muted-foreground">Belum ada pengguna</p>
        <p className="text-sm text-muted-foreground/60">Pengguna akan muncul setelah registrasi</p>
      </div>
    );
  }

  return (
    <>
      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/30">
              <TableHead className="w-[50px]">#</TableHead>
              <TableHead className="min-w-[150px]">Nama</TableHead>
              <TableHead className="min-w-[120px]">Username</TableHead>
              <TableHead className="min-w-[180px]">Email</TableHead>
              <TableHead className="w-[120px]">Role</TableHead>
              <TableHead className="w-[100px]">Status</TableHead>
              <TableHead className="w-[130px]">Request Status</TableHead>
              <TableHead className="w-[120px]">Bergabung</TableHead>
              <TableHead className="w-[100px] text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user, index) => {
              const isActionLoading = isLoading(user.id);
              const isActive = user.isActive;
              const hasPendingRequest = user.upgradeRequestStatus === "PENDING";

              return (
                <TableRow key={user.id}>
                  <TableCell className="text-sm text-muted-foreground">
                    {index + 1}
                  </TableCell>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-xs font-medium flex-shrink-0">
                        {user.name?.charAt(0) || user.username?.charAt(0) || "U"}
                      </div>
                      {user.name || "—"}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    @{user.username}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {user.email}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`flex items-center gap-1 w-fit ${
                        roleColors[user.role] || "bg-muted"
                      }`}
                    >
                      {roleIcons[user.role]}
                      {roleLabels[user.role] || user.role}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={isActive ? "default" : "secondary"}
                      className={
                        isActive
                          ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                          : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"
                      }
                    >
                      {isActive ? "Aktif" : "Nonaktif"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {getRequestStatusBadge(user.upgradeRequestStatus)}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {user.createdAt
                      ? new Date(user.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : "-"}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      {/* ✅ Approve/Reject - hanya jika pending */}
                      {hasPendingRequest && (
                        <>
                          <Button
                            size="sm"
                            variant="default"
                            className="h-8 gap-1"
                            onClick={() => {
                              const requestedRole = user.requestedRole || "EDITOR";
                              onApproveRole?.(user.id, requestedRole);
                            }}
                            disabled={isActionLoading}
                          >
                            {isActionLoading ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <CheckCircle className="h-3 w-3" />
                            )}
                            <span className="hidden sm:inline">Approve</span>
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            className="h-8 gap-1"
                            onClick={() => onRejectRole?.(user.id)}
                            disabled={isActionLoading}
                          >
                            {isActionLoading ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              <XCircle className="h-3 w-3" />
                            )}
                            <span className="hidden sm:inline">Reject</span>
                          </Button>
                        </>
                      )}

                      {/* ✅ Dropdown untuk actions lainnya */}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            disabled={isActionLoading}
                          >
                            {isActionLoading ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <MoreHorizontal className="h-4 w-4" />
                            )}
                            <span className="sr-only">Open menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-[200px]">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          
                          <DropdownMenuItem
                            onClick={() => {
                              setRoleChangeTarget(user.id);
                              setNewRole(user.role);
                            }}
                            className="flex items-center gap-2 cursor-pointer"
                          >
                            <UserCog className="w-4 h-4" />
                            <span>Ubah Role</span>
                          </DropdownMenuItem>
                          
                          <DropdownMenuItem
                            onClick={() => handleToggleActive(user.id, isActive)}
                            className={`flex items-center gap-2 cursor-pointer ${
                              isActive ? "text-red-600" : "text-green-600"
                            }`}
                          >
                            {isActive ? (
                              <>
                                <ShieldOff className="w-4 h-4" />
                                <span>Nonaktifkan</span>
                              </>
                            ) : (
                              <>
                                <ShieldCheck className="w-4 h-4" />
                                <span>Aktifkan</span>
                              </>
                            )}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Role Change Dialog */}
      <AlertDialog
        open={!!roleChangeTarget}
        onOpenChange={() => setRoleChangeTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Ubah Role Pengguna</AlertDialogTitle>
            <AlertDialogDescription>
              Pilih role baru untuk pengguna ini. Perubahan akan langsung berlaku.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="py-4">
            <Select value={newRole} onValueChange={setNewRole}>
              <SelectTrigger>
                <SelectValue placeholder="Pilih role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USER">User</SelectItem>
                <SelectItem value="EDITOR">Editor</SelectItem>
                <SelectItem value="ADMIN">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (roleChangeTarget && newRole) {
                  handleRoleChange(roleChangeTarget, newRole);
                }
              }}
              disabled={!newRole}
            >
              Simpan
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}