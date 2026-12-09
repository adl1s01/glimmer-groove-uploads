window.YT = {
 W: ms => new Promise(r => setTimeout(r, ms)),
 all(root, pred) { let out = []; root.querySelectorAll('*').forEach(e => { if (pred(e)) out.push(e); if (e.shadowRoot) out = out.concat(YT.all(e.shadowRoot, pred)); }); return out; },
 async inject(urls, name) {
   const parts = []; for (const u of urls) { const r = await fetch(u + '?t=' + Date.now()); if (!r.ok) throw new Error('fetch ' + r.status + ' ' + u); parts.push(await r.blob()); }
   const f = new File(parts, name, { type: 'video/mp4' });
   const inp = YT.all(document, e => e.tagName === 'INPUT' && e.type === 'file' && !/image/.test(e.accept || ''))[0];
   const dt = new DataTransfer(); dt.items.add(f); inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true }));
   await YT.W(5000); return f.size;
 },
 setBox(el, txt) { el.focus(); document.execCommand('selectAll'); document.execCommand('insertText', false, txt); el.dispatchEvent(new Event('input', { bubbles: true })); el.blur(); },
 async fill(title, desc, cat, tags) {
   const boxes = [...document.querySelectorAll('ytcp-uploads-dialog #textbox')];
   YT.setBox(boxes[0], title); YT.setBox(boxes[1], desc); await YT.W(400);
   document.querySelector('ytcp-uploads-dialog #toggle-button')?.click(); await YT.W(1200);
   for (const n of ['VIDEO_MADE_FOR_KIDS_MFK', 'VIDEO_PAID_PRODUCT_PLACEMENT_NO', 'VIDEO_HAS_ALTERED_CONTENT_NO', 'REMIX_SOURCE_OPTION_OPT_OUT_AND_MUTE_DERIVATIVES']) { const r = document.querySelector(`ytcp-uploads-dialog tp-yt-paper-radio-button[name="${n}"]`); r?.scrollIntoView({ block: 'center' }); r?.click(); await YT.W(250); }
   const c = document.querySelector('ytcp-uploads-dialog #category ytcp-dropdown-trigger, ytcp-uploads-dialog #category [role=button]');
   c?.scrollIntoView({ block: 'center' }); c?.click(); await YT.W(700);
   [...document.querySelectorAll('tp-yt-paper-item')].filter(o => o.offsetParent !== null).find(o => o.innerText.trim().startsWith(cat))?.click(); await YT.W(400);
   if (tags) { const ti = document.querySelector('ytcp-uploads-dialog #tags-container input, ytcp-uploads-dialog input[placeholder="Добавьте тег"]') || YT.all(document, e => e.tagName === 'INPUT' && e.placeholder === 'Добавьте тег')[0];
     if (ti) { ti.focus(); ti.value = tags; ti.dispatchEvent(new Event('input', { bubbles: true })); ti.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, bubbles: true })); await YT.W(500); } }
   return JSON.stringify({ t: boxes[0].innerText.slice(0, 30), radios: [...document.querySelectorAll('ytcp-uploads-dialog tp-yt-paper-radio-button')].filter(r => r.getAttribute('aria-checked') === 'true').length, cat: document.querySelector('ytcp-uploads-dialog #category')?.innerText.slice(0, 25), chips: document.querySelectorAll('ytcp-uploads-dialog ytcp-chip').length });
 },
 async playlists(names) {
   const trig = document.querySelector('ytcp-uploads-dialog ytcp-video-metadata-playlists ytcp-dropdown-trigger, ytcp-uploads-dialog ytcp-video-metadata-playlists [role=button]');
   trig?.scrollIntoView({ block: 'center' }); trig?.click(); await YT.W(1500);
   const dlg = [...document.querySelectorAll('ytcp-playlist-dialog, tp-yt-paper-dialog')].filter(d => d.offsetParent !== null).pop();
   const items = dlg ? [...dlg.querySelectorAll('li, ytcp-ve, .playlist-item, [role=listitem]')] : [];
   let picked = 0;
   for (const it of items) { if (names.some(n => it.innerText.trim() === n)) { const cb = it.querySelector('ytcp-checkbox-lit, tp-yt-paper-checkbox, #checkbox') || it; if (cb.getAttribute('aria-checked') !== 'true') cb.click(); picked++; await YT.W(200); } }
   const done = [...(dlg || document).querySelectorAll('ytcp-button')].filter(b => b.offsetParent !== null && /^(OK|ОК|Готово)$/.test(b.innerText.trim())).pop(); done?.click(); await YT.W(800);
   return picked + ' | ' + (document.querySelector('ytcp-uploads-dialog ytcp-video-metadata-playlists')?.innerText || '').slice(0, 40);
 },
 async thumb(file) {
   const inp = YT.all(document, e => e.tagName === 'INPUT' && e.type === 'file' && /image/.test(e.accept || ''))[0];
   const dt = new DataTransfer(); dt.items.add(file); inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true })); await YT.W(5000);
 },
 async publishNow() {
   for (let i = 0; i < 4; i++) { const n = document.querySelector('ytcp-uploads-dialog #next-button'); if (!n || n.offsetParent === null) break; n.click(); await YT.W(1500); }
   const r = document.querySelector('ytcp-uploads-dialog tp-yt-paper-radio-button[name="PUBLIC"]'); r?.click(); await YT.W(700);
   const d = document.querySelector('ytcp-uploads-dialog #done-button'); const t = d?.innerText; d?.click(); await YT.W(6000);
   [...document.querySelectorAll('ytcp-button, button')].filter(b => b.offsetParent !== null && b.innerText.trim() === 'Закрыть').forEach(b => b.click()); await YT.W(800);
   return 'public=' + r?.getAttribute('aria-checked') + ' btn=' + t;
 },
};
'YT ready';
