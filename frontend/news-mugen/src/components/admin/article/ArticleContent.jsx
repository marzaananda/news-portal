// frontend/news-mugen/src/components/article/ArticleContent.jsx
"use client";

import dynamic from 'next/dynamic';

const MarkdownIt = dynamic(
  () => import('markdown-it'),
  { ssr: false }
);

export function ArticleContent({ content }) {
  const md = new MarkdownIt({
    html: true,
    linkify: true,
    typographer: true,
    breaks: true,
  });

  const renderedHtml = md.render(content || '');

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