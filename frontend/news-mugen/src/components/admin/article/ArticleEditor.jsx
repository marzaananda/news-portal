// src/components/admin/articles/ArticleEditor.jsx
"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import { Bold, Italic, List, ListOrdered, Image as ImageIcon, Undo, Redo } from "lucide-react";

export function ArticleEditor({ value, onChange, placeholder }) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Image,
      Placeholder.configure({
        placeholder: placeholder || "Tulis artikel Anda di sini...",
      }),
    ],
    content: value,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: "prose dark:prose-invert prose-sm max-w-none min-h-[350px] p-5 focus:outline-none",
      },
    },
  });

  if (!editor) return null;

  const addImage = () => {
    const url = window.prompt("Masukkan URL gambar:");
    if (url) {
      editor.chain().focus().setImage({ src: url }).run();
    }
  };

  return (
    <div className="rounded-lg border border-border bg-background overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap gap-1 p-2 border-b border-border bg-muted/40">
        <button
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`p-2 rounded-md transition-colors
${editor.isActive("bold")
              ? "bg-primary text-primary-foreground"
              : "hover:bg-muted text-muted-foreground"
            }`}
        >
          <Bold className="w-4 h-4" />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`p-2 rounded-md hover:bg-muted text-muted-foreground transition-colors ${editor.isActive("italic") ? "bg-gray-200" : ""
            }`}
        >
          <Italic className="w-4 h-4" />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`p-2 rounded-md hover:bg-muted text-muted-foreground transition-colors ${editor.isActive("bulletList") ? "bg-gray-200" : ""
            }`}
        >
          <List className="w-4 h-4" />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`p-2 rounded-md hover:bg-muted text-muted-foreground transition-colors ${editor.isActive("orderedList") ? "bg-gray-200" : ""
            }`}
        >
          <ListOrdered className="w-4 h-4" />
        </button>
        <div className="mx-1 h-8 w-px bg-border" />
        <button
          onClick={addImage}
          className="p-2 rounded-md hover:bg-muted text-muted-foreground transition-colors"
        >
          <ImageIcon className="w-4 h-4" />
        </button>
        <div className="mx-1 h-8 w-px bg-border" />
        <button
          onClick={() => editor.chain().focus().undo().run()}
          className="p-2 rounded-md hover:bg-muted text-muted-foreground transition-colors"
        >
          <Undo className="w-4 h-4" />
        </button>
        <button
          onClick={() => editor.chain().focus().redo().run()}
          className="p-2 rounded-md hover:bg-muted text-muted-foreground transition-colors"
        >
          <Redo className="w-4 h-4" />
        </button>
      </div>

      {/* Editor Content */}
      <EditorContent editor={editor} className="bg-background" />
    </div>
  );
}