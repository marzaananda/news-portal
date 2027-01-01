// frontend/news-mugen/src/app/public/news/[slug]/page.js
"use client";

import { useState, useEffect, use } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Badge } from "@/components/ui/badge";
import { Globe, MapPin, Clock, Zap, CheckCircle } from "lucide-react";

export default function PublicNewsDetail({ params }) {
  const resolvedParams = use(params);
  const { slug } = resolvedParams;
  
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/articles/slug/${slug}`
        );
        
        if (!res.ok) {
          if (res.status === 404) {
            setError(true);
            return;
          }
          throw new Error("Failed to fetch article");
        }
        
        const data = await res.json();
        
        // ✅ Pastikan ini adalah berita (type === "NEWS")
        if (data.data?.type !== "NEWS") {
          setError(true);
          return;
        }
        
        setArticle(data.data);
      } catch (error) {
        console.error("Error fetching news:", error);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchArticle();
    }
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <div className="animate-pulse text-muted-foreground">Loading news...</div>
      </div>
    );
  }

  if (error || !article) {
    return notFound();
  }

  const isBreaking = article.isBreaking;
  const isVerified = article.isVerified;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Back Button */}
      <Link 
        href="/public/news" 
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition mb-6"
      >
        ← Kembali ke berita
      </Link>

      {/* Type Badge */}
      <Badge variant="destructive" className="mb-4 text-sm">
        📰 Berita
      </Badge>

      <h1 className="text-3xl md:text-4xl font-bold mb-4">{article.title}</h1>
      
      {/* News Meta - Breaking & Verified Badges */}
      <div className="flex flex-wrap gap-2 mb-4">
        {isBreaking && (
          <Badge className="bg-red-600 animate-pulse flex items-center gap-1">
            <Zap className="h-3 w-3" />
            BREAKING NEWS
          </Badge>
        )}
        {isVerified && (
          <Badge variant="secondary" className="bg-green-100 text-green-700 border-green-200">
            <CheckCircle className="h-3 w-3 mr-1" />
            Terverifikasi
          </Badge>
        )}
      </div>
      
      {/* Meta Info */}
      <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-6 pb-4 border-b">
        <span>👤 {article.author?.name || 'Unknown'}</span>
        
        {/* News Source */}
        {article.newsSource && (
          <span className="flex items-center gap-1">
            <Globe className="h-3 w-3" />
            {article.newsSource}
          </span>
        )}
        
        {/* News Location */}
        {article.newsLocation && (
          <span className="flex items-center gap-1">
            <MapPin className="h-3 w-3" />
            {article.newsLocation}
          </span>
        )}
        
        {/* News Date */}
        <span className="flex items-center gap-1">
          <Clock className="h-3 w-3" />
          {new Date(article.newsDate || article.createdAt).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
        
        <span>👁️ {article.views || 0} views</span>
        
        {article.category && (
          <Link 
            href={`/public/category/${article.category.slug}`}
            className="text-primary hover:underline"
          >
            📁 {article.category.name}
          </Link>
        )}
      </div>

      {/* Featured Image */}
      {article.featuredImage && (
        <div className="mb-6 rounded-lg overflow-hidden">
          <img
            src={article.featuredImage}
            alt={article.title}
            className="w-full max-h-[500px] object-cover"
            onError={(e) => (e.target.style.display = 'none')}
          />
        </div>
      )}

      {/* Content with ReactMarkdown */}
      <div className="prose prose-sm sm:prose-base lg:prose-lg max-w-none
                        prose-headings:font-bold
                        prose-a:text-primary prose-a:no-underline hover:prose-a:underline
                        prose-code:bg-muted prose-code:px-1 prose-code:py-0.5 prose-code:rounded
                        prose-pre:bg-muted prose-pre:p-4 prose-pre:rounded-lg">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeRaw]}
          components={{
            code({ node, inline, className, children, ...props }) {
              const match = /language-(\w+)/.exec(className || '');
              return !inline && match ? (
                <SyntaxHighlighter
                  style={vscDarkPlus}
                  language={match[1]}
                  PreTag="div"
                  {...props}
                >
                  {String(children).replace(/\n$/, '')}
                </SyntaxHighlighter>
              ) : (
                <code className={className} {...props}>
                  {children}
                </code>
              );
            },
            img: ({ node, ...props }) => (
              <img 
                {...props} 
                className="rounded-lg shadow-md max-h-[500px] w-auto object-contain"
                loading="lazy"
              />
            ),
            a: ({ node, ...props }) => (
              <a {...props} target="_blank" rel="noopener noreferrer" />
            ),
          }}
        >
          {article.content}
        </ReactMarkdown>
      </div>

      {/* Tags */}
      {article.tags && article.tags.length > 0 && (
        <div className="mt-8 pt-4 border-t">
          <h3 className="font-semibold mb-3">Tags:</h3>
          <div className="flex flex-wrap gap-2">
            {article.tags.map((tag) => (
              <Link
                key={tag.id}
                href={`/public/tag/${tag.slug}`}
                className="px-3 py-1 bg-muted text-muted-foreground rounded-full text-sm hover:bg-muted/80 transition"
              >
                #{tag.name}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}