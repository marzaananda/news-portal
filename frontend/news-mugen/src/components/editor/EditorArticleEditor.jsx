// frontend/news-mugen/src/components/editor/EditorArticleEditor.jsx
"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import { Bold, Italic, List, ListOrdered, Image as ImageIcon, Undo, Redo } from "lucide-react";

export function EditorArticleEditor({ value, onChange, placeholder }) {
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
        class: "prose prose-sm max-w-none min-h-[300px] focus:outline-none p-4",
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
    <div className="rounded-lg border bg-card text-card-foreground overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap gap-1 border-b bg-muted/50 p-2">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`rounded-md p-2 transition-colors hover:bg-accent hover:text-accent-foreground ${
            editor.isActive("bold") ? "bg-gray-200" : ""
          }`}
        >
          <Bold className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`rounded-md p-2 transition-colors hover:bg-accent hover:text-accent-foreground ${
            editor.isActive("italic") ? "bg-gray-200" : ""
          }`}
        >
          <Italic className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`rounded-md p-2 transition-colors hover:bg-accent hover:text-accent-foreground ${
            editor.isActive("bulletList") ? "bg-gray-200" : ""
          }`}
        >
          <List className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`rounded-md p-2 transition-colors hover:bg-accent hover:text-accent-foreground ${
            editor.isActive("orderedList") ? "bg-grbg-accent text-accent-foregrounday-200" : ""
          }`}
        >
          <ListOrdered className="w-4 h-4" />
        </button>
        <div className="mx-1 h-8 w-px bg-border" />
        <button
          type="button"
          onClick={addImage}
          className="rounded-md p-2 transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          <ImageIcon className="w-4 h-4" />
        </button>
        <div className="mx-1 h-8 w-px bg-border" />
        <button
          type="button"
          onClick={() => editor.chain().focus().undo().run()}
          className="rounded-md p-2 transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          <Undo className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().redo().run()}
          className="rounded-md p-2 transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          <Redo className="w-4 h-4" />
        </button>
      </div>

      {/* Editor Content */}
      <EditorContent editor={editor} className="prose dark:prose-invert max-w-none" />
    </div>
  );
}