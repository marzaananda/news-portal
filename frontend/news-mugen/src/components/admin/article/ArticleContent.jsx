// frontend/news-mugen/src/components/admin/article/ArticleContent.jsx
"use client";

import { useState, useEffect } from "react";
import DOMPurify from "dompurify";

// Cache instance markdown-it agar tidak diinisialisasi ulang setiap render
let mdInstancePromise = null;

async function getMarkdownParser() {
  if (!mdInstancePromise) {
    mdInstancePromise = import("markdown-it").then((mod) =>
      mod.default({
        // Set ke false jika semua konten murni Markdown (tanpa tag HTML manual).
        // Biarkan true jika editor admin menyimpan format HTML dari rich-text editor.
        html: true,
        linkify: true,
        typographer: true,
        breaks: true,
      })
    );
  }
  return mdInstancePromise;
}

// Daftarkan hook keamanan link sekali saja di browser
let purifyHookRegistered = false;

function ensurePurifyHook() {
  if (purifyHookRegistered || typeof window === "undefined") return;
  DOMPurify.addHook("afterSanitizeAttributes", (node) => {
    if (node.tagName === "A") {
      const href = node.getAttribute("href") || "";
      const isExternal = /^https?:\/\//i.test(href);
      if (isExternal) {
        node.setAttribute("target", "_blank");
        node.setAttribute("rel", "noopener noreferrer nofollow");
      } else {
        node.removeAttribute("target");
      }
    }
  });
  purifyHookRegistered = true;
}

const PURIFY_CONFIG = {
  USE_PROFILES: { html: true },
  ALLOWED_TAGS: [
    "p", "br", "strong", "b", "em", "i", "u", "s", "del",
    "h1", "h2", "h3", "h4", "h5", "h6",
    "ul", "ol", "li", "dl", "dt", "dd",
    "blockquote", "pre", "code", "hr",
    "a", "img", "figure", "figcaption",
    "table", "thead", "tbody", "tfoot", "tr", "th", "td", "caption",
    "span", "div", "sup", "sub", "small", "mark", "abbr",
  ],
  ALLOWED_ATTR: [
    "href", "target", "rel",
    "src", "alt", "title", "width", "height",
    "colspan", "rowspan", "scope",
  ],
  // Hanya izinkan http(s), mailto, dan path relatif (blokir javascript:, data:, vbscript:)
  ALLOWED_URI_REGEXP:
    /^(?:(?:https?|mailto):|\/(?!\/)|#)/i,
  ALLOW_DATA_ATTR: false,
  SANITIZE_NAMED_PROPS: true,
};

export function ArticleContent({ content }) {
  const [renderedHtml, setRenderedHtml] = useState("");
  const [fallbackText, setFallbackText] = useState("");
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let ignore = false;

    const renderContent = async () => {
      try {
        ensurePurifyHook();
        const md = await getMarkdownParser();
        const rawHtml = md.render(content || "");
        const sanitizedHtml = DOMPurify.sanitize(rawHtml, PURIFY_CONFIG);

        if (!ignore) {
          setRenderedHtml(sanitizedHtml);
          setFallbackText("");
          setIsLoaded(true);
        }
      } catch (error) {
        console.error("Error rendering article content:", error);
        if (!ignore) {
          setRenderedHtml("");
          setFallbackText(content || "");
          setIsLoaded(true);
        }
      }
    };

    renderContent();
    return () => {
      ignore = true;
    };
  }, [content]);

  if (!isLoaded) {
    return (
      <div className="prose prose-sm max-w-none animate-pulse">
        <div className="h-4 bg-muted rounded w-3/4 mb-2" />
        <div className="h-4 bg-muted rounded w-1/2" />
        <div className="h-4 bg-muted rounded w-2/3" />
      </div>
    );
  }

  if (fallbackText) {
    return (
      <div className="prose prose-sm sm:prose-base lg:prose-lg max-w-none whitespace-pre-wrap">
        {fallbackText}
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