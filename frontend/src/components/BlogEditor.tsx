import React, { useEffect, useRef, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Image } from '@tiptap/extension-image';
import { Underline } from '@tiptap/extension-underline';
import { Link } from '@tiptap/extension-link';
import { Youtube } from '@tiptap/extension-youtube';
import { Table } from '@tiptap/extension-table';
import { TableRow } from '@tiptap/extension-table-row';
import { TableCell } from '@tiptap/extension-table-cell';
import { TableHeader } from '@tiptap/extension-table-header';
import { Color } from '@tiptap/extension-color';
import { TextStyle } from '@tiptap/extension-text-style';
import { Highlight } from '@tiptap/extension-highlight';
import { 
  Bold, Italic, Underline as UnderlineIcon, Strikethrough, Code, 
  Heading1, Heading2, Heading3, Type, List, ListOrdered, 
  Image as ImageIcon, Upload, Link2, Link2Off, Video as YoutubeIcon, 
  Table as TableIcon, Paintbrush, Highlighter, Quote, Undo, Redo, 
  Trash2, Sparkles, Eye
} from 'lucide-react';

interface BlogEditorProps {
  content: string;
  onChange: (content: string) => void;
}

const BlogEditor: React.FC<BlogEditorProps> = ({ content, onChange }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showHighlightPicker, setShowHighlightPicker] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);

  const colors = [
    { name: 'Default', value: '#0f172a' },
    { name: 'Orange', value: '#f97316' },
    { name: 'Royal Blue', value: '#1e3a8a' },
    { name: 'Emerald', value: '#059669' },
    { name: 'Rose', value: '#e11d48' },
    { name: 'Amber', value: '#d97706' },
    { name: 'Gray', value: '#64748b' }
  ];

  const highlights = [
    { name: 'None', value: 'transparent' },
    { name: 'Yellow', value: '#fef08a' },
    { name: 'Orange', value: '#fed7aa' },
    { name: 'Green', value: '#bbf7d0' },
    { name: 'Blue', value: '#bfdbfe' },
    { name: 'Pink', value: '#fbcfe8' }
  ];

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-orange-600 underline font-medium hover:text-orange-700 transition-colors',
        },
      }),
      Image.configure({
        HTMLAttributes: {
          class: 'max-w-full rounded-2xl shadow-lg my-6 mx-auto block hover:opacity-95 transition-opacity cursor-pointer',
        },
      }),
      Youtube.configure({
        width: 840,
        height: 480,
        HTMLAttributes: {
          class: 'w-full aspect-video rounded-2xl shadow-lg my-6 mx-auto block border border-gray-100',
        },
      }),
      Table.configure({
        resizable: true,
      }),
      TableRow,
      TableHeader,
      TableCell,
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
    ],
    content: content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
  });

  // Sync content if it changes from outside (e.g., when editing a blog)
  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content);
    }
  }, [content, editor]);

  if (!editor) return null;

  // Add Link
  const setLink = () => {
    const previousUrl = editor.getAttributes('link').href;
    const url = window.prompt('Enter URL Link:', previousUrl);

    if (url === null) return;

    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }

    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };

  // Add External Image URL
  const addImageUrl = () => {
    const url = window.prompt('Enter Image URL:');
    if (url) {
      editor.chain().focus().setImage({ src: url }).run();
    }
  };

  // Upload Local Image
  const triggerImageUpload = () => {
    fileInputRef.current?.click();
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      if (!response.ok || !data?.url) {
        throw new Error(data?.error || 'Image upload failed');
      }

      editor.chain().focus().setImage({ src: data.url }).run();
    } catch (err: any) {
      console.error('Image upload failed:', err);
      alert(err?.message || 'Failed to upload image. Please try again.');
    } finally {
      e.target.value = '';
    }
  };

  // Add YouTube Video Embed
  const addYoutubeVideo = () => {
    const url = window.prompt('Enter YouTube Video URL (e.g., https://www.youtube.com/watch?v=dQw4w9WgXcQ):');
    if (url) {
      editor.chain().focus().setYoutubeVideo({ src: url }).run();
    }
  };

  // Table functions
  const insertTable = () => {
    editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
  };

  return (
    <div className="border border-gray-200 rounded-[2.5rem] overflow-hidden bg-white shadow-xl shadow-gray-100/50 flex flex-col relative transition-all duration-300">
      
      {/* Editor CSS styling injections */}
      <style>{`
        .ProseMirror {
          outline: none;
          min-height: 400px;
          padding: 2rem;
          color: #1e293b;
        }
        .ProseMirror p {
          margin-bottom: 1.25rem;
          line-height: 1.8;
          font-size: 1.05rem;
        }
        .ProseMirror h1 {
          font-size: 2.5rem;
          font-weight: 900;
          margin-top: 2.5rem;
          margin-bottom: 1.25rem;
          color: #0f172a;
          line-height: 1.2;
          font-family: "Space Grotesk", sans-serif;
        }
        .ProseMirror h2 {
          font-size: 2rem;
          font-weight: 800;
          margin-top: 2rem;
          margin-bottom: 1rem;
          color: #0f172a;
          line-height: 1.3;
          font-family: "Space Grotesk", sans-serif;
        }
        .ProseMirror h3 {
          font-size: 1.5rem;
          font-weight: 700;
          margin-top: 1.75rem;
          margin-bottom: 0.75rem;
          color: #0f172a;
          line-height: 1.4;
          font-family: "Space Grotesk", sans-serif;
        }
        .ProseMirror ul {
          list-style-type: disc;
          padding-left: 2rem;
          margin-bottom: 1.25rem;
        }
        .ProseMirror ol {
          list-style-type: decimal;
          padding-left: 2rem;
          margin-bottom: 1.25rem;
        }
        .ProseMirror li {
          margin-bottom: 0.5rem;
          line-height: 1.7;
        }
        .ProseMirror blockquote {
          border-left: 5px solid #f97316;
          padding: 1.25rem 1.5rem;
          font-style: italic;
          color: #475569;
          margin: 1.5rem 0;
          background: #fff7ed;
          border-radius: 0 1.5rem 1.5rem 0;
          font-size: 1.1rem;
        }
        .ProseMirror pre {
          background: #0f172a;
          color: #f8fafc;
          padding: 1.25rem 1.5rem;
          border-radius: 1rem;
          font-family: ui-monospace, monospace;
          overflow-x: auto;
          margin-bottom: 1.25rem;
          font-size: 0.9rem;
        }
        .ProseMirror code {
          background: #f1f5f9;
          color: #ea580c;
          padding: 0.2rem 0.5rem;
          border-radius: 0.5rem;
          font-family: ui-monospace, monospace;
          font-size: 0.9rem;
          font-weight: 600;
        }
        .ProseMirror a {
          color: #ea580c;
          text-decoration: underline;
          font-weight: 600;
        }
        .ProseMirror img {
          max-width: 100%;
          height: auto;
          border-radius: 1.5rem;
          margin: 2rem auto;
          display: block;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.05);
        }
        .ProseMirror table {
          border-collapse: collapse;
          table-layout: fixed;
          width: 100%;
          margin: 2rem 0;
          overflow: hidden;
          border-radius: 1rem;
          border: 1px solid #e2e8f0;
        }
        .ProseMirror td, .ProseMirror th {
          border: 1px solid #cbd5e1;
          box-sizing: border-box;
          min-width: 1em;
          padding: 10px 14px;
          position: relative;
          vertical-align: top;
          text-align: left;
          font-size: 0.95rem;
        }
        .ProseMirror th {
          background-color: #f8fafc;
          font-weight: 800;
          color: #0f172a;
        }
        .ProseMirror .selectedCell:after {
          background: rgba(249, 115, 22, 0.08);
          content: "";
          left: 0; right: 0; top: 0; bottom: 0;
          pointer-events: none;
          position: absolute;
          z-index: 2;
        }
      `}</style>

      {/* Hidden file input for image uploads */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleImageUpload} 
        accept="image/*" 
        className="hidden" 
      />

      {/* Rich Editor Toolbar */}
      {!isPreviewMode ? (
        <div className="flex flex-col border-b border-gray-100 bg-gray-50/50 p-4 sticky top-0 z-30 backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-1.5 pb-3 border-b border-gray-100/80">
            
            {/* Headers Group */}
            <div className="flex items-center gap-1 bg-white p-1 rounded-xl shadow-sm border border-gray-100">
              <button 
                type="button" 
                title="Normal Text"
                onClick={() => editor.chain().focus().setParagraph().run()}
                className={`p-2 rounded-lg transition-all ${editor.isActive('paragraph') ? 'bg-orange-500 text-white shadow-md shadow-orange-500/10' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <Type size={15} />
              </button>
              <button 
                type="button" 
                title="Heading 1"
                onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                className={`p-2 rounded-lg transition-all ${editor.isActive('heading', { level: 1 }) ? 'bg-orange-500 text-white shadow-md shadow-orange-500/10' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <Heading1 size={15} />
              </button>
              <button 
                type="button" 
                title="Heading 2"
                onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                className={`p-2 rounded-lg transition-all ${editor.isActive('heading', { level: 2 }) ? 'bg-orange-500 text-white shadow-md shadow-orange-500/10' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <Heading2 size={15} />
              </button>
              <button 
                type="button" 
                title="Heading 3"
                onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                className={`p-2 rounded-lg transition-all ${editor.isActive('heading', { level: 3 }) ? 'bg-orange-500 text-white shadow-md shadow-orange-500/10' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <Heading3 size={15} />
              </button>
            </div>

            {/* Basic Text Formatting */}
            <div className="flex items-center gap-1 bg-white p-1 rounded-xl shadow-sm border border-gray-100">
              <button 
                type="button" 
                title="Bold (Ctrl+B)"
                onClick={() => editor.chain().focus().toggleBold().run()}
                className={`p-2 rounded-lg transition-all ${editor.isActive('bold') ? 'bg-orange-500 text-white shadow-md shadow-orange-500/10' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <Bold size={15} />
              </button>
              <button 
                type="button" 
                title="Italic (Ctrl+I)"
                onClick={() => editor.chain().focus().toggleItalic().run()}
                className={`p-2 rounded-lg transition-all ${editor.isActive('italic') ? 'bg-orange-500 text-white shadow-md shadow-orange-500/10' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <Italic size={15} />
              </button>
              <button 
                type="button" 
                title="Underline (Ctrl+U)"
                onClick={() => editor.chain().focus().toggleUnderline().run()}
                className={`p-2 rounded-lg transition-all ${editor.isActive('underline') ? 'bg-orange-500 text-white shadow-md shadow-orange-500/10' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <UnderlineIcon size={15} />
              </button>
              <button 
                type="button" 
                title="Strikethrough"
                onClick={() => editor.chain().focus().toggleStrike().run()}
                className={`p-2 rounded-lg transition-all ${editor.isActive('strike') ? 'bg-orange-500 text-white shadow-md shadow-orange-500/10' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <Strikethrough size={15} />
              </button>
              <button 
                type="button" 
                title="Inline Code"
                onClick={() => editor.chain().focus().toggleCode().run()}
                className={`p-2 rounded-lg transition-all ${editor.isActive('code') ? 'bg-orange-500 text-white shadow-md shadow-orange-500/10' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <Code size={15} />
              </button>
            </div>

            {/* Colors & Highlights */}
            <div className="flex items-center gap-1 bg-white p-1 rounded-xl shadow-sm border border-gray-100 relative">
              <button 
                type="button" 
                title="Text Color"
                onClick={() => { setShowColorPicker(!showColorPicker); setShowHighlightPicker(false); }}
                className={`p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-all ${showColorPicker ? 'bg-orange-50 text-orange-600' : ''}`}
              >
                <Paintbrush size={15} />
              </button>
              
              {showColorPicker && (
                <div className="absolute top-full left-0 mt-2 bg-white border border-gray-200 rounded-2xl shadow-xl p-2.5 flex flex-col gap-1.5 z-40 min-w-[140px]">
                  <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 px-1">Text Color</span>
                  <div className="grid grid-cols-4 gap-1">
                    {colors.map(color => (
                      <button
                        key={color.name}
                        type="button"
                        onClick={() => {
                          editor.chain().focus().setColor(color.value).run();
                          setShowColorPicker(false);
                        }}
                        style={{ backgroundColor: color.value }}
                        title={color.name}
                        className="w-6 h-6 rounded-full border border-gray-200 shadow-sm hover:scale-110 active:scale-95 transition-transform"
                      />
                    ))}
                  </div>
                </div>
              )}

              <button 
                type="button" 
                title="Text Highlight"
                onClick={() => { setShowHighlightPicker(!showHighlightPicker); setShowColorPicker(false); }}
                className={`p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-all ${showHighlightPicker ? 'bg-orange-50 text-orange-600' : ''}`}
              >
                <Highlighter size={15} />
              </button>

              {showHighlightPicker && (
                <div className="absolute top-full left-10 mt-2 bg-white border border-gray-200 rounded-2xl shadow-xl p-2.5 flex flex-col gap-1.5 z-40 min-w-[140px]">
                  <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 px-1">Highlight</span>
                  <div className="grid grid-cols-3 gap-1.5">
                    {highlights.map(hl => (
                      <button
                        key={hl.name}
                        type="button"
                        onClick={() => {
                          if (hl.value === 'transparent') {
                            editor.chain().focus().unsetHighlight().run();
                          } else {
                            editor.chain().focus().setHighlight({ color: hl.value }).run();
                          }
                          setShowHighlightPicker(false);
                        }}
                        style={{ backgroundColor: hl.value === 'transparent' ? '#fff' : hl.value }}
                        title={hl.name}
                        className="h-6 text-[10px] font-bold border border-gray-200 rounded-md hover:scale-105 transition-transform flex items-center justify-center text-gray-500"
                      >
                        {hl.name === 'None' ? 'Clear' : ''}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Link Management */}
            <div className="flex items-center gap-1 bg-white p-1 rounded-xl shadow-sm border border-gray-100">
              <button 
                type="button" 
                title="Add Link"
                onClick={setLink}
                className={`p-2 rounded-lg transition-all ${editor.isActive('link') ? 'bg-orange-500 text-white shadow-md shadow-orange-500/10' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <Link2 size={15} />
              </button>
              <button 
                type="button" 
                title="Unlink"
                onClick={() => editor.chain().focus().unsetLink().run()}
                disabled={!editor.isActive('link')}
                className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent"
              >
                <Link2Off size={15} />
              </button>
            </div>

            {/* Lists */}
            <div className="flex items-center gap-1 bg-white p-1 rounded-xl shadow-sm border border-gray-100">
              <button 
                type="button" 
                title="Bullet List"
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                className={`p-2 rounded-lg transition-all ${editor.isActive('bulletList') ? 'bg-orange-500 text-white shadow-md shadow-orange-500/10' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <List size={15} />
              </button>
              <button 
                type="button" 
                title="Ordered List"
                onClick={() => editor.chain().focus().toggleOrderedList().run()}
                className={`p-2 rounded-lg transition-all ${editor.isActive('orderedList') ? 'bg-orange-500 text-white shadow-md shadow-orange-500/10' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <ListOrdered size={15} />
              </button>
            </div>

            {/* Blockquote & Divider */}
            <div className="flex items-center gap-1 bg-white p-1 rounded-xl shadow-sm border border-gray-100">
              <button 
                type="button" 
                title="Blockquote"
                onClick={() => editor.chain().focus().toggleBlockquote().run()}
                className={`p-2 rounded-lg transition-all ${editor.isActive('blockquote') ? 'bg-orange-500 text-white shadow-md shadow-orange-500/10' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <Quote size={15} />
              </button>
              <button 
                type="button" 
                title="Code Block"
                onClick={() => editor.chain().focus().toggleCodeBlock().run()}
                className={`p-2 rounded-lg transition-all ${editor.isActive('codeBlock') ? 'bg-orange-500 text-white shadow-md shadow-orange-500/10' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <Code size={15} />
              </button>
              <button 
                type="button" 
                title="Horizontal Rule"
                onClick={() => editor.chain().focus().setHorizontalRule().run()}
                className="p-2 rounded-lg text-gray-600 hover:bg-gray-100"
              >
                —
              </button>
            </div>

            {/* Media & Embeds */}
            <div className="flex items-center gap-1 bg-white p-1 rounded-xl shadow-sm border border-gray-100">
              <button 
                type="button" 
                title="Upload Local Image"
                onClick={triggerImageUpload}
                className="p-2 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-all"
              >
                <Upload size={15} />
              </button>
              <button 
                type="button" 
                title="Insert Image URL"
                onClick={addImageUrl}
                className="p-2 rounded-lg text-blue-600 hover:bg-blue-50 transition-all"
              >
                <ImageIcon size={15} />
              </button>
              <button 
                type="button" 
                title="Embed YouTube Video"
                onClick={addYoutubeVideo}
                className="p-2 rounded-lg text-red-600 hover:bg-red-50 transition-all"
              >
                <YoutubeIcon size={15} />
              </button>
            </div>

            {/* Table Creator */}
            <div className="flex items-center gap-1 bg-white p-1 rounded-xl shadow-sm border border-gray-100">
              <button 
                type="button" 
                title="Insert Table"
                onClick={insertTable}
                className="p-2 rounded-lg text-indigo-600 hover:bg-indigo-50 transition-all"
              >
                <TableIcon size={15} />
              </button>
            </div>

            {/* Spacer */}
            <div className="flex-1 min-w-[10px]"></div>

            {/* Undo / Redo */}
            <div className="flex items-center gap-1 bg-white p-1 rounded-xl shadow-sm border border-gray-100">
              <button 
                type="button" 
                title="Undo"
                onClick={() => editor.chain().focus().undo().run()}
                className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-all"
              >
                <Undo size={15} />
              </button>
              <button 
                type="button" 
                title="Redo"
                onClick={() => editor.chain().focus().redo().run()}
                className="p-2 rounded-lg text-gray-600 hover:bg-gray-100 transition-all"
              >
                <Redo size={15} />
              </button>
            </div>

            {/* Preview Toggle */}
            <button 
              type="button"
              onClick={() => setIsPreviewMode(true)}
              className="flex items-center gap-1.5 px-3 py-2 bg-blue-950 text-white rounded-xl hover:bg-blue-900 transition-all text-xs font-black uppercase tracking-wider shadow-md shadow-blue-950/10"
            >
              <Eye size={14} /> Preview
            </button>

          </div>

          {/* Contextual Table Controls - Displayed only when cursor is inside a table cell */}
          {editor.isActive('table') && (
            <div className="flex flex-wrap gap-1.5 p-2 bg-orange-50 border border-orange-200/60 rounded-xl mt-3 items-center animate-fade-in">
              <span className="text-[9px] font-black uppercase tracking-[0.15em] text-orange-600 px-2 py-1 bg-orange-100/50 rounded-md">Table Controls:</span>
              <button type="button" onClick={() => editor.chain().focus().addColumnBefore().run()} className="px-2.5 py-1 text-xs bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-orange-50 hover:border-orange-300">Add Col Left</button>
              <button type="button" onClick={() => editor.chain().focus().addColumnAfter().run()} className="px-2.5 py-1 text-xs bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-orange-50 hover:border-orange-300">Add Col Right</button>
              <button type="button" onClick={() => editor.chain().focus().addRowBefore().run()} className="px-2.5 py-1 text-xs bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-orange-50 hover:border-orange-300">Add Row Above</button>
              <button type="button" onClick={() => editor.chain().focus().addRowAfter().run()} className="px-2.5 py-1 text-xs bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-orange-50 hover:border-orange-300">Add Row Below</button>
              <div className="w-px h-5 bg-orange-200 mx-1"></div>
              <button type="button" onClick={() => editor.chain().focus().mergeCells().run()} className="px-2.5 py-1 text-xs bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-orange-50 hover:border-orange-300">Merge Cells</button>
              <button type="button" onClick={() => editor.chain().focus().splitCell().run()} className="px-2.5 py-1 text-xs bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-orange-50 hover:border-orange-300">Split Cell</button>
              <div className="w-px h-5 bg-orange-200 mx-1"></div>
              <button type="button" onClick={() => editor.chain().focus().deleteColumn().run()} className="px-2.5 py-1 text-xs bg-white border border-red-200 text-red-600 rounded-lg hover:bg-red-50">Delete Col</button>
              <button type="button" onClick={() => editor.chain().focus().deleteRow().run()} className="px-2.5 py-1 text-xs bg-white border border-red-200 text-red-600 rounded-lg hover:bg-red-50">Delete Row</button>
              <button type="button" onClick={() => editor.chain().focus().deleteTable().run()} className="px-2.5 py-1 text-xs bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-1 font-bold ml-auto shadow-sm">
                <Trash2 size={12} /> Delete Table
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/50 p-4 sticky top-0 z-30 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-orange-500 rounded-full animate-pulse"></span>
            <span className="text-xs font-black uppercase tracking-wider text-gray-500">Preview Mode</span>
          </div>
          <button 
            type="button"
            onClick={() => setIsPreviewMode(false)}
            className="flex items-center gap-1.5 px-3 py-2 bg-orange-600 text-white rounded-xl hover:bg-orange-700 transition-all text-xs font-black uppercase tracking-wider shadow-md shadow-orange-600/10"
          >
            Edit Content
          </button>
        </div>
      )}

      {/* Editor Surface */}
      <div className={`flex-1 overflow-y-auto ${isPreviewMode ? 'pointer-events-none select-none bg-gray-50/20' : 'bg-white'}`}>
        <EditorContent editor={editor} />
      </div>

      {/* Helper Footer Bar */}
      {!isPreviewMode && (
        <div className="border-t border-gray-100 bg-gray-50/30 px-6 py-2.5 flex items-center justify-between text-[10px] font-bold text-gray-400 uppercase tracking-wider">
          <div className="flex items-center gap-4">
            <span>Words: {editor.storage.characterCount?.words?.() || editor.state.doc.textBetween(0, editor.state.doc.content.size, ' ').split(/\s+/).filter(Boolean).length}</span>
            <span>Characters: {editor.storage.characterCount?.characters?.() || editor.state.doc.textBetween(0, editor.state.doc.content.size, '').length}</span>
          </div>
          <div className="flex items-center gap-1 text-orange-600 font-black">
            <Sparkles size={11} className="animate-pulse" /> Advanced Editor Enabled
          </div>
        </div>
      )}
    </div>
  );
};

export default BlogEditor;