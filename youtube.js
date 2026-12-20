// Upload direkte til YouTube (YouTube Data API v3, Google Identity Services i browseren).
// Kræver et OAuth-klient-id fra Google Cloud (se README). Uden id viser knappen en forklaring.
const YT_CLIENT_ID = '563346779903-he4inkheu0qkpag5dmks3ua345uoio69.apps.googleusercontent.com';
const YT_TX = {
  da: { btn: 'Upload til YouTube', priv: 'Synlighed', private: 'Privat', unlisted: 'Skjult (kun med link)', public: 'Offentlig', notSet: 'YouTube-upload er ikke slået til endnu. Ejeren af siden skal først oprette et Google-klient-id.', sign: 'Log ind med Google i vinduet, der åbner …', up: 'Uploader til YouTube: {p} %', done: 'Uploadet! Se videoen her:', err: 'Upload fejlede: ', ttl: 'Titel' },
  en: { btn: 'Upload to YouTube', priv: 'Visibility', private: 'Private', unlisted: 'Unlisted', public: 'Public', notSet: 'YouTube upload is not switched on yet. The site owner must first create a Google client ID.', sign: 'Sign in with Google in the window that opens …', up: 'Uploading to YouTube: {p} %', done: 'Uploaded! Watch it here:', err: 'Upload failed: ', ttl: 'Title' },
  de: { btn: 'Auf YouTube hochladen', priv: 'Sichtbarkeit', private: 'Privat', unlisted: 'Nicht gelistet', public: 'Öffentlich', notSet: 'YouTube-Upload ist noch nicht aktiviert. Der Betreiber der Seite muss zuerst eine Google-Client-ID anlegen.', sign: 'Melde dich im neuen Fenster mit Google an …', up: 'Lade auf YouTube hoch: {p} %', done: 'Hochgeladen! Hier ansehen:', err: 'Upload fehlgeschlagen: ', ttl: 'Titel' },
  es: { btn: 'Subir a YouTube', priv: 'Visibilidad', private: 'Privado', unlisted: 'Oculto', public: 'Público', notSet: 'La subida a YouTube aún no está activada. El dueño de la página debe crear primero un ID de cliente de Google.', sign: 'Inicia sesión con Google en la ventana que se abre …', up: 'Subiendo a YouTube: {p} %', done: '¡Subido! Míralo aquí:', err: 'Error al subir: ', ttl: 'Título' }
};
const ytT = (k, o) => { const s = (YT_TX[typeof UI !== 'undefined' ? UI : 'da'] || YT_TX.en)[k] || ''; return o ? s.replace('{p}', o.p) : s };

(function () {
  const save = document.getElementById('vidSave'); if (!save) return;
  const box = document.createElement('div'); box.className = 'ytbox'; box.hidden = true;
  box.innerHTML = '<label class="ytl"><span data-yt="ttl"></span><input id="ytTitle" maxlength="100"></label>' +
    '<label class="ytl"><span data-yt="priv"></span><select id="ytPriv"><option value="private"></option><option value="unlisted"></option><option value="public"></option></select></label>' +
    '<button type="button" class="go yt" id="ytBtn"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15.1V8.9l5.8 3.1z"/></svg><span data-yt="btn"></span></button>' +
    '<div class="prog" id="ytBar" hidden><i></i></div><p class="note" id="ytState" aria-live="polite"></p>';
  save.after(box);
  const txt = () => {
    box.querySelectorAll('[data-yt]').forEach(e => e.textContent = ytT(e.dataset.yt));
    const o = box.querySelectorAll('#ytPriv option'); ['private', 'unlisted', 'public'].forEach((k, i) => o[i].textContent = ytT(k));
  };
  txt();
  if (typeof applyUI === 'function') { const a = applyUI; applyUI = function () { const r = a.apply(this, arguments); txt(); return r } }
  new MutationObserver(() => {
    box.hidden = save.hidden;
    if (!save.hidden && typeof cur !== 'undefined' && cur && cur.res) {
      const len = +(cur.input && cur.input.len) || 45, t = String(cur.res.title || (cur.res.titles || [])[0] || 'Stickman').slice(0, 90);
      document.getElementById('ytTitle').value = len <= 180 && !/#shorts/i.test(t) ? t + ' #shorts' : t;
    }
  }).observe(save, { attributes: true, attributeFilter: ['hidden'] });

  let token = null, tokenExp = 0;
  function getToken() {
    return new Promise((res, rej) => {
      if (token && Date.now() < tokenExp) return res(token);
      const go = () => {
        const c = google.accounts.oauth2.initTokenClient({
          client_id: YT_CLIENT_ID, scope: 'https://www.googleapis.com/auth/youtube.upload',
          callback: r => { if (r.error) return rej(new Error(r.error)); token = r.access_token; tokenExp = Date.now() + (r.expires_in - 60) * 1000; res(token) },
          error_callback: e => rej(new Error(e && e.type || 'popup'))
        });
        c.requestAccessToken();
      };
      if (window.google && google.accounts) return go();
      const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = go; s.onerror = () => rej(new Error('gsi')); document.head.appendChild(s);
    });
  }
  const st = document.getElementById('ytState'), bar = document.getElementById('ytBar');
  document.getElementById('ytBtn').addEventListener('click', async e => {
    const btn = e.currentTarget;
    if (!YT_CLIENT_ID) { st.textContent = ytT('notSet'); return }
    if (typeof lastVideo === 'undefined' || !lastVideo) return;
    btn.disabled = true;
    try {
      st.textContent = ytT('sign');
      const tk = await getToken();
      const r = cur && cur.res || {}, tags = String(r.caption || '').match(/#[\p{L}\d_]+/gu) || [];
      const meta = {
        snippet: { title: document.getElementById('ytTitle').value.trim() || 'Stickman', description: String(r.caption || ''), tags: tags.map(x => x.slice(1)).slice(0, 15), categoryId: '24' },
        status: { privacyStatus: document.getElementById('ytPriv').value, selfDeclaredMadeForKids: false, containsSyntheticMedia: true }
      };
      const init = await fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', {
        method: 'POST', headers: { Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': lastVideo.blob.type || 'video/webm', 'X-Upload-Content-Length': lastVideo.blob.size },
        body: JSON.stringify(meta)
      });
      if (!init.ok) throw new Error(init.status + ' ' + (await init.text()).slice(0, 200));
      const url = init.headers.get('Location');
      bar.hidden = false;
      const id = await new Promise((res, rej) => {
        const x = new XMLHttpRequest(); x.open('PUT', url); x.setRequestHeader('Authorization', 'Bearer ' + tk);
        x.upload.onprogress = ev => { const p = Math.round(ev.loaded / ev.total * 100); bar.firstElementChild.style.width = p + '%'; st.textContent = ytT('up', { p }) };
        x.onload = () => { try { if (x.status >= 300) throw new Error(x.status + ' ' + x.responseText.slice(0, 200)); res(JSON.parse(x.responseText).id) } catch (er) { rej(er) } };
        x.onerror = () => rej(new Error('net')); x.send(lastVideo.blob);
      });
      st.textContent = ytT('done') + ' ';
      const a = document.createElement('a'); a.href = 'https://youtu.be/' + encodeURIComponent(id); a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'youtu.be/' + id; st.appendChild(a);
    } catch (er) { st.textContent = ytT('err') + (er && er.message || er) }
    btn.disabled = false;
  });
})();
