# A Little Corner — for Ayfer
Run: `npm install && npm run dev` · Build: `npm run build` (deploy the `dist/` folder to Netlify/Vercel/Cloudflare Pages).

## Add your memories
Open `http://localhost:5173/#admin` (the editor is hidden from normal visitors), click **Edit archive**.
- New entries start as **drafts** and are hidden from the story. Untick "Draft" to publish. In `#admin` mode drafts are visible so you can preview.
- Entries: milestones, photographs, messages (one line per message, e.g. `Ayfer: ...`), little things (hidden detail = note), letters, appreciations. Reorder with ↑ ↓.
- Chapters tab: edit titles/descriptions. Final letter tab: the birthday letter + friendship start date.
- Photos are resized to 1600px on upload.

## Storage limits
Data lives in this browser's IndexedDB. It does NOT sync between devices, and clearing site data erases it.
Workflow: fill in everything on one device, **export a backup**, deploy, then import that backup on the device Ayfer will open it on. Real sync needs a backend (e.g. Supabase) later; the content layer is isolated in `src/data/store.js` for that.
"# ayfers16thbirthday" 
