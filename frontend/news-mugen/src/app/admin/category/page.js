"use client";

import { useEffect, useState } from "react";

import CategoryTable from "@/components/admin/category/CategoryTable";
import CategoryChart from "@/components/admin/category/CategoryChart";
import AddCategoryDialog from "@/components/admin/category/AddCategoryDialog";

export default function CategoryPage() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchCategory();
  }, []);

  async function fetchCategory() {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/categories`
    );

    const data = await res.json();

    setCategories(data.data || []);
  }

  return (
    <div className="space-y-6">

      <div className="flex justify-between items-center">

        <h1 className="text-3xl font-bold">
          Category
        </h1>

        <AddCategoryDialog />

      </div>

      <CategoryTable categories={categories} />

      <CategoryChart categories={categories} />

    </div>
  );
}