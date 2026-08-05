// frontend/news-mugen/src/hooks/useNotifications.js
"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

export function useNotifications() {
  const { token, user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });

  const fetchNotifications = useCallback(async (page = 1, limit = 20) => {
    if (!token) return;

    setLoading(true);
    try {
      const [notifRes, countRes] = await Promise.all([
        fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/notifications?page=${page}&limit=${limit}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        ),
        fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/notifications/unread/count`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        ),
      ]);

      const notifData = await notifRes.json();
      const countData = await countRes.json();

      if (notifData.success) {
        setNotifications(notifData.data || []);
        setPagination({
          page,
          limit,
          total: notifData.pagination?.total || 0,
          totalPages: notifData.pagination?.totalPages || 0,
        });
      }

      if (countData.success) {
        setUnreadCount(countData.data?.count || 0);
      }
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
    } finally {
      setLoading(false);
    }
  }, [token]);

  const markAsRead = async (notificationId) => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/notifications/${notificationId}/read`,
        {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.ok) {
        setNotifications((prev) =>
          prev.map((n) =>
            n.id === notificationId ? { ...n, status: "READ", readAt: new Date().toISOString() } : n
          )
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
        return true;
      }
    } catch (error) {
      console.error("Failed to mark as read:", error);
    }
    return false;
  };

  const markAllAsRead = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/notifications/read/all`,
        {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.ok) {
        setNotifications((prev) =>
          prev.map((n) => ({
            ...n,
            status: "READ",
            readAt: new Date().toISOString(),
          }))
        );
        setUnreadCount(0);
        toast.success("All notifications marked as read");
        return true;
      }
    } catch (error) {
      console.error("Failed to mark all as read:", error);
    }
    return false;
  };

  const deleteNotification = async (notificationId) => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/notifications/${notificationId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (res.ok) {
        setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
        setPagination((prev) => ({
          ...prev,
          total: prev.total - 1,
        }));
        toast.success("Notification deleted");
        return true;
      }
    } catch (error) {
      console.error("Failed to delete notification:", error);
    }
    return false;
  };

  useEffect(() => {
    if (token) {
      fetchNotifications();
    }
  }, [token, fetchNotifications]);

  // WebSocket untuk real-time (opsional)
  useEffect(() => {
    if (!token) return;

    // Polling every 30 seconds
    const interval = setInterval(() => {
      fetchNotifications(pagination.page);
    }, 30000);

    return () => clearInterval(interval);
  }, [token, fetchNotifications, pagination.page]);

  return {
    notifications,
    unreadCount,
    loading,
    pagination,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    setPagination,
  };
}