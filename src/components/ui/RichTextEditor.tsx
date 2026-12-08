import { useEffect } from 'react'
import LinkExtension from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import {
  Bold,
  Italic,
  Link2,
  List,
  ListOrdered,
  Unlink,
} from 'lucide-react'

interface RichTextEditorProps {
  value: string
  onChange: (html: string, plainText: string) => void
  placeholder?: string
  disabled?: boolean
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = 'Write something...',
  disabled = false,
}: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: false,
        codeBlock: false,
        horizontalRule: false,
        link: false,
      }),
      LinkExtension.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: {
          rel: 'noopener noreferrer',
          target: '_blank',
        },
      }),
      Placeholder.configure({
        placeholder,
      }),
    ],
    content: value,
    editable: !disabled,
    editorProps: {
      attributes: {
        class:
          'rich-text min-h-[5.5rem] w-full px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none',
      },
    },
    onUpdate({ editor: currentEditor }) {
      const html = currentEditor.isEmpty ? '' : currentEditor.getHTML()
      const plainText = currentEditor.getText().trim()
      onChange(html, plainText)
    },
  })

  useEffect(() => {
    if (!editor) return
    editor.setEditable(!disabled)
  }, [editor, disabled])

  useEffect(() => {
    if (!editor) return
    if (value === '' && !editor.isEmpty) {
      editor.commands.clearContent(false)
    }
  }, [editor, value])

  function handleSetLink() {
    if (!editor) return

    const previousUrl = (editor.getAttributes('link').href as string) || ''
    const url = window.prompt('Enter URL', previousUrl || 'https://')

    if (url === null) return

    const trimmed = url.trim()
    if (!trimmed) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      return
    }

    const normalizedUrl = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`

    editor
      .chain()
      .focus()
      .extendMarkRange('link')
      .setLink({ href: normalizedUrl })
      .run()
  }

  const toolbarBtnClass = (active: boolean) =>
    `inline-flex h-7 w-7 items-center justify-center rounded-md transition ${
      active
        ? 'bg-emerald-100 text-emerald-700'
        : 'text-slate-500 hover:bg-slate-200/70 hover:text-slate-800'
    } disabled:cursor-not-allowed disabled:opacity-50`

  return (
    <div
      className={`overflow-hidden rounded-xl border border-slate-200 bg-slate-50 transition focus-within:border-emerald-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-emerald-500/20 ${
        disabled ? 'opacity-60' : ''
      }`}
    >
      {/* Formatting Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200/80 bg-white/80 px-2.5 py-1.5">
        <button
          type="button"
          disabled={disabled || !editor}
          onClick={() => editor?.chain().focus().toggleBold().run()}
          aria-label="Bold"
          title="Bold"
          className={toolbarBtnClass(Boolean(editor?.isActive('bold')))}
        >
          <Bold className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          disabled={disabled || !editor}
          onClick={() => editor?.chain().focus().toggleItalic().run()}
          aria-label="Italic"
          title="Italic"
          className={toolbarBtnClass(Boolean(editor?.isActive('italic')))}
        >
          <Italic className="h-3.5 w-3.5" />
        </button>

        <div className="mx-1 h-4 w-px bg-slate-200" />

        <button
          type="button"
          disabled={disabled || !editor}
          onClick={() => editor?.chain().focus().toggleBulletList().run()}
          aria-label="Bullet list"
          title="Bullet list"
          className={toolbarBtnClass(Boolean(editor?.isActive('bulletList')))}
        >
          <List className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          disabled={disabled || !editor}
          onClick={() => editor?.chain().focus().toggleOrderedList().run()}
          aria-label="Numbered list"
          title="Numbered list"
          className={toolbarBtnClass(Boolean(editor?.isActive('orderedList')))}
        >
          <ListOrdered className="h-3.5 w-3.5" />
        </button>

        <div className="mx-1 h-4 w-px bg-slate-200" />

        <button
          type="button"
          disabled={disabled || !editor}
          onClick={handleSetLink}
          aria-label="Add link"
          title="Add link"
          className={toolbarBtnClass(Boolean(editor?.isActive('link')))}
        >
          <Link2 className="h-3.5 w-3.5" />
        </button>

        {editor?.isActive('link') && (
          <button
            type="button"
            disabled={disabled}
            onClick={() => editor.chain().focus().unsetLink().run()}
            aria-label="Remove link"
            title="Remove link"
            className={toolbarBtnClass(false)}
          >
            <Unlink className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <EditorContent editor={editor} />
    </div>
  )
}

