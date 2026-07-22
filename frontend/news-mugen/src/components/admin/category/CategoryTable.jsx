// frontend/news-mugen/src/components/admin/category/CategoryTable.jsx
"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Edit, MoreVertical, Trash2, Eye } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function CategoryTable({ categories, loading, onRefresh }) {
  const { token } = useAuth();
  const [deleting, setDeleting] = useState(null);

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this category?")) return;
    
    setDeleting(id);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/categories/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      if (res.ok) {
        onRefresh();
      }
    } catch (error) {
      console.error("Failed to delete category:", error);
    } finally {
      setDeleting(null);
    }
  };

  if (loading) {
    return (
      <div className="p-4 space-y-3">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <div className="p-8 text-center">
        <p className="text-muted-foreground">No categories found</p>
        <p className="text-sm text-muted-foreground mt-1">
          Click "Add Category" to create your first category
        </p>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-[30%]">Name</TableHead>
          <TableHead className="w-[30%]">Slug</TableHead>
          <TableHead className="w-[20%] text-center">Articles</TableHead>
          <TableHead className="w-[20%] text-right">Action</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {categories.map((category) => {
          // ✅ Gunakan articleCount
          const articleCount = category.articleCount || category._count?.articles || 0;
          
          return (
            <TableRow key={category.id}>
              <TableCell className="font-medium">{category.name || "—"}</TableCell>
              <TableCell>
                <Badge variant="secondary" className="font-mono text-xs">
                  {category.slug || "—"}
                </Badge>
              </TableCell>
              <TableCell className="text-center">
                <Badge variant={articleCount > 0 ? "default" : "outline"}>
                  {articleCount}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>
                      <Eye className="h-4 w-4 mr-2" />
                      View
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem 
                      className="text-red-600"
                      onClick={() => handleDelete(category.id)}
                      disabled={deleting === category.id}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      {deleting === category.id ? "Deleting..." : "Delete"}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}