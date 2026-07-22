// src/components/admin/users/UserTable.jsx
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
import { MoreHorizontal, UserCog, Shield, ShieldCheck, ShieldOff, Loader2 } from "lucide-react";

const roleColors = {
  ADMIN: "bg-red-100 text-red-700 border-red-200",
  EDITOR: "bg-blue-100 text-blue-700 border-blue-200",
  USER: "bg-green-100 text-green-700 border-green-200",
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

export function UserTable({ users, loading, onRoleChange, onToggleActive }) {
  const [actionLoading, setActionLoading] = useState({});
  const [roleChangeTarget, setRoleChangeTarget] = useState(null);
  const [newRole, setNewRole] = useState("");

  const handleRoleChange = async (userId, role) => {
    setActionLoading((prev) => ({ ...prev, [userId]: true }));
    try {
      await onRoleChange(userId, role);
    } finally {
      setActionLoading((prev) => ({ ...prev, [userId]: false }));
      setRoleChangeTarget(null);
    }
  };

  const handleToggleActive = async (userId, currentStatus) => {
    setActionLoading((prev) => ({ ...prev, [userId]: true }));
    try {
      await onToggleActive(userId, currentStatus);
    } finally {
      setActionLoading((prev) => ({ ...prev, [userId]: false }));
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <div className="text-center py-12 border rounded-lg bg-backgorund-50">
        <div className="text-4xl mb-3">👥</div>
        <p className="text-gray-500">Belum ada pengguna</p>
        <p className="text-sm text-gray-400">Pengguna akan muncul setelah registrasi</p>
      </div>
    );
  }

  return (
    <>
      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-background-50">
              <TableHead className="w-[50px]">#</TableHead>
              <TableHead className="min-w-[150px]">Nama</TableHead>
              <TableHead className="min-w-[120px]">Username</TableHead>
              <TableHead className="min-w-[180px]">Email</TableHead>
              <TableHead className="w-[120px]">Role</TableHead>
              <TableHead className="w-[100px]">Status</TableHead>
              <TableHead className="w-[120px]">Bergabung</TableHead>
              <TableHead className="w-[80px] text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user, index) => {
              const isLoading = actionLoading[user.id];
              const isActive = user.isActive;

              return (
                <TableRow key={user.id} className="">
                  <TableCell className="text-sm text-gray-400">
                    {index + 1}
                  </TableCell>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-xs font-medium">
                        {user.name?.charAt(0) || user.username?.charAt(0) || "U"}
                      </div>
                      {user.name}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">
                    @{user.username}
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">
                    {user.email}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`flex items-center gap-1 w-fit ${
                        roleColors[user.role] || "bg-background-100"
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
                          ? "bg-green-100 text-green-700 hover:bg-green-200"
                          : "bg-red-100 text-red-700 hover:bg-red-200"
                      }
                    >
                      {isActive ? "Aktif" : "Nonaktif"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-gray-500">
                    {user.createdAt
                      ? new Date(user.createdAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : "-"}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          disabled={isLoading}
                        >
                          {isLoading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <MoreHorizontal className="w-4 h-4" />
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