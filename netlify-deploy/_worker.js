const ADMIN_HTML = "<!doctype html>\n<html lang=\"fr\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n<meta name=\"robots\" content=\"noindex, nofollow\">\n<title>Admin HOMALS</title>\n<style>\n*{box-sizing:border-box}\n[hidden]{display:none !important}\nbody{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#f4f4f2;color:#1a1a1a;font-size:15px}\nbutton,input,textarea,select{font:inherit}\n.wrap{max-width:900px;margin:0 auto;padding:20px 16px 120px}\nh1{font-size:22px;margin:0}\n.top{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:16px}\n.top .btn{padding:8px 12px;white-space:nowrap}\n.tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:18px}\n.tabs button{border:1px solid #ccc;background:#fff;border-radius:999px;padding:8px 14px;cursor:pointer}\n.tabs button.on{background:#1a1a1a;color:#fff;border-color:#1a1a1a}\n.card{background:#fff;border:1px solid #ddd;border-radius:10px;padding:14px;margin-bottom:12px}\n.card-head{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px}\n.card-head strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.tools{display:flex;gap:6px;flex-shrink:0}\n.tools button{border:1px solid #ccc;background:#fff;border-radius:6px;padding:4px 10px;cursor:pointer}\n.tools .del{color:#b00020;border-color:#e3b3b9}\nlabel{display:block;font-size:13px;color:#555;margin:10px 0 4px}\ninput[type=text],input[type=url],input[type=email],input[type=date],textarea{width:100%;padding:9px 10px;border:1px solid #ccc;border-radius:6px;background:#fff}\ntextarea{min-height:150px;resize:vertical;line-height:1.45}\n.img-field{display:flex;gap:12px;align-items:center;flex-wrap:wrap}\n.img-field img{width:96px;height:96px;object-fit:cover;border-radius:6px;background:#eee;border:1px solid #ddd}\n.btn{border:0;border-radius:8px;padding:11px 18px;cursor:pointer;font-weight:600}\n.btn-main{background:#1a1a1a;color:#fff}\n.btn-light{background:#fff;border:1px solid #ccc}\n.add{width:100%;border:1.5px dashed #999;background:transparent;border-radius:10px;padding:12px;cursor:pointer;margin-bottom:12px;font-weight:600}\n.hint{color:#666;font-size:13px;margin:0 0 14px}\n.bar{position:fixed;left:0;right:0;bottom:0;background:#fff;border-top:1px solid #ddd;padding:12px 16px;display:flex;justify-content:center;gap:12px;align-items:center;flex-wrap:wrap}\n#msg{font-size:14px}\n.ok{color:#1b7a36}.err{color:#b00020}\n.login{max-width:360px;margin:12vh auto;background:#fff;border:1px solid #ddd;border-radius:12px;padding:24px}\n.check{display:flex;gap:8px;align-items:center;margin-top:10px}\n:focus-visible{outline:2px solid #2b59ff;outline-offset:2px}\n</style>\n</head>\n<body>\n<div id=\"login\" class=\"login\" hidden>\n  <h1>Admin HOMALS</h1>\n  <form id=\"loginForm\">\n    <label for=\"pw\">Mot de passe</label>\n    <input id=\"pw\" type=\"password\" autocomplete=\"current-password\" required>\n    <p id=\"loginMsg\" class=\"err\" role=\"alert\"></p>\n    <button class=\"btn btn-main\" type=\"submit\">Se connecter</button>\n  </form>\n</div>\n\n<div id=\"app\" class=\"wrap\" hidden>\n  <div class=\"top\">\n    <h1>Admin HOMALS</h1>\n    <div style=\"display:flex;gap:8px\">\n      <a class=\"btn btn-light\" href=\"/\" target=\"_blank\" rel=\"noopener\" style=\"text-decoration:none;color:inherit\">Voir le site</a>\n      <button class=\"btn btn-light\" id=\"logout\" type=\"button\">Déconnexion</button>\n    </div>\n  </div>\n  <nav class=\"tabs\" id=\"tabs\"></nav>\n  <div id=\"panel\"></div>\n</div>\n\n<div class=\"bar\" id=\"bar\" hidden>\n  <span id=\"msg\" role=\"status\"></span>\n  <button class=\"btn btn-light\" id=\"undo\" type=\"button\">Annuler la dernière publication</button>\n  <button class=\"btn btn-main\" id=\"save\" type=\"button\">Enregistrer et publier</button>\n</div>\n\n<script>\nvar SECTIONS = [\n  { id: 'sorties', label: 'Nouveautés', path: 'sorties', list: true, addTop: true, hint: 'Les sorties mises en avant en haut du site. La première de la liste s’affiche en premier.',\n    title: function (x) { return (x.titre || 'Nouvelle sortie') + (x.artiste ? ' · ' + x.artiste : ''); },\n    fields: [['titre', 'Titre'], ['artiste', 'Artiste'], ['etiquette', 'Petite étiquette (ex : 2026 · Remix)'], ['cover', 'Cover', 'image'], ['lien', 'Lien (smartlink)', 'url']] },\n  { id: 'dates', label: 'Dates de concert', path: 'dates', list: true, addTop: true, hint: 'Le site range tout seul les dates en « à venir » ou « passées » selon le jour.',\n    title: function (x) { return (x.date || '????') + ' · ' + (x.evenement || 'Nouvelle date') + (x.lieu ? ', ' + x.lieu : ''); },\n    fields: [['evenement', 'Événement / club'], ['lieu', 'Ville'], ['date', 'Date', 'date'], ['lien', 'Lien billetterie (optionnel)', 'url']] },\n  { id: 'photos-principales', label: 'Photos principales', fields: [['bio.photo', 'Photo de la bio (« Qui est HOMALS ? »)', 'image'], ['bio.credit_photo', 'Crédit de la photo de la bio (s’affiche au clic)'], ['bio.lien_credit_photo', 'Lien du crédit (optionnel, ex : Instagram du photographe)', 'url'], ['infos.photo_accueil', 'Grande photo d’accueil', 'image']] },\n  { id: 'titres', label: 'Tous les singles', path: 'titres', list: true, addTop: true, hint: 'La liste qui s’ouvre depuis la discographie. Le premier = le plus récent.',\n    title: function (x) { return (x.titre || 'Nouveau titre') + (x.artistes ? ' · ' + x.artistes : ''); },\n    fields: [['titre', 'Titre'], ['artistes', 'Artistes'], ['spotify', 'Lien Spotify', 'url'], ['youtube', 'Lien YouTube', 'url'], ['soundcloud', 'Lien SoundCloud', 'url'], ['apple_music', 'Lien Apple Music', 'url'], ['deezer', 'Lien Deezer', 'url']] },\n  { id: 'projets', label: 'Discographie', path: 'projets', list: true, addTop: true,\n    title: function (x) { return (x.titre || 'Nouveau projet') + (x.annee ? ' (' + x.annee + ')' : ''); },\n    fields: [['titre', 'Titre'], ['annee', 'Année'], ['cover', 'Cover', 'image'], ['lien', 'Lien', 'url'], ['ouvre_liste_singles', 'Ce bouton ouvre la liste de tous les singles', 'bool']] },\n  { id: 'bio', label: 'Bio', fields: [['bio.texte_fr', 'Texte FR (ligne vide = nouveau paragraphe, **mots** = gras)', 'textarea'], ['bio.phrase_finale_fr', 'Phrase finale FR'], ['bio.texte_en', 'Texte EN', 'textarea'], ['bio.phrase_finale_en', 'Phrase finale EN'], ['bio.genres', 'Genres (séparés par des virgules)', 'tags']] },\n  { id: 'photos', label: 'Galerie', path: 'photos', list: true,\n    title: function (x) { return x.credit ? 'Photo de ' + x.credit : 'Photo'; },\n    fields: [['photo', 'Photo', 'image'], ['credit', 'Crédit (optionnel)'], ['lien_credit', 'Lien du crédit (optionnel)', 'url']] },\n  { id: 'contacts', label: 'Contacts', path: 'infos.contacts', list: true,\n    title: function (x) { return (x.titre_fr || 'Contact') + (x.email ? ' · ' + x.email : ''); },\n    fields: [['titre_fr', 'Titre FR'], ['titre_en', 'Titre EN'], ['description_fr', 'Description FR'], ['description_en', 'Description EN'], ['email', 'Email', 'email']] },\n  { id: 'liens', label: 'Liens & réseaux', fields: [['infos.email', 'Email du pied de page', 'email'], ['infos.lien_epk', 'Lien press kit', 'url'], ['infos.lien_suivre_nouveautes', 'Lien « suivre les nouveautés »', 'url'], ['infos.lien_songkick', 'Lien Songkick', 'url']],\n    sub: { path: 'reseaux', label: 'Réseaux sociaux', title: function (x) { return x.nom || 'Nouveau réseau'; }, fields: [['nom', 'Nom (Instagram, Spotify, TikTok…)'], ['lien', 'Lien', 'url']] } }\n];\n\nvar data = null, current = 'sorties', dirty = false;\nvar $ = function (id) { return document.getElementById(id); };\n\nfunction api(path, opts) {\n  opts = opts || {};\n  opts.headers = Object.assign({ 'X-Homals-Admin': '1' }, opts.headers || {});\n  opts.credentials = 'same-origin';\n  return fetch(path, opts).then(function (r) {\n    return r.json().catch(function () { return {}; }).then(function (b) { if (!r.ok) { var e = new Error(b.error || 'Erreur ' + r.status); e.status = r.status; throw e; } return b; });\n  });\n}\nfunction get(obj, path) { return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, obj); }\nfunction set(obj, path, val) { var ks = path.split('.'), o = obj; for (var i = 0; i < ks.length - 1; i++) { if (o[ks[i]] == null) o[ks[i]] = {}; o = o[ks[i]]; } o[ks[ks.length - 1]] = val; }\nfunction el(tag, attrs, kids) {\n  var e = document.createElement(tag);\n  for (var k in (attrs || {})) { if (k === 'text') e.textContent = attrs[k]; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]); else e.setAttribute(k, attrs[k]); }\n  (kids || []).forEach(function (c) { if (c) e.appendChild(c); });\n  return e;\n}\nfunction touch() { dirty = true; msg('Modifications pas encore publiées.', ''); }\nfunction msg(t, cls) { var m = $('msg'); m.textContent = t; m.className = cls || ''; }\nvar uid = 0;\n\nfunction field(obj, def, onTitle) {\n  var key = def[0], label = def[1], type = def[2] || 'text', id = 'f' + (++uid);\n  var val = get(obj, key);\n  var wrap = el('div');\n  if (type === 'bool') {\n    var cb = el('input', { type: 'checkbox', id: id });\n    cb.checked = !!val;\n    cb.addEventListener('change', function () { set(obj, key, cb.checked); touch(); });\n    wrap.appendChild(el('div', { 'class': 'check' }, [cb, el('label', { 'for': id, text: label, style: 'margin:0' })]));\n    return wrap;\n  }\n  wrap.appendChild(el('label', { 'for': id, text: label }));\n  if (type === 'image') {\n    var prev = el('img', { alt: '' });\n    var show = function () { var v = get(obj, key); if (v) prev.src = v; else prev.removeAttribute('src'); };\n    show();\n    var file = el('input', { type: 'file', id: id, accept: 'image/jpeg,image/png,image/webp,image/gif' });\n    var st = el('span', { 'class': 'hint' });\n    file.addEventListener('change', function () {\n      var f = file.files[0]; if (!f) return;\n      st.textContent = 'Envoi…'; st.className = 'hint';\n      shrink(f).then(function (blob) {\n        return api('/api/upload', { method: 'POST', headers: { 'Content-Type': blob.type }, body: blob });\n      }).then(function (r) { set(obj, key, r.url); show(); st.textContent = 'Image envoyée, pense à publier.'; touch(); })\n        .catch(function (e) { st.textContent = e.message; st.className = 'err'; });\n    });\n    wrap.appendChild(el('div', { 'class': 'img-field' }, [prev, file, st]));\n    return wrap;\n  }\n  var input;\n  if (type === 'textarea') { input = el('textarea', { id: id }); input.value = val || ''; }\n  else if (type === 'tags') { input = el('input', { type: 'text', id: id }); input.value = (val || []).join(', '); }\n  else { input = el('input', { type: type === 'url' ? 'url' : type, id: id }); input.value = val || ''; }\n  input.addEventListener('input', function () {\n    set(obj, key, type === 'tags' ? input.value.split(',').map(function (s) { return s.trim(); }).filter(Boolean) : input.value);\n    touch(); if (onTitle) onTitle();\n  });\n  wrap.appendChild(input);\n  return wrap;\n}\n\n// Réduit les photos trop grandes avant l'envoi (2000 px max, JPEG)\nfunction shrink(f) {\n  if (f.type === 'image/gif' || f.size < 600 * 1024) return Promise.resolve(f);\n  return new Promise(function (res) {\n    var img = new Image(), u = URL.createObjectURL(f);\n    img.onload = function () {\n      var s = Math.min(1, 2000 / Math.max(img.width, img.height));\n      var c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);\n      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);\n      c.toBlob(function (b) { URL.revokeObjectURL(u); res(b && b.size < f.size ? b : f); }, f.type === 'image/png' ? 'image/png' : 'image/jpeg', 0.86);\n    };\n    img.onerror = function () { res(f); };\n    img.src = u;\n  });\n}\n\nfunction listEditor(listPath, sec, container) {\n  var arr = get(data, listPath);\n  if (!Array.isArray(arr)) { arr = []; set(data, listPath, arr); }\n  var add = el('button', { 'class': 'add', type: 'button', text: '+ Ajouter', onclick: function () {\n    var item = {}; sec.fields.forEach(function (f) { item[f[0]] = f[2] === 'bool' ? false : ''; });\n    if (sec.addTop) arr.unshift(item); else arr.push(item);\n    touch(); render();\n  } });\n  container.appendChild(add);\n  arr.forEach(function (item, i) {\n    var head = el('strong', { text: sec.title(item) });\n    var retitle = function () { head.textContent = sec.title(item); };\n    var tools = el('div', { 'class': 'tools' }, [\n      el('button', { type: 'button', text: '↑', 'aria-label': 'Monter', onclick: function () { if (i > 0) { arr.splice(i - 1, 0, arr.splice(i, 1)[0]); touch(); render(); } } }),\n      el('button', { type: 'button', text: '↓', 'aria-label': 'Descendre', onclick: function () { if (i < arr.length - 1) { arr.splice(i + 1, 0, arr.splice(i, 1)[0]); touch(); render(); } } }),\n      el('button', { type: 'button', 'class': 'del', text: 'Supprimer', onclick: function () { if (confirm('Supprimer « ' + sec.title(item) + ' » ?')) { arr.splice(i, 1); touch(); render(); } } })\n    ]);\n    var card = el('div', { 'class': 'card' }, [el('div', { 'class': 'card-head' }, [head, tools])]);\n    sec.fields.forEach(function (f) { card.appendChild(field(item, f, retitle)); });\n    container.appendChild(card);\n  });\n}\n\nfunction render() {\n  var tabs = $('tabs'); tabs.innerHTML = '';\n  SECTIONS.forEach(function (s) {\n    tabs.appendChild(el('button', { type: 'button', 'class': s.id === current ? 'on' : '', text: s.label, onclick: function () { current = s.id; render(); } }));\n  });\n  var sec = SECTIONS.filter(function (s) { return s.id === current; })[0];\n  var p = $('panel'); p.innerHTML = '';\n  if (sec.hint) p.appendChild(el('p', { 'class': 'hint', text: sec.hint }));\n  if (sec.list) listEditor(sec.path, sec, p);\n  else {\n    var card = el('div', { 'class': 'card' });\n    sec.fields.forEach(function (f) { card.appendChild(field(data, f)); });\n    p.appendChild(card);\n    if (sec.sub) { p.appendChild(el('h2', { text: sec.sub.label, style: 'font-size:17px;margin:22px 0 10px' })); listEditor(sec.sub.path, sec.sub, p); }\n  }\n}\n\nfunction start() {\n  api('/api/content').then(function (d) {\n    data = d; $('login').hidden = true; $('app').hidden = false; $('bar').hidden = false; render();\n  }).catch(function (e) {\n    if (e.status === 401) { $('login').hidden = false; $('app').hidden = true; $('bar').hidden = true; $('pw').focus(); }\n    else { $('login').hidden = false; $('loginMsg').textContent = e.message; }\n  });\n}\n\n$('loginForm').addEventListener('submit', function (ev) {\n  ev.preventDefault(); $('loginMsg').textContent = '';\n  api('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: $('pw').value }) })\n    .then(function () { $('pw').value = ''; start(); })\n    .catch(function (e) { $('loginMsg').textContent = e.message; });\n});\n$('logout').addEventListener('click', function () {\n  if (dirty && !confirm('Des modifications ne sont pas publiées. Se déconnecter quand même ?')) return;\n  api('/api/logout', { method: 'POST' }).then(function () { dirty = false; location.reload(); });\n});\n$('save').addEventListener('click', function () {\n  msg('Publication…', '');\n  api('/api/content', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })\n    .then(function () { dirty = false; msg('Publié. Le site est à jour.', 'ok'); })\n    .catch(function (e) { msg(e.message, 'err'); if (e.status === 401) start(); });\n});\n$('undo').addEventListener('click', function () {\n  if (!confirm('Remettre le site comme avant la dernière publication ?')) return;\n  api('/api/restore', { method: 'POST' }).then(function () { dirty = false; msg('Version précédente remise en ligne.', 'ok'); start(); })\n    .catch(function (e) { msg(e.message, 'err'); });\n});\nwindow.addEventListener('beforeunload', function (e) { if (dirty) { e.preventDefault(); e.returnValue = ''; } });\nstart();\n</script>\n</body>\n</html>\n";

// Rendu du site HOMALS : template + contenu -> HTML. Utilisé par build.js et par le worker admin.
function renderSite(template, data) {
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const img = (p) => esc(String(p || '').replace(/^\//, ''));
  const bold = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

  const infos = data.infos || {};
  const reseaux = data.reseaux || [];
  const sorties = data.sorties || [];
  const projets = data.projets || [];
  const titres = data.titres || [];
  const dates = (data.dates || []).filter((d) => d && d.evenement);
  const bio = data.bio || {};
  const photos = (data.photos || []).filter((p) => p && p.photo);

  const CLASSES = { instagram: 'mq-ig', spotify: 'mq-sp', soundcloud: 'mq-sc', tiktok: 'mq-tt', 'apple music': 'mq-am',
    'twitter / x': 'mq-tw', twitter: 'mq-tw', x: 'mq-tw', facebook: 'mq-fb', bandcamp: 'mq-ap' };
  const cls = (n) => CLASSES[String(n).toLowerCase().trim()] || 'mq-ap';

  const ICONS = {"instagram": "M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077", "spotify": "M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z", "soundcloud": "M23.999 14.165c-.052 1.796-1.612 3.169-3.4 3.169h-8.18a.68.68 0 0 1-.675-.683V7.862a.747.747 0 0 1 .452-.724s.75-.513 2.333-.513a5.364 5.364 0 0 1 2.763.755 5.433 5.433 0 0 1 2.57 3.54c.282-.08.574-.121.868-.12.884 0 1.73.358 2.347.992s.948 1.49.922 2.373ZM10.721 8.421c.247 2.98.427 5.697 0 8.672a.264.264 0 0 1-.53 0c-.395-2.946-.22-5.718 0-8.672a.264.264 0 0 1 .53 0ZM9.072 9.448c.285 2.659.37 4.986-.006 7.655a.277.277 0 0 1-.55 0c-.331-2.63-.256-5.02 0-7.655a.277.277 0 0 1 .556 0Zm-1.663-.257c.27 2.726.39 5.171 0 7.904a.266.266 0 0 1-.532 0c-.38-2.69-.257-5.21 0-7.904a.266.266 0 0 1 .532 0Zm-1.647.77a26.108 26.108 0 0 1-.008 7.147.272.272 0 0 1-.542 0 27.955 27.955 0 0 1 0-7.147.275.275 0 0 1 .55 0Zm-1.67 1.769c.421 1.865.228 3.5-.029 5.388a.257.257 0 0 1-.514 0c-.21-1.858-.398-3.549 0-5.389a.272.272 0 0 1 .543 0Zm-1.655-.273c.388 1.897.26 3.508-.01 5.412-.026.28-.514.283-.54 0-.244-1.878-.347-3.54-.01-5.412a.283.283 0 0 1 .56 0Zm-1.668.911c.4 1.268.257 2.292-.026 3.572a.257.257 0 0 1-.514 0c-.241-1.262-.354-2.312-.023-3.572a.283.283 0 0 1 .563 0Z", "tiktok": "M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z", "apple music": "M23.994 6.124a9.23 9.23 0 00-.24-2.19c-.317-1.31-1.062-2.31-2.18-3.043a5.022 5.022 0 00-1.877-.726 10.496 10.496 0 00-1.564-.15c-.04-.003-.083-.01-.124-.013H5.986c-.152.01-.303.017-.455.026-.747.043-1.49.123-2.193.4-1.336.53-2.3 1.452-2.865 2.78-.192.448-.292.925-.363 1.408-.056.392-.088.785-.1 1.18 0 .032-.007.062-.01.093v12.223c.01.14.017.283.027.424.05.815.154 1.624.497 2.373.65 1.42 1.738 2.353 3.234 2.801.42.127.856.187 1.293.228.555.053 1.11.06 1.667.06h11.03a12.5 12.5 0 001.57-.1c.822-.106 1.596-.35 2.295-.81a5.046 5.046 0 001.88-2.207c.186-.42.293-.87.37-1.324.113-.675.138-1.358.137-2.04-.002-3.8 0-7.595-.003-11.393zm-6.423 3.99v5.712c0 .417-.058.827-.244 1.206-.29.59-.76.962-1.388 1.14-.35.1-.706.157-1.07.173-.95.045-1.773-.6-1.943-1.536a1.88 1.88 0 011.038-2.022c.323-.16.67-.25 1.018-.324.378-.082.758-.153 1.134-.24.274-.063.457-.23.51-.516a.904.904 0 00.02-.193c0-1.815 0-3.63-.002-5.443a.725.725 0 00-.026-.185c-.04-.15-.15-.243-.304-.234-.16.01-.318.035-.475.066-.76.15-1.52.303-2.28.456l-2.325.47-1.374.278c-.016.003-.032.01-.048.013-.277.077-.377.203-.39.49-.002.042 0 .086 0 .13-.002 2.602 0 5.204-.003 7.805 0 .42-.047.836-.215 1.227-.278.64-.77 1.04-1.434 1.233-.35.1-.71.16-1.075.172-.96.036-1.755-.6-1.92-1.544-.14-.812.23-1.685 1.154-2.075.357-.15.73-.232 1.108-.31.287-.06.575-.116.86-.177.383-.083.583-.323.6-.714v-.15c0-2.96 0-5.922.002-8.882 0-.123.013-.25.042-.37.07-.285.273-.448.546-.518.255-.066.515-.112.774-.165.733-.15 1.466-.296 2.2-.444l2.27-.46c.67-.134 1.34-.27 2.01-.403.22-.043.442-.088.663-.106.31-.025.523.17.554.482.008.073.012.148.012.223.002 1.91.002 3.822 0 5.732z", "x": "M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z", "facebook": "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z", "bandcamp": "M0 18.75l7.437-13.5H24l-7.438 13.5H0z", "youtube": "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z", "deezer": "M.693 10.024c.381 0 .693-1.256.693-2.807 0-1.55-.312-2.807-.693-2.807C.312 4.41 0 5.666 0 7.217s.312 2.808.693 2.808ZM21.038 1.56c-.364 0-.684.805-.91 2.096C19.765 1.446 19.184 0 18.526 0c-.78 0-1.464 2.036-1.784 5-.312-2.158-.788-3.536-1.325-3.536-.745 0-1.386 2.704-1.62 6.472-.442-1.932-1.083-3.145-1.793-3.145s-1.35 1.213-1.793 3.145c-.242-3.76-.874-6.463-1.628-6.463-.537 0-1.013 1.378-1.325 3.535C6.938 2.036 6.262 0 5.474 0c-.658 0-1.247 1.447-1.602 3.665-.217-1.291-.546-2.105-.91-2.105-.675 0-1.221 2.807-1.221 6.272 0 3.466.546 6.273 1.221 6.273.277 0 .537-.476.736-1.273.32 2.928.996 4.938 1.776 4.938.606 0 1.143-1.204 1.507-3.11.251 3.622.875 6.195 1.602 6.195.46 0 .875-1.023 1.187-2.677C10.142 21.6 11 24 12.004 24c1.005 0 1.863-2.4 2.235-5.822.312 1.654.727 2.677 1.186 2.677.728 0 1.352-2.573 1.603-6.195.364 1.906.9 3.11 1.507 3.11.78 0 1.455-2.01 1.775-4.938.208.797.46 1.273.737 1.273.675 0 1.22-2.807 1.22-6.273-.008-3.457-.553-6.272-1.23-6.272ZM23.307 10.024c.381 0 .693-1.256.693-2.807 0-1.55-.312-2.807-.693-2.807-.381 0-.693 1.256-.693 2.807s.312 2.808.693 2.808Z"};
  const ICON_ALIAS = { 'twitter / x': 'x', twitter: 'x', 'apple': 'apple music', 'applemusic': 'apple music' };
  const iconFor = (n) => { const k = String(n || '').toLowerCase().trim(); return ICONS[ICON_ALIAS[k] || k]; };
  const bandeauOnce = reseaux.map((r) => {
    const d = iconFor(r.nom);
    return d
      ? `  <a href="${esc(r.lien)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(r.nom)}" title="${esc(r.nom)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg></a>`
      : `  <a href="${esc(r.lien)}" target="_blank" rel="noopener noreferrer" class="soc-txt">${esc(r.nom)}</a>`;
  }).join('\n');
  const footerLiens = reseaux.map((r) =>
    `    <li><a href="${esc(r.lien)}" target="_blank" rel="noopener noreferrer">${esc(r.nom)}</a></li>`).join('\n');

  const nouveautes = sorties.map((s) => `      <a href="${esc(s.lien)}" target="_blank" class="new-card" rel="noopener noreferrer">
          <div class="new-cover">
            <img decoding="async" loading="lazy" src="${img(s.cover)}" alt="${esc(s.titre)}">
            <div class="new-play"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3.5v9l7.5-4.5z" fill="currentColor"/></svg></div>
          </div>
          <div class="new-body">
            <div class="new-title">${esc(s.titre)}</div>
            <div class="new-artist">${esc(s.artiste)}</div>
            <div class="new-tag">${esc(s.etiquette)}</div>
          </div>
        </a>`).join('\n\n');

  const discoOnce = projets.map((p) => {
    const a = p.ouvre_liste_singles
      ? `<a href="javascript:void(0)" onclick="openDiscoOverlay()" class="disco-row" style="cursor:pointer">`
      : `<a href="${esc(p.lien)}" target="_blank" class="disco-row" rel="noopener noreferrer">`;
    return `      ${a}
          <div class="disco-thumb"><img decoding="async" loading="lazy" src="${img(p.cover)}" alt="${esc(p.titre)}"></div>
          <span class="disco-name">${esc(p.titre)}</span>
          <span class="disco-year">${esc(p.annee)}</span>
        </a>`;
  }).join('\n');

  const singlesJs = JSON.stringify(titres.map((t) => ({
    t: esc(t.titre), a: esc(t.artistes), sp: t.spotify || '', yt: t.youtube || '', sc: t.soundcloud || '', am: t.apple_music || '', dz: t.deezer || '',
  })), null, 1).replace(/</g, '\\u003c');

  // Dates : triées, séparées à venir / passées (re-vérifié dans le navigateur au cas où une date passe entre deux publications)
  const today = new Date().toISOString().slice(0, 10);
  const sorted = [...dates].sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const avenir = sorted.filter((d) => String(d.date) >= today);
  const passees = sorted.filter((d) => String(d.date) < today).reverse();
  const nomDate = (d) => esc(d.evenement) + (d.lieu ? ', ' + esc(d.lieu) : '');
  const MFR = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
  const MEN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const lienNom = (d) => d.lien ? `<a href="${esc(d.lien)}" target="_blank" rel="noopener" style="color:inherit;text-decoration:none;">${nomDate(d)}</a>` : nomDate(d);
  const dateAvenir = (d) => {
    const [y, m, j] = String(d.date).split('-').map(Number);
    return `        <div class="li" data-date="${esc(d.date)}" data-nom="${esc(nomDate(d))}"><span class="li-n" style="color:var(--accent)"><span class="t-fr on">${j} ${MFR[m - 1]}</span><span class="t-en">${MEN[m - 1]} ${j}</span></span><div><div class="li-name">${lienNom(d)}</div></div></div>`;
  };
  const VIDE = `        <div class="li li-vide">
            <span class="li-n"></span>
            <div><div class="li-name" style="color:var(--muted);"><span class="t-fr on">Pas de date annoncée pour l'instant</span><span class="t-en">No upcoming shows yet</span></div></div>
          </div>`;
  const datesAvenir = avenir.length ? avenir.map(dateAvenir).join('\n') : VIDE;
  const datesPassees = passees.map((d, i) =>
    `        <div class="li"><span class="li-n">${String(d.date).slice(0, 4)}</span><div><div class="li-name">${lienNom(d)}</div></div></div>`).join('\n') +
  `
  <script>
  (function(){
    var t=new Date();t.setHours(0,0,0,0);var iso=t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0');
    var up=document.getElementById('upcoming-shows-list'),past=document.getElementById('past-shows-list');if(!up||!past)return;
    var moved=[].slice.call(up.querySelectorAll('.li[data-date]')).filter(function(li){return li.getAttribute('data-date')<iso;});
    if(!moved.length)return;
    moved.forEach(function(li){var name=li.querySelector('.li-name').outerHTML;var y=li.getAttribute('data-date').slice(0,4);li.remove();
      var n=document.createElement('div');n.className='li';n.innerHTML='<span class="li-n"></span><div>'+name+'</div><span class="li-y">'+y+'</span>';past.insertBefore(n,past.firstChild);});
    past.querySelectorAll('.li .li-n').forEach(function(s,i){s.textContent=String(i+1).padStart(2,'0');});
    if(!up.querySelector('.li'))up.innerHTML=${JSON.stringify(VIDE)};
  })();
  </script>`;

  const paras = (txt, fin) => String(txt || '').split(/\n\s*\n/).filter((p) => p.trim()).map((p) => `          <p class="bio-p">${bold(p.trim())}</p>`).join('\n') +
    (fin ? `\n          <p class="bio-p" style="font-style:italic;color:rgba(236,232,224,.5);">${esc(fin)} <a class="flower-link" href="#" target="_blank" style="text-decoration:none;display:inline-block;" rel="noopener noreferrer">💐</a></p>` : '');
  const genres = (bio.genres || []).map((g) => `          <span class="bio-genre-tag">${esc(g)}</span>`).join('\n');

  const galOnce = photos.map((p) => `        <div class="strip-item" onclick="openLightbox(this)">
            <img decoding="async" loading="lazy" src="${img(p.photo)}" alt="HOMALS">
            <div class="strip-overlay">+</div>
            ${p.credit ? `<a href="${esc(p.lien_credit || '#')}" target="_blank" class="strip-credit" onclick="event.stopPropagation()" rel="noopener noreferrer">📷 ${esc(p.credit)}</a>` : ''}
          </div>`).join('\n');

  const contactsList = infos.contacts || [];
  const biling = (fr, en) => (fr || en) === (en || fr) ? esc(fr || en) : `<span class="t-fr on">${esc(fr)}</span><span class="t-en">${esc(en)}</span>`;
  const contacts = contactsList.map((c, i) => `        <div class="cc"${i < contactsList.length - 1 ? ' style="border-bottom:1px solid rgba(236,232,224,.06);"' : ''}>
            <div class="cc-t">${biling(c.titre_fr, c.titre_en)}</div>
            ${(c.description_fr || c.description_en) ? `<p class="cc-sub">${biling(c.description_fr, c.description_en)}</p>` : ''}
            <a href="mailto:${esc(c.email)}" class="cc-link">${esc(c.email)}</a>
          </div>`).join('\n');

  const bioCredit = bio.credit_photo
    ? (bio.lien_credit_photo
      ? `        <a id="bioCredit" class="bio-credit" href="${esc(bio.lien_credit_photo)}" target="_blank" rel="noopener noreferrer">📷 ${esc(bio.credit_photo)}</a>`
      : `        <span id="bioCredit" class="bio-credit">📷 ${esc(bio.credit_photo)}</span>`)
    : '';

  const values = {
    BIO_CREDIT: bioCredit,
    CONTACTS: contacts,
    HERO: img(infos.photo_accueil), BANDEAU: bandeauOnce, FOOTER_LIENS: footerLiens,
    NOUVEAUTES: nouveautes, SUIVRE: esc(infos.lien_suivre_nouveautes), DISCO: discoOnce + '\n' + discoOnce,
    DATES_AVENIR: datesAvenir, DATES_PASSEES: datesPassees, SONGKICK: esc(infos.lien_songkick),
    BIO_PHOTO: img(bio.photo), GENRES: genres, BIO_FR: paras(bio.texte_fr, bio.phrase_finale_fr), BIO_EN: paras(bio.texte_en, bio.phrase_finale_en),
    GALERIE: galOnce + '\n' + galOnce, EMAIL: esc(infos.email), EPK: esc(infos.lien_epk), ANNEE: String(new Date().getFullYear()),
    NB_SINGLES: String(titres.length), SINGLES_JS: singlesJs,
  };

  return template.replace(/\{\{(\w+)\}\}/g, (m, k) => { if (!(k in values)) throw new Error('Champ inconnu ' + k); return values[k]; });
}

// ---------------------------------------------------------------------------
// Worker HOMALS : sert la page d'accueil avec le contenu à jour + l'admin (/admin)
// Liaisons à créer dans Cloudflare (Worker > Settings) :
//   - KV namespace  -> nom de variable : CONTENT
//   - Secret        -> nom : ADMIN_PASSWORD (ton mot de passe admin)
// ---------------------------------------------------------------------------

const SESSION_DAYS = 30;
const MAX_IMAGE = 5 * 1024 * 1024;
const IMAGE_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' };
const LIST_KEYS = ['reseaux', 'sorties', 'projets', 'titres', 'dates', 'photos'];

const enc = new TextEncoder();
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

async function hmac(secret, msg) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64u(await crypto.subtle.sign('HMAC', key, enc.encode(msg)));
}
function sameString(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
async function makeToken(env) {
  const exp = String(Date.now() + SESSION_DAYS * 864e5);
  return exp + '.' + await hmac(env.ADMIN_PASSWORD, 'session:' + exp);
}
async function isLogged(request, env) {
  if (!env.ADMIN_PASSWORD) return false;
  const m = (request.headers.get('Cookie') || '').match(/(?:^|;\s*)hs=([^;]+)/);
  if (!m) return false;
  const [exp, sig] = m[1].split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return sameString(sig, await hmac(env.ADMIN_PASSWORD, 'session:' + exp));
}
const json = (obj, status = 200, headers = {}) => new Response(JSON.stringify(obj), {
  status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers },
});

// Fichiers statiques : via Pages (env.ASSETS) si dispo, sinon via le réseau
function asset(env, origin, path) {
  const u = new URL(path, origin);
  return env.ASSETS ? env.ASSETS.fetch(new Request(u)) : fetch(u, { cf: { cacheTtl: 300 } });
}

async function loadContent(env, origin) {
  const saved = env.CONTENT ? await env.CONTENT.get('content', { type: 'json', cacheTtl: 60 }) : null;
  if (saved) return saved;
  const r = await asset(env, origin, '/content.json');
  if (!r.ok) throw new Error('content.json introuvable');
  return r.json();
}

function validContent(d) {
  if (!d || typeof d !== 'object' || Array.isArray(d)) return false;
  if (!d.infos || typeof d.infos !== 'object' || !d.bio || typeof d.bio !== 'object') return false;
  return LIST_KEYS.every((k) => Array.isArray(d[k]));
}

async function home(request, env, url) {
  try {
    const [tpl, data] = await Promise.all([
      asset(env, url.origin, '/template.html').then((r) => { if (!r.ok) throw new Error('template'); return r.text(); }),
      loadContent(env, url.origin),
    ]);
    return new Response(renderSite(tpl, data), {
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=0, must-revalidate' },
    });
  } catch (e) {
    return env.ASSETS ? env.ASSETS.fetch(request) : fetch(request); // en cas de souci, on sert la version statique
  }
}

async function api(request, env, url) {
  const p = url.pathname;
  const method = request.method;
  if (!env.CONTENT || !env.ADMIN_PASSWORD) return json({ error: "L'admin n'est pas encore configuré (KV CONTENT ou secret ADMIN_PASSWORD manquant)." }, 500);
  // Protection CSRF simple : toutes les écritures viennent de la page admin
  if (method !== 'GET' && request.headers.get('X-Homals-Admin') !== '1') return json({ error: 'Requête refusée.' }, 403);

  if (p === '/api/login' && method === 'POST') {
    let body = {};
    try { body = await request.json(); } catch (e) { }
    const given = String(body.password || '');
    const ok = sameString(await hmac('cmp', given), await hmac('cmp', env.ADMIN_PASSWORD));
    if (!ok) {
      await new Promise((r) => setTimeout(r, 1000));
      return json({ error: 'Mot de passe incorrect.' }, 401);
    }
    return json({ ok: true }, 200, {
      'Set-Cookie': `hs=${await makeToken(env)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_DAYS * 86400}`,
    });
  }
  if (p === '/api/logout' && method === 'POST') {
    return json({ ok: true }, 200, { 'Set-Cookie': 'hs=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0' });
  }

  if (!(await isLogged(request, env))) return json({ error: 'Non connecté.' }, 401);

  if (p === '/api/content' && method === 'GET') return json(await loadContent(env, url.origin));

  if (p === '/api/content' && method === 'PUT') {
    const text = await request.text();
    if (text.length > 1024 * 1024) return json({ error: 'Contenu trop gros.' }, 413);
    let data;
    try { data = JSON.parse(text); } catch (e) { return json({ error: 'Contenu illisible.' }, 400); }
    if (!validContent(data)) return json({ error: 'Contenu incomplet, rien n’a été enregistré.' }, 400);
    try { renderSite('{{NOUVEAUTES}}', data); } catch (e) { return json({ error: 'Contenu invalide : ' + e.message }, 400); }
    const previous = await env.CONTENT.get('content');
    if (previous) await env.CONTENT.put('content-previous', previous);
    await env.CONTENT.put('content', JSON.stringify(data));
    return json({ ok: true });
  }

  if (p === '/api/restore' && method === 'POST') {
    const previous = await env.CONTENT.get('content-previous');
    if (!previous) return json({ error: 'Pas de version précédente.' }, 404);
    await env.CONTENT.put('content', previous);
    return json({ ok: true });
  }

  if (p === '/api/upload' && method === 'POST') {
    const type = (request.headers.get('Content-Type') || '').split(';')[0].trim();
    const ext = IMAGE_TYPES[type];
    if (!ext) return json({ error: 'Format refusé : JPG, PNG, WebP ou GIF seulement.' }, 415);
    const buf = await request.arrayBuffer();
    if (buf.byteLength > MAX_IMAGE) return json({ error: 'Image trop lourde (5 Mo max).' }, 413);
    const id = b64u(crypto.getRandomValues(new Uint8Array(12))) + '.' + ext;
    await env.CONTENT.put('media/' + id, buf, { metadata: { type } });
    return json({ url: '/media/' + id });
  }

  return json({ error: 'Introuvable.' }, 404);
}

async function media(env, path) {
  if (!env.CONTENT) return new Response('Not found', { status: 404 });
  const id = path.slice('/media/'.length);
  if (!/^[A-Za-z0-9_-]+\.(jpg|png|webp|gif)$/.test(id)) return new Response('Not found', { status: 404 });
  const { value, metadata } = await env.CONTENT.getWithMetadata('media/' + id, { type: 'arrayBuffer', cacheTtl: 86400 });
  if (!value) return new Response('Not found', { status: 404 });
  return new Response(value, {
    headers: { 'Content-Type': (metadata && metadata.type) || 'application/octet-stream', 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const p = url.pathname;
    if (p === '/admin' || p === '/admin/') {
      return new Response(ADMIN_HTML, {
        headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer' },
      });
    }
    if (p.startsWith('/api/')) return api(request, env, url);
    if (p.startsWith('/media/')) return media(env, p);
    if ((p === '/' || p === '/index.html') && request.method === 'GET') return home(request, env, url);
    return env.ASSETS ? env.ASSETS.fetch(request) : fetch(request);
  },
};
