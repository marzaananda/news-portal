// frontend/news-mugen/src/app/admin/category/page.js
"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import CategoryTable from "@/components/admin/category/CategoryTable";
import CategoryChart from "@/components/admin/category/CategoryChart";
import AddCategoryDialog from "@/components/admin/category/AddCategoryDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Plus, RefreshCw } from "lucide-react";

export default function CategoryPage() {
  const { token } = useAuth();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/categories`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (res.ok) {
        const json = await res.json();
        // ✅ Response: { success: true, data: [...], total: ... }
        let list = json.data || [];
        
        // ✅ Format data
        list = list.map(cat => ({
          id: cat.id,
          name: cat.name,
          slug: cat.slug,
          description: cat.description,
          createdAt: cat.createdAt,
          articles: [],
          articleCount: cat._count?.articles || 0,
          _count: cat._count || { articles: 0 }
        }));
        
        setCategories(list);
      }
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const filteredCategories = categories.filter(cat =>
    cat.name?.toLowerCase().includes(search.toLowerCase()) ||
    cat.slug?.toLowerCase().includes(search.toLowerCase())
  );

  const totalCategories = categories.length;
  const categoriesWithArticles = categories.filter(c => (c.articleCount || 0) > 0).length;
  const totalArticles = categories.reduce((acc, c) => acc + (c.articleCount || 0), 0);

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Categories</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage your article categories
          </p>
        </div>
        <Button onClick={() => setDialogOpen(true)} className="w-full sm:w-auto">
          <Plus className="h-4 w-4 mr-2" />
          Add Category
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-card border rounded-lg p-4 md:p-6">
          <p className="text-sm text-muted-foreground">Total Categories</p>
          <p className="text-2xl font-bold mt-2">{totalCategories}</p>
        </div>
        <div className="bg-card border rounded-lg p-4 md:p-6">
          <p className="text-sm text-muted-foreground">With Articles</p>
          <p className="text-2xl font-bold mt-2">{categoriesWithArticles}</p>
        </div>
        <div className="bg-card border rounded-lg p-4 md:p-6">
          <p className="text-sm text-muted-foreground">Total Articles</p>
          <p className="text-2xl font-bold mt-2">{totalArticles}</p>
        </div>
      </div>

      <div className="bg-background rounded-lg border overflow-hidden">
        <div className="p-4 border-b bg-background">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search categories..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-background"
              />
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={fetchCategories}
              className="w-full sm:w-auto"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>

        <div className="bg-background overflow-x-auto">
          <div className="min-w-[640px]">
            <CategoryTable 
              categories={filteredCategories} 
              loading={loading}
              onRefresh={fetchCategories}
            />
          </div>
        </div>
      </div>

      {categories.length > 0 && (
        <div className="bg-background border rounded-lg p-4 md:p-6">
          <h3 className="text-lg font-semibold mb-4">Category Statistics</h3>
          <CategoryChart categories={categories} />
        </div>
      )}

      <AddCategoryDialog 
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSuccess={fetchCategories}
      />
    </div>
  );
}