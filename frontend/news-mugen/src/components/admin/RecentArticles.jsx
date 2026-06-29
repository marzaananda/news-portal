"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function RecentArticles({ articles }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Articles</CardTitle>
      </CardHeader>

      <CardContent>
        <div className="space-y-4">
          {articles.slice(0, 5).map((article) => (
            <div
              key={article.id}
              className="flex justify-between items-center border-b pb-2"
            >
              <div>
                <p className="font-medium">
                  {article.title}
                </p>

                <p className="text-sm text-muted-foreground">
                  {article.category?.name}
                </p>
              </div>

              <span className="text-sm">
                {article.views} views
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}