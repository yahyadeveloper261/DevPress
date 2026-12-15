
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";

import {
  Bold,
  Italic,
  Heading1,
  Heading2,
  List,
  ListOrdered,
  Quote,
  Code,
  ImagePlus,
  Link as LinkIcon,
  Undo,
  Redo,
} from "lucide-react";

export default function RichTextEditor({ content, onChange }) {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Image,
      Link.configure({
        openOnClick: false,
      }),
      Placeholder.configure({
        placeholder: "Start writing your amazing article...",
      }),
    ],

    content: content || "",

    onUpdate: ({ editor }) => {
      onChange?.(editor.getHTML());
    },

    editorProps: {
      attributes: {
        class:
          "min-h-[400px] outline-none px-5 py-6 text-slate-700 leading-8",
      },
    },
  });
   console.log("Editor:", editor);

  if (!editor) {
    return null;
  }

  const buttonClass = (active) =>
    `rounded-lg p-2 transition ${
      active
        ? "bg-violet-100 text-violet-700"
        : "text-slate-600 hover:bg-slate-100"
    }`;

  const addImage = () => {
    const url = window.prompt("Enter image URL:");

    if (url) {
      editor.chain().focus().setImage({ src: url }).run();
    }
  };

  const addLink = () => {
    const previousUrl = editor.getAttributes("link").href;
    const url = window.prompt("Enter URL:", previousUrl);

    if (url === null) return;

    if (url === "") {
      editor.chain().focus().unsetLink().run();
      return;
    }

    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 p-3">

        <button type="button" onClick={() => editor.chain().focus().toggleBold().run()} className={buttonClass(editor.isActive("bold"))} title="Bold">
          <Bold size={19} />
        </button>

        <button type="button" onClick={() => editor.chain().focus().toggleItalic().run()} className={buttonClass(editor.isActive("italic"))} title="Italic">
          <Italic size={19} />
        </button>

        <div className="mx-1 h-6 border-l border-slate-200" />

        <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} className={buttonClass(editor.isActive("heading", { level: 1 }))} title="Heading 1">
          <Heading1 size={19} />
        </button>

        <button type="button" onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} className={buttonClass(editor.isActive("heading", { level: 2 }))} title="Heading 2">
          <Heading2 size={19} />
        </button>

        <div className="mx-1 h-6 border-l border-slate-200" />

        <button type="button" onClick={() => editor.chain().focus().toggleBulletList().run()} className={buttonClass(editor.isActive("bulletList"))} title="Bullet List">
          <List size={19} />
        </button>

        <button type="button" onClick={() => editor.chain().focus().toggleOrderedList().run()} className={buttonClass(editor.isActive("orderedList"))} title="Numbered List">
          <ListOrdered size={19} />
        </button>

        <button type="button" onClick={() => editor.chain().focus().toggleBlockquote().run()} className={buttonClass(editor.isActive("blockquote"))} title="Quote">
          <Quote size={19} />
        </button>

        <button type="button" onClick={() => editor.chain().focus().toggleCodeBlock().run()} className={buttonClass(editor.isActive("codeBlock"))} title="Code Block">
          <Code size={19} />
        </button>

        <div className="mx-1 h-6 border-l border-slate-200" />

        <button type="button" onClick={addLink} className={buttonClass(editor.isActive("link"))} title="Add Link">
          <LinkIcon size={19} />
        </button>

        <button type="button" onClick={addImage} className={buttonClass(false)} title="Add Image URL">
          <ImagePlus size={19} />
        </button>

        <div className="mx-1 h-6 border-l border-slate-200" />

        <button type="button" onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-30" title="Undo">
          <Undo size={19} />
        </button>

        <button type="button" onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-30" title="Redo">
          <Redo size={19} />
        </button>

      </div>

      {/* Editor Area */}
      <EditorContent editor={editor} />

    </div>
  );
}
