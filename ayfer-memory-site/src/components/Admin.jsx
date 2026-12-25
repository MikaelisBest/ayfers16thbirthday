import React, { useState } from 'react';
import { Reorder, useDragControls } from 'framer-motion';
import { Flag, Camera, MessageCircle, Sparkles, Mail, Heart, BookOpen, Gift, Send, GripVertical, Trash2, Plus, Eye, X } from 'lucide-react';
import { TYPES, CHAPTERS, PERSON, FILE, PUBLISHED, loadPublished, fmt, shrink, normalize, slug } from '../data/store.js';
import { LINES } from './fx.jsx';

const ICON = { milestone: Flag, photo: Camera, message: MessageCircle, joke: Sparkles, wish: Mail, appreciation: Heart };
const FIELDS = { milestone: ['title', 'date', 'body'], photo: ['image', 'title', 'date', 'body', 'note'], message: ['title', 'date', 'body', 'image'], joke: ['title', 'body', 'note'], wish: ['title', 'body'], appreciation: ['title', 'body'] };
const LABEL = { title: 'Title', date: 'Date', body: 'Text', note: 'Hidden note', image: 'Photo' };
const HINT = { message: 'Title is the context. Put one message per line, like "Sara: hello".', joke: 'The hidden note appears when the card is tapped.', wish: 'Each wish becomes a bright star she can tap. Title is the star label.', photo: 'The hidden note shows handwritten in full screen.' };

function Card({ x, onEdit, onDelete, onToggle }) {
  const c = useDragControls(); const I = ICON[x.type];
  return <Reorder.Item value={x} dragListener={false} dragControls={c} className="a-card">
    <span className="grip" onPointerDown={e => c.start(e)} aria-label="Drag to reorder"><GripVertical size={18} /></span>
    {x.image ? <img src={x.image} alt="" /> : <span className="thumb"><I size={20} /></span>}
    <button className="a-main" onClick={onEdit}><b>{x.title || 'Untitled'}</b><small>{fmt(x.date) || x.body?.slice(0, 40)}</small></button>
    <button className={`pill ${x.draft ? '' : 'live'}`} onClick={onToggle}>{x.draft ? 'Draft' : 'Live'}</button>
    <button aria-label="Delete" onClick={onDelete}><Trash2 size={16} /></button>
  </Reorder.Item>;
}
export default function Admin({ data, setData, onClose, toast }) {
  const [sec, setSec] = useState('photo'); const [edit, setEdit] = useState(null); const [other, setOther] = useState('');
  const list = data.items.filter(i => i.type === sec);
  const set = (k, v) => setData(d => ({ ...d, [k]: v }));
  const patch = fn => setData(d => ({ ...d, items: fn(d.items) }));
  const chap = (k, f, v) => setData(d => ({ ...d, chapters: { ...d.chapters, [k]: { ...d.chapters[k], [f]: v } } }));
  const reorder = next => patch(it => { let n = 0; return it.map(x => x.type === sec ? next[n++] : x); });
  const save = e => { patch(it => it.some(x => x.id === e.id) ? it.map(x => x.id === e.id ? e : x) : [...it, e]); setEdit(null); toast('Saved'); };
  const download = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' })); a.download = FILE; a.click(); toast(`Downloaded ${FILE}`); };
  const imp = f => { const r = new FileReader(); r.onload = () => { try { const v = normalize(JSON.parse(r.result)); if (confirm('Replace everything here with this file?')) { setData(v); toast('Imported'); } } catch { alert('That is not a valid content file.'); } }; r.readAsText(f); };
  const open = () => { const s = slug(other); if (s) location.hash = `${s}/admin`; };
  const nav = [...Object.entries(TYPES).map(([k, l]) => [k, l, ICON[k], data.items.filter(i => i.type === k).length]), ['chapters', 'Chapters', BookOpen], ['gift', 'Person & finale', Gift], ['publish', 'Publish', Send]];
  return <div className="adm" role="dialog" aria-label="Editor">
    <aside><h1>{data.name}'s story</h1>{nav.map(([k, l, I, n]) => <button key={k} className={sec === k ? 'on' : ''} onClick={() => setSec(k)}><I size={17} /><span>{l}</span>{n !== undefined && <em>{n}</em>}</button>)}<button className="a-primary" onClick={onClose}><Eye size={17} /><span>Preview</span></button></aside>
    <main>
      <h2>{nav.find(n => n[0] === sec)[1]}</h2>
      {TYPES[sec] && <>
        <button className="a-primary" onClick={() => setEdit({ id: crypto.randomUUID(), type: sec, date: new Date().toISOString().slice(0, 10), title: '', body: '' })}><Plus size={17} /> Add {TYPES[sec].toLowerCase()}</button>
        {!list.length && <p className="a-empty">Nothing yet. Add the first one.</p>}
        <Reorder.Group axis="y" values={list} onReorder={reorder} className="a-list">{list.map(x => <Card key={x.id} x={x} onEdit={() => setEdit(x)} onDelete={() => confirm('Delete this?') && patch(it => it.filter(i => i.id !== x.id))} onToggle={() => patch(it => it.map(i => i.id === x.id ? { ...i, draft: !i.draft } : i))} />)}</Reorder.Group></>}
      {sec === 'chapters' && CHAPTERS.map(c => <div className="box" key={c.key}>{[['title', 'Title', c.title], ['blurb', 'Description', c.blurb], ['interlude', 'Narration before it', LINES[c.key]]].map(([f, l, d]) => <label key={f}>{l}<input value={data.chapters[c.key]?.[f] ?? d} onChange={e => chap(c.key, f, e.target.value)} /></label>)}</div>)}
      {sec === 'gift' && <div className="box"><label>Their name<input value={data.name} onChange={e => set('name', e.target.value)} /></label><label>The date it started<input type="date" value={data.start} onChange={e => e.target.value && set('start', e.target.value)} /></label><label>Age (number of candles)<input type="number" min="1" max="30" value={data.age || ''} onChange={e => set('age', +e.target.value || 0)} /></label><label>Birthday letter<textarea rows="10" value={data.finalLetter} onChange={e => set('finalLetter', e.target.value)} /></label><label>Song (MP3 or M4A, under 8 MB)<input type="file" accept="audio/*" onChange={e => { const f = e.target.files[0]; if (!f) return; if (f.size > 8 * 1048576) return alert('Please pick a file under 8 MB.'); const r = new FileReader(); r.onload = () => { set('music', r.result); toast('Song added'); }; r.readAsDataURL(f); }} /></label>{data.music && <><audio controls src={data.music} /><button type="button" onClick={() => set('music', '')}>Remove song</button></>}<label>Secret note (behind the hidden star)<textarea rows="3" value={data.secret || ''} onChange={e => set('secret', e.target.value)} /></label></div>}
      {sec === 'publish' && <>
        <div className="box"><ol><li>Download <b>{FILE}</b>.</li><li>{PERSON ? <>Put it in the <b>people</b> folder inside your site folder.</> : <>Replace <b>content.json</b> in your site folder.</>}</li><li>Drag the site folder onto your Netlify site.</li></ol><button onClick={async () => { if (!confirm('Replace this browser\'s copy with the published version? Unpublished edits here will be lost.')) return; const p = await loadPublished(); if (p) { setData(p); toast('Loaded published version'); } else alert('Could not load the published file.'); }}>Load published version</button><p>Link to send: <b>{location.origin}/{PERSON && `#${PERSON}`}</b></p><button className="a-primary" onClick={download}>Download {FILE}</button><label>Import a content file<input type="file" accept="application/json" onChange={e => e.target.files[0] && imp(e.target.files[0])} /></label></div>
        <div className="box"><label>Make or edit a story for someone else<input placeholder="Their name" value={other} onChange={e => setOther(e.target.value)} onKeyDown={e => e.key === 'Enter' && open()} /></label><button className="a-primary" onClick={open}>Open their editor</button>{PERSON && <button onClick={() => { location.hash = 'admin'; }}>Back to the main story</button>}</div></>}
    </main>
    {edit && <Form e={edit} onCancel={() => setEdit(null)} onSave={save} />}
  </div>;
}
function Form({ e, onCancel, onSave }) {
  const [f, setF] = useState(e); const u = (k, v) => setF(s => ({ ...s, [k]: v }));
  const pick = async file => { if (!file) return; try { u('image', await shrink(file, 1300)); } catch { alert('Could not read that image. Try JPG or PNG.'); } };
  return <form className="drawer" onSubmit={ev => { ev.preventDefault(); if (!f.title?.trim() && !f.body?.trim() && !f.image) return alert('Add something first.'); onSave(f); }}>
    <div className="d-head"><h3>{TYPES[f.type]}</h3><button type="button" aria-label="Close" onClick={onCancel}><X /></button></div>{HINT[f.type] && <p>{HINT[f.type]}</p>}
    {FIELDS[f.type].map(k => k === 'image' ? <label key={k} className="drop" onDragOver={ev => ev.preventDefault()} onDrop={ev => { ev.preventDefault(); pick(ev.dataTransfer.files[0]); }}>{f.image ? <img src={f.image} alt="Preview" /> : <span>Tap or drop a photo</span>}<input type="file" accept="image/*" hidden onChange={ev => pick(ev.target.files[0])} /></label>
      : <label key={k}>{LABEL[k]}{k === 'body' || k === 'note' ? <textarea rows={4} value={f[k] || ''} onChange={ev => u(k, ev.target.value)} /> : <input type={k === 'date' ? 'date' : 'text'} value={f[k] || ''} onChange={ev => u(k, ev.target.value)} />}</label>)}
    <button className="a-primary">Save</button>
  </form>;
}
