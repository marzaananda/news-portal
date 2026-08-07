// frontend/news-mugen/src/components/editor/MarkdownEditor.jsx
"use client";

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import '@uiw/react-md-editor/markdown-editor.css';
import '@uiw/react-markdown-preview/markdown.css';

// ✅ Dynamic import dengan named export
const MDEditor = dynamic(
  () => import('@uiw/react-md-editor').then((mod) => mod.default),
  {
    ssr: false,
    loading: () => (
      <div className="min-h-[400px] border rounded-md animate-pulse bg-muted/20 flex items-center justify-center">
        <span className="text-muted-foreground">Loading editor...</span>
      </div>
    ),
  }
);

export function MarkdownEditor({ 
  value, 
  onChange, 
  placeholder = "Tulis artikel di sini...",
  height = 400,
}) {
  const [content, setContent] = useState(value || '');
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleChange = (val) => {
    setContent(val || '');
    onChange?.(val || '');
  };

  useEffect(() => {
    if (value !== undefined && value !== content) {
      setContent(value);
    }
  }, [value]);

  if (!isMounted) {
    return (
      <div className="min-h-[400px] border rounded-md animate-pulse bg-muted/20 flex items-center justify-center">
        <span className="text-muted-foreground">Loading editor...</span>
      </div>
    );
  }

  return (
    <div className="border rounded-md overflow-hidden bg-background" data-color-mode="light">
      <MDEditor
        value={content}
        onChange={handleChange}
        placeholder={placeholder}
        height={height}
        preview="live"
        hideToolbar={false}
        enableScroll={true}
        toolbar={[
          'bold', 'italic', 'strikethrough', 'underline',
          '|',
          'heading', 'heading-1', 'heading-2', 'heading-3',
          '|',
          'quote', 'unordered-list', 'ordered-list',
          '|',
          'link', 'image',
          '|',
          'code', 'code-block',
          '|',
          'table', 'horizontal-rule',
          '|',
          'preview', 'fullscreen',
        ]}
      />
    </div>
  );
}

export default MarkdownEditor;