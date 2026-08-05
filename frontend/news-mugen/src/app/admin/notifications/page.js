// frontend/news-mugen/src/app/admin/notifications/page.js
"use client";

import { useNotifications } from "@/hooks/useNotifications";
import { NotificationList } from "@/components/notifications/NotificationList";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Bell, CheckCircle, Flag, Users, FileText, RefreshCw, Inbox } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function AdminNotificationsPage() {
  const router = useRouter();
  const {
    notifications,
    unreadCount,
    loading,
    pagination,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    fetchNotifications,
    setPagination,
  } = useNotifications();

  const [filter, setFilter] = useState("all");

  // ✅ Semua notifikasi untuk admin (tanpa filter)
  const allNotifications = notifications;

  // ✅ Filter berdasarkan status
  const unreadNotifications = allNotifications.filter((n) => n.status === "UNREAD");

  // ✅ Filter berdasarkan tipe
  const roleRequests = allNotifications.filter((n) => n.type === "ROLE_REQUEST");
  const reports = allNotifications.filter((n) => n.type === "REPORT_SUBMITTED" || n.type === "REPORT_RESOLVED");
  const contentFlags = allNotifications.filter((n) => n.type === "CONTENT_FLAGGED");
  const newUsers = allNotifications.filter((n) => n.type === "NEW_USER_REGISTERED");

  // Stats
  const stats = {
    total: allNotifications.length,
    unread: unreadNotifications.length,
    roleRequests: roleRequests.length,
    reports: reports.length,
    contentFlags: contentFlags.length,
    newUsers: newUsers.length,
  };

  // ✅ Refresh otomatis setiap 30 detik
  useEffect(() => {
    const interval = setInterval(() => {
      fetchNotifications(pagination.page);
    }, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications, pagination.page]);

  // ✅ Debug
  console.log('🔔 Admin Notifications:', {
    total: allNotifications.length,
    unread: unreadCount,
    data: allNotifications,
  });

  // Fungsi untuk menentukan notifikasi mana yang ditampilkan berdasarkan filter
  const getFilteredNotifications = () => {
    switch (filter) {
      case "unread":
        return unreadNotifications;
      case "role-requests":
        return roleRequests;
      case "reports":
        return reports;
      case "content-flags":
        return contentFlags;
      case "new-users":
        return newUsers;
      default:
        return allNotifications;
    }
  };

  const filteredData = getFilteredNotifications();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Bell className="h-6 w-6" />
            Notifications
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage all admin notifications
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={markAllAsRead}>
              <CheckCircle className="h-4 w-4 mr-2" />
              Mark all read ({unreadCount})
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={() => fetchNotifications(pagination.page)}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button onClick={() => router.push("/admin/dashboard")}>
            Back to Dashboard
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total</p>
              <p className="text-2xl font-bold">{stats.total}</p>
            </div>
            <Bell className="h-8 w-8 text-muted-foreground/50" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Unread</p>
              <p className="text-2xl font-bold">{stats.unread}</p>
            </div>
            <Bell className="h-8 w-8 text-blue-500/50" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Role Requests</p>
              <p className="text-2xl font-bold">{stats.roleRequests}</p>
            </div>
            <Users className="h-8 w-8 text-green-500/50" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Reports</p>
              <p className="text-2xl font-bold">{stats.reports}</p>
            </div>
            <Flag className="h-8 w-8 text-red-500/50" />
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">New Users</p>
              <p className="text-2xl font-bold">{stats.newUsers}</p>
            </div>
            <Users className="h-8 w-8 text-purple-500/50" />
          </CardContent>
        </Card>
      </div>

      {/* Notification List */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">All Notifications</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Tabs defaultValue="all" onValueChange={setFilter}>
            <div className="px-4 pt-2 border-b">
              <TabsList className="flex flex-wrap gap-1">
                <TabsTrigger value="all">
                  All ({stats.total})
                </TabsTrigger>
                <TabsTrigger value="unread">
                  Unread ({stats.unread})
                </TabsTrigger>
                <TabsTrigger value="role-requests">
                  Role Requests ({stats.roleRequests})
                </TabsTrigger>
                <TabsTrigger value="reports">
                  Reports ({stats.reports})
                </TabsTrigger>
                <TabsTrigger value="content-flags">
                  Flags ({stats.contentFlags})
                </TabsTrigger>
                <TabsTrigger value="new-users">
                  New Users ({stats.newUsers})
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value={filter} className="m-0">
              {loading ? (
                <div className="flex justify-center items-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                </div>
              ) : filteredData.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <Inbox className="h-12 w-12 text-muted-foreground/50" />
                  <p className="text-muted-foreground mt-4">No notifications</p>
                  <p className="text-sm text-muted-foreground">
                    {filter === "all" 
                      ? "You'll see notifications here when they arrive" 
                      : `No ${filter.replace('-', ' ')} notifications`}
                  </p>
                </div>
              ) : (
                <NotificationList
                  notifications={filteredData}
                  loading={loading}
                  onMarkAsRead={markAsRead}
                  onDelete={deleteNotification}
                  showActions={true}
                />
              )}
            </TabsContent>
          </Tabs>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-between p-4 border-t">
              <p className="text-sm text-muted-foreground">
                Showing {((pagination.page - 1) * pagination.limit) + 1} to{" "}
                {Math.min(pagination.page * pagination.limit, pagination.total)} of{" "}
                {pagination.total}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setPagination((p) => ({ ...p, page: p.page - 1 }));
                    fetchNotifications(pagination.page - 1);
                  }}
                  disabled={pagination.page <= 1}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setPagination((p) => ({ ...p, page: p.page + 1 }));
                    fetchNotifications(pagination.page + 1);
                  }}
                  disabled={pagination.page >= pagination.totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}