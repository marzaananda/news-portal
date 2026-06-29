"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function CategoryStats({ categories }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Categories</CardTitle>
      </CardHeader>

      <CardContent>
        <div className="space-y-3">
          {categories.map((category) => (
            <div
              key={category.id}
              className="flex justify-between"
            >
              <span>{category.name}</span>

              <span className="font-semibold">
                {category._count.articles}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}