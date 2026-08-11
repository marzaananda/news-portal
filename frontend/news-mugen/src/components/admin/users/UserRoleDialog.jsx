// frontend/news-mugen/src/components/admin/users/UserRoleDialog.jsx
"use client";

import { useState } from "react";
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";

export default function UserRoleDialog({ open, user, onClose, onConfirm }) {
  const [selectedRole, setSelectedRole] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Reset state saat dialog dibuka
  const handleOpenChange = (isOpen) => {
    if (!isOpen) {
      // Reset state saat dialog ditutup
      setSelectedRole("");
      setNote("");
      setError("");
    }
    onClose();
  };

  // Set default role saat user berubah
  useState(() => {
    if (user) {
      setSelectedRole(user.role || "");
    }
  }, [user]);

  const handleConfirm = async () => {
    if (!user) {
      toast.error("User not found");
      return;
    }

    if (!selectedRole) {
      setError("Please select a role");
      return;
    }

    if (selectedRole === user.role) {
      setError(`User is already ${selectedRole}`);
      return;
    }

    setLoading(true);
    setError("");

    try {
      // ✅ Tampilkan notifikasi loading
      toast.loading(`Updating role for ${user.name || user.username}...`, {
        id: "role-update",
      });

      await onConfirm(user.id, selectedRole, note);

      // ✅ Notifikasi sukses
      toast.success(
        `✅ Role updated successfully!\n\n` +
        `User: ${user.name || user.username}\n` +
        `Old Role: ${user.role}\n` +
        `New Role: ${selectedRole}`,
        {
          id: "role-update",
          duration: 5000,
        }
      );

      // Reset dan tutup
      setSelectedRole("");
      setNote("");
      onClose();
    } catch (error) {
      // ✅ Notifikasi error
      toast.error(
        `❌ Failed to update role\n\n` +
        `${error.message || "Something went wrong"}`,
        {
          id: "role-update",
          duration: 5000,
        }
      );
      setError(error.message || "Failed to update role");
    } finally {
      setLoading(false);
    }
  };

  // Role options dengan deskripsi
  const roleOptions = [
    { value: "USER", label: "User", description: "Can read and comment" },
    { value: "EDITOR", label: "Editor", description: "Can create and manage articles" },
    { value: "ADMIN", label: "Admin", description: "Full access to everything" },
  ];

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span>🔄 Change User Role</span>
          </DialogTitle>
          <DialogDescription>
            Change role for <strong className="text-foreground">{user?.name || user?.username}</strong>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Current Role */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Current Role</label>
            <div className="p-3 bg-muted/50 rounded-md border">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{user?.role || "—"}</span>
                {user?.upgradeRequestStatus === "PENDING" && (
                  <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full">
                    Pending Request
                  </span>
                )}
                {user?.upgradeRequestStatus === "APPROVED" && (
                  <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                    Approved
                  </span>
                )}
                {user?.upgradeRequestStatus === "REJECTED" && (
                  <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
                    Rejected
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* New Role */}
          <div className="space-y-2">
            <label className="text-sm font-medium">New Role</label>
            <Select 
              value={selectedRole} 
              onValueChange={(value) => {
                setSelectedRole(value);
                setError("");
              }}
            >
              <SelectTrigger className={error ? "border-red-500" : ""}>
                <SelectValue placeholder="Select new role" />
              </SelectTrigger>
              <SelectContent>
                {roleOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    <div className="flex flex-col">
                      <span>{option.label}</span>
                      <span className="text-xs text-muted-foreground">
                        {option.description}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {error && (
              <div className="flex items-center gap-2 text-sm text-red-500">
                <AlertCircle className="h-4 w-4" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Note */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Note (Optional)</label>
            <Input
              placeholder="Reason for role change..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              disabled={loading}
            />
            {note && (
              <p className="text-xs text-muted-foreground">
                This note will be sent to the user
              </p>
            )}
          </div>

          {/* Info Box */}
          <div className="p-3 bg-blue-50 dark:bg-blue-950/30 rounded-md border border-blue-200 dark:border-blue-800">
            <p className="text-xs text-blue-700 dark:text-blue-300">
              💡 Changing role will immediately update user's permissions.
              {selectedRole && selectedRole !== user?.role && (
                <span className="block mt-1 font-medium">
                  {user?.name || user?.username} will become {selectedRole}
                </span>
              )}
            </p>
          </div>
        </div>

        <DialogFooter className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => {
              setSelectedRole("");
              setNote("");
              setError("");
              onClose();
            }}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={
              !selectedRole || 
              selectedRole === user?.role || 
              loading
            }
            className="min-w-[100px]"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              "Save Changes"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}