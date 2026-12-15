"use client";

import { useState } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Heading2,
  Heading3,
  Italic,
  Link2,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Undo2,
  Unlink,
} from "lucide-react";

/** WYSIWYG editor for page and news text. The HTML is sanitized again on the server. */
export function RichTextEditor({ name, label, initialHtml }: { name: string; label: string; initialHtml: string }) {
  const [html, setHtml] = useState(initialHtml);
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        code: false,
        codeBlock: false,
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
    ],
    content: initialHtml,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "prose-mv min-h-56 max-w-none px-4 py-3 outline-none",
        "aria-label": label,
        role: "textbox",
        "aria-multiline": "true",
      },
    },
    onUpdate: ({ editor }) => setHtml(editor.isEmpty ? "" : editor.getHTML()),
  });

  return (
    <div>
      <p className="mb-1 text-sm font-semibold">{label}</p>
      <input type="hidden" name={name} value={html} />
      <div className="overflow-hidden rounded-xl border-2 border-line bg-white focus-within:border-leaf">
        {editor ? <Toolbar editor={editor} /> : <div className="h-11 border-b border-line bg-blossom/40" />}
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}

function Toolbar({ editor }: { editor: Editor }) {
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      link: e.isActive("link"),
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });

  const chain = () => editor.chain().focus();
  const buttons: { label: string; icon: typeof Bold; active?: boolean; disabled?: boolean; run: () => void }[] = [
    { label: "Podnaslov", icon: Heading2, active: state.h2, run: () => chain().toggleHeading({ level: 2 }).run() },
    { label: "Manji podnaslov", icon: Heading3, active: state.h3, run: () => chain().toggleHeading({ level: 3 }).run() },
    { label: "Podebljano", icon: Bold, active: state.bold, run: () => chain().toggleBold().run() },
    { label: "Kurziv", icon: Italic, active: state.italic, run: () => chain().toggleItalic().run() },
    { label: "Lista", icon: List, active: state.bullet, run: () => chain().toggleBulletList().run() },
    { label: "Numerisana lista", icon: ListOrdered, active: state.ordered, run: () => chain().toggleOrderedList().run() },
    { label: "Citat", icon: Quote, active: state.quote, run: () => chain().toggleBlockquote().run() },
    { label: "Linija", icon: Minus, run: () => chain().setHorizontalRule().run() },
    {
      label: state.link ? "Ukloni link" : "Dodaj link",
      icon: state.link ? Unlink : Link2,
      active: state.link,
      run: () => {
        if (state.link) {
          chain().extendMarkRange("link").unsetLink().run();
          return;
        }
        const url = window.prompt("Adresa linka (npr. https://… ili /kontakt)");
        if (url) chain().extendMarkRange("link").setLink({ href: url.trim() }).run();
      },
    },
    { label: "Poništi", icon: Undo2, disabled: !state.canUndo, run: () => chain().undo().run() },
    { label: "Ponovi", icon: Redo2, disabled: !state.canRedo, run: () => chain().redo().run() },
  ];

  return (
    <div role="toolbar" aria-label="Formatiranje teksta" className="flex flex-wrap gap-0.5 border-b border-line bg-blossom/40 p-1.5">
      {buttons.map(({ label, icon: Icon, active, disabled, run }) => (
        <button
          key={label}
          type="button"
          title={label}
          aria-label={label}
          aria-pressed={active}
          disabled={disabled}
          onClick={run}
          className="inline-flex size-9 items-center justify-center rounded-lg text-pit/80 hover:bg-white disabled:opacity-30 aria-pressed:bg-cherry aria-pressed:text-white"
        >
          <Icon aria-hidden className="size-4.5" />
        </button>
      ))}
    </div>
  );
}
