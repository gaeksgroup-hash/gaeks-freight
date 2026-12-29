import React, { useEffect, useRef, useState } from 'react';
import { sanitizeArticleHtml, isArticleHtml, legacyArticleHtml } from '../utils/articleHtml';

export function ArticleEditor({ value, onChange, onUpload }: { value: string; onChange: (html: string) => void; onUpload: (file: File) => Promise<string> }) {
  const editor = useRef<HTMLDivElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { if (editor.current) editor.current.innerHTML = sanitizeArticleHtml(isArticleHtml(value) ? value : legacyArticleHtml(value)); }, []);
  const sync = () => onChange(sanitizeArticleHtml(editor.current?.innerHTML || ''));
  const command = (name: string, argument?: string) => { editor.current?.focus(); document.execCommand(name, false, argument); sync(); };
  const insertHtml = (html: string) => command('insertHTML', sanitizeArticleHtml(html));
  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true); setError('');
    try {
      for (const file of Array.from(files)) {
        if (!file.type.startsWith('image/')) continue;
        const url = await onUpload(file);
        let width = 1200; let height = 800;
        try { const bitmap = await createImageBitmap(file); width = bitmap.width; height = bitmap.height; bitmap.close(); } catch {}
        insertHtml(`<figure><img src="${url}" alt="" width="${width}" height="${height}"><figcaption>Keterangan gambar</figcaption></figure><p><br></p>`);
      }
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unggah gambar gagal.'); }
    finally { setUploading(false); }
  };
  return <div className="article-editor">
    <span className="block text-sm font-semibold text-slate-200">Isi artikel</span>
    <div className="article-editor-toolbar" role="toolbar" aria-label="Format isi artikel">
      {([['B', 'bold'], ['I', 'italic'], ['U', 'underline'], ['Judul', 'formatBlock', 'h2'], ['Subjudul', 'formatBlock', 'h3'], ['Paragraf', 'formatBlock', 'p'], ['Daftar', 'insertUnorderedList'], ['Nomor', 'insertOrderedList']] as const).map(([label, name, arg]) => <button key={label} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => command(name, arg)} aria-label={label}>{label}</button>)}
      <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => insertHtml('<table><thead><tr><th>Kolom 1</th><th>Kolom 2</th></tr></thead><tbody><tr><td>Isi</td><td>Isi</td></tr></tbody></table><p><br></p>')}>Tabel</button>
      <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => { const url = window.prompt('URL tautan (https://)'); if (url && /^https:\/\//i.test(url)) command('createLink', url); }}>Tautan</button>
      <label className="article-editor-upload">{uploading ? 'Mengunggah…' : 'Gambar (bisa banyak)'}<input type="file" accept="image/*" multiple disabled={uploading} onChange={(event) => { void upload(event.target.files); event.target.value = ''; }} /></label>
    </div>
    <div ref={editor} role="textbox" aria-label="Isi artikel" aria-multiline="true" contentEditable suppressContentEditableWarning className="article-editor-canvas news-prose" onInput={sync} onPaste={(event) => { const html = event.clipboardData.getData('text/html'); if (html) { event.preventDefault(); insertHtml(html); } else if (event.clipboardData.files.length) { event.preventDefault(); void upload(event.clipboardData.files); } }} />
    <p className="mt-2 text-xs text-slate-400">Tempel teks berformat, tabel, dan gambar dari sumber lain. Gaya warna, ukuran teks, dan perataan yang aman dipertahankan.</p>
    {error && <p role="alert" className="mt-2 text-sm text-rose-300">{error}</p>}
  </div>;
}
