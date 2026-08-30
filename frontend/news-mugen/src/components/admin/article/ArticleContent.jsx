// frontend/news-mugen/src/components/article/ArticleContent.jsx
"use client";

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import DOMPurify from 'dompurify';

// ✅ Dynamic import untuk markdown-it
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
        
        // ✅ 1. Render markdown ke HTML
        const html = md.render(content || '');
        
        // ✅ 2. SANITASI: Bersihkan HTML dari XSS
        const sanitizedHtml = DOMPurify.sanitize(html, {
          ALLOWED_TAGS: [
            // Text formatting
            'p', 'br', 'strong', 'b', 'em', 'i', 'u', 'strike', 's', 'del',
            // Headings
            'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
            // Lists
            'ul', 'ol', 'li', 'dl', 'dt', 'dd',
            // Quotes & code
            'blockquote', 'pre', 'code', 'hr',
            // Links & images
            'a', 'img', 'figure', 'figcaption',
            // Tables
            'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'caption',
            // Other
            'span', 'div', 'section', 'article', 'aside',
            // Markdown extras
            'sup', 'sub', 'small', 'mark', 'abbr'
          ],
          ALLOWED_ATTR: [
            // Links
            'href', 'target', 'rel',
            // Images
            'src', 'alt', 'title', 'width', 'height',
            // General
            'class', 'id', 'style', 'align',
            // Tables
            'colspan', 'rowspan', 'scope'
          ],
          ALLOW_DATA_ATTR: false, // ❌ Blokir data-* attributes
          FORCE_BODY: true,
          USE_PROFILES: { html: true },
          // ✅ Tambahkan ini untuk mengizinkan link valid
          ADD_URI_SAFE_ATTR: ['href', 'src'],
        });

        setRenderedHtml(sanitizedHtml);
        setIsLoaded(true);
      } catch (error) {
        console.error('Error loading markdown-it:', error);
        // ✅ Fallback: tampilkan plain text yang sudah disanitasi
        const safeContent = DOMPurify.sanitize(content || '');
        setRenderedHtml(`<p>${safeContent}</p>`);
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