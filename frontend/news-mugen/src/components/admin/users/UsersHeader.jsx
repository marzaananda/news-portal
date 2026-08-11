// frontend/news-mugen/src/components/admin/users/UsersHeader.jsx
"use client";

export default function UsersHeader() {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <div>
        <h1 className="text-2xl font-bold">Users</h1>
        <p className="text-sm text-muted-foreground">
          Manage all users and their roles
        </p>
      </div>
    </div>
  );
}