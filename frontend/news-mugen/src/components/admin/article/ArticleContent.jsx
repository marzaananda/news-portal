// frontend/news-mugen/src/components/article/ArticleContent.jsx
"use client";

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';

// ✅ Import dynamic untuk markdown-it
const MarkdownIt = dynamic(
  () => import('markdown-it'),
  { ssr: false }
);

export function ArticleContent({ content }) {
  const [renderedHtml, setRenderedHtml] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    // ✅ Inisialisasi markdown-it di client-side
    const initMarkdown = async () => {
      try {
        const mdModule = await import('markdown-it');
        const md = mdModule.default({
          html: true,
          linkify: true,
          typographer: true,
          breaks: true,
        });
        
        const html = md.render(content || '');
        setRenderedHtml(html);
        setIsLoaded(true);
      } catch (error) {
        console.error('Error loading markdown-it:', error);
        // ✅ Fallback: tampilkan plain text
        setRenderedHtml(`<p>${content || ''}</p>`);
        setIsLoaded(true);
      }
    };

    initMarkdown();
  }, [content]);

  if (!isLoaded) {
    // ✅ Loading state
    return (
      <div className="prose prose-sm max-w-none animate-pulse">
        <div className="h-4 bg-muted rounded w-3/4 mb-2" />
        <div className="h-4 bg-muted rounded w-1/2" />
        <div className="h-4 bg-muted rounded w-2/3" />
      </div>
    );
  }

  return (
    <div
      className="prose prose-sm sm:prose-base lg:prose-lg max-w-none
                 prose-headings:font-bold
                 prose-a:text-blue-600 prose-a:no-underline hover:prose-a:underline
                 prose-img:rounded-lg prose-img:shadow-md
                 prose-code:bg-muted prose-code:px-1 prose-code:py-0.5 prose-code:rounded
                 prose-pre:bg-muted prose-pre:p-4 prose-pre:rounded-lg"
      dangerouslySetInnerHTML={{ __html: renderedHtml }}
    />
  );
}