// frontend/news-mugen/src/components/admin/users/UserToggleDialog.jsx
"use client";

import { useState } from "react";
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

export default function UserToggleDialog({ open, user, onClose, onConfirm }) {
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    if (!user) return;
    setLoading(true);
    await onConfirm(user.id, user.isActive);
    setLoading(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {user?.isActive ? "Deactivate User" : "Activate User"}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {user?.isActive ? (
              <>
                Are you sure you want to deactivate <strong>{user?.name || user?.username}</strong>?
                <br />
                This user will not be able to login until reactivated.
              </>
            ) : (
              <>
                Are you sure you want to activate <strong>{user?.name || user?.username}</strong>?
                <br />
                This user will be able to login again.
              </>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleConfirm}
            className={user?.isActive ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700"}
            disabled={loading}
          >
            {loading ? "Processing..." : user?.isActive ? "Deactivate" : "Activate"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}