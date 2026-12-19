window.YT = {
 W: ms => new Promise(r => setTimeout(r, ms)),
 all(root, pred) { let out = []; root.querySelectorAll('*').forEach(e => { if (pred(e)) out.push(e); if (e.shadowRoot) out = out.concat(YT.all(e.shadowRoot, pred)); }); return out; },
 vin() { return YT.all(document, e => e.tagName === 'INPUT' && e.type === 'file' && !/image/.test(e.accept || ''))[0]; },
 async inject(urls, name) { const parts = []; for (const u of urls) { const r = await fetch(u + '?t=' + Date.now()); if (!r.ok) throw new Error('fetch ' + r.status); parts.push(await r.blob()); }
   const f = new File(parts, name, { type: 'video/mp4' }); const inp = YT.vin(); const dt = new DataTransfer(); dt.items.add(f); inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true })); await YT.W(5000); return f.size; },
 setBox(el, txt) { el.focus(); document.execCommand('selectAll'); document.execCommand('insertText', false, txt); el.dispatchEvent(new Event('input', { bubbles: true })); el.blur(); },
 async fill(title, desc, cat) { const boxes = [...document.querySelectorAll('ytcp-uploads-dialog #textbox')]; YT.setBox(boxes[0], title); YT.setBox(boxes[1], desc); window.getSelection().removeAllRanges(); await YT.W(400);
   const more = () => !!document.querySelector('ytcp-uploads-dialog tp-yt-paper-radio-button[name="VIDEO_HAS_ALTERED_CONTENT_NO"]')?.offsetParent; if (!more()) { document.querySelector('ytcp-uploads-dialog #toggle-button')?.click(); await YT.W(1200); }
   for (const n of ['VIDEO_MADE_FOR_KIDS_MFK', 'VIDEO_PAID_PRODUCT_PLACEMENT_NO', 'VIDEO_HAS_ALTERED_CONTENT_NO', 'REMIX_SOURCE_OPTION_OPT_OUT_AND_MUTE_DERIVATIVES']) { const r = document.querySelector(`ytcp-uploads-dialog tp-yt-paper-radio-button[name="${n}"]`); r?.scrollIntoView({ block: 'center' }); if (r?.getAttribute('aria-checked') !== 'true') r?.click(); await YT.W(300); }
   const c = document.querySelector('ytcp-uploads-dialog #category ytcp-dropdown-trigger, ytcp-uploads-dialog #category [role=button]'); c?.scrollIntoView({ block: 'center' }); c?.click(); await YT.W(800);
   [...document.querySelectorAll('tp-yt-paper-item')].filter(o => o.offsetParent !== null).find(o => o.innerText.trim().startsWith(cat))?.click(); await YT.W(500);
   return [...document.querySelectorAll('ytcp-uploads-dialog tp-yt-paper-radio-button')].filter(r => r.getAttribute('aria-checked') === 'true').length + '/' + document.querySelector('ytcp-uploads-dialog #category')?.innerText.trim().slice(0, 12); },
 async playlists(names) { const trig = document.querySelector('ytcp-uploads-dialog ytcp-video-metadata-playlists ytcp-dropdown-trigger, ytcp-uploads-dialog ytcp-video-metadata-playlists [role=button]'); trig.scrollIntoView({ block: 'center' }); trig.click(); await YT.W(1500);
   const d = [...document.querySelectorAll('ytcp-playlist-dialog, tp-yt-paper-dialog')].filter(x => x.offsetParent !== null).pop();
   for (const c of d.querySelectorAll('ytcp-checkbox-lit')) { const nm = c.closest('li,ytcp-ve,[role=listitem]')?.innerText.trim(); const box = c.querySelector('#checkbox'); if (names.includes(nm) && box?.getAttribute('aria-checked') !== 'true') { box.click(); await YT.W(300); } }
   [...d.querySelectorAll('ytcp-button')].find(b => b.innerText.trim() === 'ОК')?.click(); await YT.W(1000); return 'pl'; },
 async thumbUrl(u) { const b = await (await fetch(u + '?t=' + Date.now())).blob(); const f = new File([b], 'thumb.jpg', { type: 'image/jpeg' }); const inp = YT.all(document, e => e.tagName === 'INPUT' && e.type === 'file' && /image/.test(e.accept || ''))[0]; if (!inp) return 'no thumb input'; const dt = new DataTransfer(); dt.items.add(f); inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true })); await YT.W(5000); return 'thumb ok'; },
 async publishNow() { for (let i = 0; i < 4; i++) { const n = document.querySelector('ytcp-uploads-dialog #next-button'); if (!n || n.offsetParent === null) break; n.click(); await YT.W(1500); }
   const r = document.querySelector('ytcp-uploads-dialog tp-yt-paper-radio-button[name="PUBLIC"]'); r?.click(); await YT.W(700); document.querySelector('ytcp-uploads-dialog #done-button')?.click(); await YT.W(3000);
   const cd = [...document.querySelectorAll('ytcp-dialog, tp-yt-paper-dialog')].filter(x => x.offsetParent && /Проверка видео/.test(x.innerText)).pop(); if (cd) { [...cd.querySelectorAll('ytcp-button')].find(b => b.offsetParent && b.innerText.trim() === 'Опубликовать')?.click(); await YT.W(5000); }
   await YT.closeAll(); return 'pub ' + r?.getAttribute('aria-checked'); },
 async closeAll() { for (const b of [...document.querySelectorAll('ytcp-button, button, tp-yt-paper-button')].filter(b => b.offsetParent && (b.innerText?.trim() === 'Закрыть' || b.getAttribute('aria-label') === 'Закрыть'))) { if (!b.closest('ytcp-uploads-dialog')) b.click(); } await YT.W(1500); },
 async openUpload() { await YT.closeAll(); if (document.querySelector('ytcp-uploads-dialog')?.offsetParent && YT.vin()) return true; document.querySelector('ytcp-button.ytcpAppHeaderCreateIcon')?.click(); await YT.W(1200); document.querySelector('#text-item-0')?.click(); await YT.W(3000); return !!YT.vin(); },
 limitMsg() { return (document.querySelector('ytcp-uploads-dialog')?.innerText || '').match(/24 час|лимит|пройдите проверку/i)?.[0] || ''; },
 async runBatch(B, items) { window.__log = window.__log || []; for (const e of items) { try { if (!await YT.openUpload()) { __log.push(e.name + ': no dialog'); break; }
     await YT.inject(e.urls || [B + e.file], e.name); await YT.W(8000); const lim = YT.limitMsg(); if (lim) { __log.push('LIMIT: ' + lim); break; }
     const f = await YT.fill(e.title, e.desc, e.cat); if (e.thumb) await YT.thumbUrl(B + e.thumb); if (e.pl && e.pl.length) await YT.playlists(e.pl);
     const p = await YT.publishNow(); __log.push(e.name + ' ' + f + ' ' + p); await YT.W(3000); } catch (err) { __log.push(e.name + ' ERR ' + err.message); break; } } __log.push('DONE'); }
};
'YT2 ready';
