/* ================= app.js — UI + chat flow ================= */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const wrap = () => $('#wrap');

function toast(msg, ms = 2600) {
  const el = $('#toast'); el.querySelector('div').textContent = msg;
  el.classList.add('show'); clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('show'), ms);
}

/* ---------------- boot ---------------- */
async function boot() {
  applyTheme(); applyLang(); fillAvatars(); fillColors();
  await loadAll();
  renderSidebar();
  const last = State.chats[0];
  if (last) { openChat(last.id); } else { newChat(); }
  wire();
  updateEngineChip();
  const ok = await checkEngine();
  updateEngineChip();
  if (!ok) toast(S.lang === 'ar' ? 'المحرك الأساسي مش متاح — هستخدم محرك بديل مؤقت' : 'Primary engine offline — using a temporary backup');
}

function applyTheme() {
  document.documentElement.setAttribute('data-theme', S.theme);
  $('#setTheme') && $$('#setTheme button').forEach(b => b.classList.toggle('on', b.dataset.theme === S.theme));
  const meta = document.querySelector('meta[name=theme-color]');
  if (meta) meta.setAttribute('content', S.theme === 'dark' ? '#080b14' : '#f4f5fb');
}
function applyLang() {
  document.documentElement.lang = S.lang;
  document.documentElement.dir = S.lang === 'ar' ? 'rtl' : 'ltr';
  $('#langLabel').textContent = S.lang === 'ar' ? 'EN' : 'ع';
  $$('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  $$('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  $('#brandName').textContent = S.botName;
  $('#brandLogo').textContent = S.avatar || '✦';
  $('#brandSub').textContent = t('brandSub');
  $$('#setLang button').forEach(b => b.classList.toggle('on', b.dataset.lang === S.lang));
  const sb = $('#searchBtnSide');
  updateEngineChip();
  renderSidebar(); renderMessages();
}
function updateEngineChip() {
  const dot = $('#engineDot'), txt = $('#engineText'), hint = $('#engineHint');
  if (!ENGINE.checked) { txt.textContent = t('connecting'); return; }
  if (ENGINE.primaryOK) {
    dot.classList.remove('warn');
    txt.textContent = t('engineWorker') + (ENGINE.model ? ' · ' + ENGINE.model.split('/').pop() : '');
    if (hint) hint.textContent = t('engineWorker');
  } else {
    dot.classList.add('warn');
    txt.textContent = t('engineFallback');
    if (hint) hint.textContent = t('engineFallback');
  }
}

/* ---------------- sidebar ---------------- */
function renderSidebar() {
  const q = ($('#chatSearch').value || '').trim().toLowerCase();
  const pl = $('#projectList');
  pl.innerHTML = '';
  const allBtn = document.createElement('div');
  allBtn.className = 'proj' + (State.projectId === null ? ' active' : '');
  allBtn.innerHTML = '<span class="dot" style="background:linear-gradient(135deg,#7c5cff,#22d3ee)"></span><span>' + (S.lang === 'ar' ? 'كل المحادثات' : 'All chats') + '</span>';
  allBtn.onclick = () => { State.projectId = null; renderSidebar(); renderMessages(); };
  pl.appendChild(allBtn);
  State.projects.forEach(p => {
    const el = document.createElement('div');
    el.className = 'proj' + (State.projectId === p.id ? ' active' : '');
    el.innerHTML = '<span class="dot" style="background:' + p.color + '"></span><span></span>';
    el.querySelector('span:last-child').textContent = p.name;
    el.onclick = () => { State.projectId = p.id; renderSidebar(); };
    el.oncontextmenu = e => { e.preventDefault(); if (confirm(S.lang === 'ar' ? 'تحذف المشروع؟ (المحادثات هتفضل موجودة)' : 'Delete project? (chats are kept)')) { idbDel('projects', p.id); State.projects = State.projects.filter(x => x.id !== p.id); if (State.projectId === p.id) State.projectId = null; renderSidebar(); } };
    pl.appendChild(el);
  });

  const list = $('#chatList'); list.innerHTML = '';
  const chats = State.chats.filter(c => (State.projectId === null || c.projectId === State.projectId) &&
    (!q || (c.title || '').toLowerCase().includes(q) || (c.messages || []).some(m => (m.content || '').toLowerCase().includes(q))));
  if (!chats.length) {
    const e = document.createElement('div');
    e.className = 'proj'; e.style.opacity = '.6';
    e.innerHTML = '<span style="font-size:11.5px">' + t('emptyChats') + '</span>';
    list.appendChild(e);
  }
  chats.forEach(c => {
    const el = document.createElement('div');
    el.className = 'chatitem' + (c.id === State.currentId ? ' active' : '');
    el.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H8l-4 4V5a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2z"/></svg><span class="t"></span><button class="x" title="delete">✕</button>';
    el.querySelector('.t').textContent = c.title || t('newChatTitle');
    el.onclick = e => { if (e.target.classList.contains('x')) { delChat(c.id); return; } openChat(c.id); };
    list.appendChild(el);
  });
}

async function delChat(id) {
  await idbDel('chats', id);
  State.chats = State.chats.filter(c => c.id !== id);
  if (State.currentId === id) { State.chats[0] ? openChat(State.chats[0].id) : newChat(); }
  renderSidebar();
}

/* ---------------- chat lifecycle ---------------- */
function newChat() {
  const c = { id: uid('c'), projectId: State.projectId, title: '', createdAt: Date.now(), updatedAt: Date.now(), messages: [] };
  State.chats.unshift(c); State.currentId = c.id;
  saveChat(c); renderSidebar(); renderMessages(); $('#input').focus();
  closeSidebar();
}
function openChat(id) {
  State.currentId = id; renderSidebar(); renderMessages(); closeSidebar();
  setTimeout(scrollBottom, 60);
}
function currentChat() { return getChat(State.currentId); }

function scrollBottom(smooth) {
  const m = $('#msgs');
  m.scrollTo({ top: m.scrollHeight, behavior: smooth ? 'smooth' : 'auto' });
}

/* ---------------- messages render ---------------- */
function renderMessages() {
  const c = currentChat(); const w = wrap(); w.innerHTML = '';
  w.classList.remove('empty');
  if (!c) return;
  $('#chatTitle').textContent = c.title || t('newChatTitle');
  if (!c.messages.length) { w.classList.add('empty'); w.appendChild(heroEl()); return; }
  c.messages.forEach(m => w.appendChild(msgEl(m, c)));
  scrollBottom();
}

function heroEl() {
  const d = document.createElement('div');
  d.className = 'hero';
  const chips = S.lang === 'ar'
    ? ['اشرحلي الفرق بين الذكاء الاصطناعي والتعلم الآلي', 'اكتبلي خطة مذاكرة أسبوع', 'لخصلي مقال عن الطاقة الشمسية', 'اقترح ٥ أفكار لمشروع صغير']
    : ['Explain AI vs machine learning', 'Make me a one-week study plan', 'Summarize solar energy', 'Give me 5 small business ideas'];
  d.innerHTML = '<div class="orb">' + (S.avatar || '✦') + '</div><h1>' + esc(t('hello')) + ' ' + esc(S.botName) + '</h1>' +
    '<p>' + esc(t('helloTail')) + '</p><div class="chips"></div>';
  const box = d.querySelector('.chips');
  chips.forEach(txt => {
    const b = document.createElement('button');
    b.className = 'chip'; b.textContent = txt;
    b.onclick = () => { $('#input').value = txt; send(); };
    box.appendChild(b);
  });
  return d;
}


const JUNK = ['amazon.', 'reddit.com', 'pinterest.', 'quora.com', 'facebook.com', 'x.com', 'twitter.com',
  'youtube.com', 'tiktok.com', 'ebay.', 'aliexpress.', 'temu.', 'instagram.com', 'linkedin.com'];
function goodSources(list) {
  return (list || []).filter(x => x && x.url && /^https?:/.test(x.url))
    .filter(x => !JUNK.some(j => x.url.toLowerCase().includes(j)))
    .slice(0, 3);
}

function msgEl(m, chat) {
  const el = document.createElement('div');
  el.className = 'msg ' + (m.role === 'user' ? 'me' : 'bot');
  el.dataset.id = m.id;
  const av = m.role === 'user' ? '🧑' : (S.avatar || '✦');
  el.innerHTML = '<div class="av">' + av + '</div><div class="body"><div class="bubble"></div><div class="meta"></div></div>';
  const bubble = el.querySelector('.bubble');
  if (m.plan && typeof planCard === 'function') {
    bubble.style.background = 'transparent'; bubble.style.border = '0'; bubble.style.padding = '0';
    bubble.appendChild(planCard(m, chat));
  } else if (m.role === 'user') bubble.textContent = m.content;
  else bubble.innerHTML = md(m.content) + (m.streaming ? '<span class="caret"></span>' : '');
  if (m.sources && m.sources.length) {
    const s = document.createElement('div'); s.className = 'srcs';
    goodSources(m.sources).forEach(x => {
      if (!x || !x.url) return;
      const a = document.createElement('a');
      a.href = x.url; a.target = '_blank'; a.rel = 'noopener';
      a.textContent = cleanTitle(x.title) || x.url.replace(/^https?:\/\//, '').slice(0, 40);
      s.appendChild(a);
    });
    el.querySelector('.body').appendChild(s);
  }
  if (m.suggestions && m.suggestions.length && !m.streaming && !m.plan) {
    const box = document.createElement('div'); box.className = 'sugg';
    m.suggestions.forEach(q => {
      const b = document.createElement('button'); b.textContent = q;
      b.onclick = () => { $('#input').value = q; send(); };
      box.appendChild(b);
    });
    el.querySelector('.body').appendChild(box);
  }
  if (!m.streaming && !m.plan) el.querySelector('.body').appendChild(metaEl(m, chat));
  return el;
}

function metaEl(m, chat) {
  const meta = document.createElement('div'); meta.className = 'meta';
  const mk = (label, fn) => { const b = document.createElement('button'); b.textContent = label; b.onclick = fn; meta.appendChild(b); };
  if (m.role === 'assistant') {
    mk('⧉ ' + t('copy'), async () => { await copyText(m.content); toast(t('copied')); });
    mk('⤓ ' + t('download'), () => download((chat.title || 'answer').slice(0, 30) + '.md', m.content, 'text/markdown;charset=utf-8'));
    mk(t('pdf'), () => printPDF(chat.title || t('newChatTitle'), md(m.content)));
    if ('speechSynthesis' in window) mk('🔊 ' + t('speak'), () => speak(m.content));
    mk('↻ ' + t('retry'), () => regenerate(m, chat));
  } else {
    mk('⧉ ' + t('copy'), async () => { await copyText(m.content); toast(t('copied')); });
  }
  return meta;
}

/* ---------------- send ---------------- */
function buildContext(chat, extraText) {
  const hist = chat.messages.filter(m => !m.error).slice(-9).map(m => ({ role: m.role, content: m.content }));
  if (extraText) {
    const last = hist[hist.length - 1];
    if (last && last.role === 'user') last.content = last.content + '\n\n' + extraText;
  }
  return hist;
}

async function send() {
  if (State.busy) return;
  const input = $('#input');
  const text = input.value.trim();
  if (!text && !State.attachments.length) return;
  const chat = currentChat(); if (!chat) return;

  let extra = '';
  if (State.attachments.length) {
    const nudge = S.lang === 'ar' ? '(رد بالعربي المصري حتى لو الملف بالإنجليزي)\n\n' : '(Reply in English)\n\n';
    extra = nudge + State.attachments.map(a => '[ملف: ' + a.name + ']\n' + a.text).join('\n\n');
  }
  const userMsg = { id: uid('m'), role: 'user', content: text + (State.attachments.length ? '\n\n📎 ' + State.attachments.map(a => a.name).join('، ') : ''), ts: Date.now() };
  chat.messages.push(userMsg);
  if (!chat.title) chat.title = (text || State.attachments[0].name).slice(0, 42);
  input.value = ''; autoGrow(input);
  State.attachments = []; renderAttached();
  await saveChat(chat); renderSidebar(); renderMessages();

  if (S.agent && typeof runAgentTurn === 'function') { runAgentTurn(chat, text, extra); return; }
  await streamAnswer(chat, buildContext(chat, extra));
}

async function streamAnswer(chat, messages) {
  const botMsg = { id: uid('m'), role: 'assistant', content: '', ts: Date.now(), streaming: true };
  chat.messages.push(botMsg);
  const el = msgEl(botMsg, chat); wrap().appendChild(el);
  scrollBottom(true);
  const bubble = el.querySelector('.bubble');
  bubble.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>';
  State.busy = true; setSendState(true);
  State.controller = new AbortController();
  let acc = '', lastPaint = 0, pending = false;

  const paint = () => {
    pending = false;
    bubble.innerHTML = md(acc) + '<span class="caret"></span>';
    scrollBottom();
  };
  const onDelta = d => {
    acc += d;
    if (performance.now() - lastPaint > 70) { lastPaint = performance.now(); paint(); }
    else if (!pending) { pending = true; setTimeout(paint, 80); }
  };

  try {
    const out = await ask({ messages, lang: S.lang, search: S.search, onDelta, signal: State.controller.signal });
    acc = out.answer || acc;
    const split = splitSuggestions(acc);
    botMsg.content = split.text || t('noAnswer');
    botMsg.suggestions = split.suggestions.length ? split.suggestions : defaultSugg();
    botMsg.sources = out.sources || [];
    botMsg.engine = out.engine;
    if (out.model) { ENGINE.model = out.model; updateEngineChip(); }
  } catch (e) {
    botMsg.content = '';
    if (e.name === 'AbortError') {
      botMsg.content = acc ? acc + '\n\n— ' + (S.lang === 'ar' ? 'اتوقف' : 'stopped') : (S.lang === 'ar' ? '— اتوقف' : '— stopped');
      botMsg.stopped = true;
    } else if (e.code === 'quota') {
      botMsg.error = true;
      botMsg.content = '⏳ الحد المجاني اليومي للذكاء الاصطناعي خلص. هيرجع يشتغل تلقائي بعد الساعة ٢ بالليل بتوقيت القاهرة.';
    } else if (e.code === 'rate_limit') {
      botMsg.error = true;
      botMsg.content = '⏳ ' + t('rateLimited') + ' ' + (e.retryAfter || 60) + ' ' + t('seconds') + '.';
    } else {
      botMsg.error = true;
      botMsg.content = '⚠️ ' + t('genError');
    }
  } finally {
    botMsg.streaming = false;
    State.busy = false; setSendState(false); State.controller = null;
    await saveChat(chat);
    const idx = [...wrap().children].indexOf(el);
    const fresh = msgEl(botMsg, chat);
    if (idx >= 0) el.replaceWith(fresh); else wrap().appendChild(fresh);
    scrollBottom(true);
    if (S.voice && S.autoSpeak && botMsg.content && !botMsg.error) speak(botMsg.content);
    renderSidebar();
  }
}

function defaultSugg() {
  return [t('sugg1'), t('sugg2'), t('sugg3')];
}

function setSendState(busy) {
  const b = $('#sendBtn');
  b.classList.toggle('stop', busy);
  b.innerHTML = busy
    ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>'
    : '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12l16-8-6 8 6 8-16-8z"/></svg>';
}

function stopGeneration() {
  if (State.controller) State.controller.abort();
}

async function regenerate(m, chat) {
  if (State.busy) return;
  const i = chat.messages.findIndex(x => x.id === m.id);
  if (i < 0) return;
  chat.messages = chat.messages.slice(0, i);
  await saveChat(chat); renderMessages();
  await streamAnswer(chat, buildContext(chat));
}

/* ---------------- attachments ---------------- */
function renderAttached() {
  const box = $('#attached'); box.innerHTML = '';
  State.attachments.forEach((a, i) => {
    const pill = document.createElement('span'); pill.className = 'pill';
    pill.innerHTML = '<span>' + (a.kind === 'pdf' ? '📄' : a.kind === 'sheet' ? '📊' : '📝') + ' ' + esc(a.name) + '</span><button>✕</button>';
    pill.querySelector('button').onclick = () => { State.attachments.splice(i, 1); renderAttached(); };
    box.appendChild(pill);
  });
}
async function handleFiles(files) {
  for (const f of files) {
    if (f.size > 12 * 1024 * 1024) { toast(S.lang === 'ar' ? 'الملف أكبر من ١٢ ميجا' : 'File over 12MB'); continue; }
    try {
      const parsed = await parseFile(f);
      parsed.size = f.size;
      if (State.attachments.some(a => a.name === parsed.name && a.size === parsed.size)) continue;
      State.attachments.push(parsed);
      toast(t('fileRead') + ': ' + f.name);
    } catch (e) { toast(t('fileUnsupported')); }
  }
  renderAttached();
}

/* ---------------- settings ---------------- */
const AVATARS = ['✦', '🤖', '🧠', '🦉', '⚡', '🌟', '🐧', '🎯'];
const COLORS = ['#7c5cff', '#22d3ee', '#f5b544', '#38d39f', '#ff5d6c', '#e879f9'];
function fillAvatars() {
  const box = $('#avatarPick'); box.innerHTML = '';
  AVATARS.forEach(a => {
    const b = document.createElement('button'); b.textContent = a;
    if (S.avatar === a) b.classList.add('on');
    b.onclick = () => { S.avatar = a; saveSettings(); fillAvatars(); $('#brandLogo').textContent = a; renderMessages(); };
    box.appendChild(b);
  });
}
let pickedColor = COLORS[0];
function fillColors() {
  const box = $('#colorPick'); box.innerHTML = '';
  COLORS.forEach(c => {
    const b = document.createElement('button');
    b.style.background = c; b.style.borderRadius = '12px';
    if (pickedColor === c) b.classList.add('on');
    b.onclick = () => { pickedColor = c; fillColors(); };
    box.appendChild(b);
  });
}
function openSettings() {
  $('#setName').value = S.botName;
  $$('#setLang button').forEach(b => b.classList.toggle('on', b.dataset.lang === S.lang));
  $$('#setTheme button').forEach(b => b.classList.toggle('on', b.dataset.theme === S.theme));
  $('#setSearch').classList.toggle('on', S.search);
  $('#setSpeak').classList.toggle('on', S.autoSpeak);
  $('#settingsModal').classList.add('open');
  fillAvatars();
}

/* ---------------- wire ---------------- */
function autoGrow(el) { el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight, 150) + 'px'; }
function closeSidebar() { $('#sidebar').classList.remove('open'); $('#sideScrim').classList.remove('on'); }

function wire() {
  $('#newChat').onclick = () => newChat();
  $('#menuBtn').onclick = () => { $('#sidebar').classList.add('open'); $('#sideScrim').classList.add('on'); };
  $('#sideScrim').onclick = closeSidebar;
  $('#chatSearch').oninput = renderSidebar;

  $('#langBtn').onclick = () => { S.lang = S.lang === 'ar' ? 'en' : 'ar'; saveSettings(); applyLang(); };
  $('#themeBtn').onclick = () => { S.theme = S.theme === 'dark' ? 'light' : 'dark'; saveSettings(); applyTheme(); };

  const input = $('#input');
  input.addEventListener('input', () => autoGrow(input));
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); State.busy ? null : send(); }
  });
  $('#sendBtn').onclick = () => State.busy ? stopGeneration() : send();
  $('#attachBtn').onclick = () => $('#fileInput').click();
  $('#fileInput').onchange = e => { handleFiles(e.target.files); e.target.value = ''; };

  const comp = $('#composer');
  ['dragenter', 'dragover'].forEach(ev => comp.addEventListener(ev, e => { e.preventDefault(); comp.classList.add('drag'); }));
  ['dragleave', 'drop'].forEach(ev => comp.addEventListener(ev, e => { e.preventDefault(); comp.classList.remove('drag'); }));
  comp.addEventListener('drop', e => { if (e.dataTransfer.files.length) handleFiles(e.dataTransfer.files); });

  $('#micBtn').onclick = () => {
    if (!voiceSupported()) { toast(t('voiceUnsupported')); return; }
    const btn = $('#micBtn');
    if (btn.classList.contains('on')) { stopListen(); btn.classList.remove('on'); return; }
    btn.classList.add('on'); toast(t('listening'));
    startListen((text, isFinal) => {
      input.value = text; autoGrow(input);
      if (isFinal) { btn.classList.remove('on'); setTimeout(() => send(), 250); }
    }, () => btn.classList.remove('on'));
  };

  $('#openSettings').onclick = openSettings;
  $('#mobileSettings').onclick = openSettings;
  $$('[data-close]').forEach(el => el.onclick = () => { $('#settingsModal').classList.remove('open'); $('#projectModal').classList.remove('open'); });
  $('#setName').oninput = e => { S.botName = e.target.value || 'محمود AI'; saveSettings(); $('#brandName').textContent = S.botName; renderMessages(); };
  $$('#setLang button').forEach(b => b.onclick = () => { S.lang = b.dataset.lang; saveSettings(); applyLang(); });
  $$('#setTheme button').forEach(b => b.onclick = () => { S.theme = b.dataset.theme; saveSettings(); applyTheme(); });
  $('#setSearch').onclick = e => { S.search = !S.search; e.currentTarget.classList.toggle('on', S.search); saveSettings(); };
  $('#setSpeak').onclick = e => { S.autoSpeak = !S.autoSpeak; e.currentTarget.classList.toggle('on', S.autoSpeak); saveSettings(); };
  $('#setCompare').onclick = () => toast(S.lang === 'ar' ? 'مقارنة الموديلين محتاجة مفتاح API مدفوع — مش متاحة في النسخة المجانية' : 'Model comparison needs a paid API key — not available on the free tier', 3600);
  $('#clearAll').onclick = async () => {
    if (!confirm(S.lang === 'ar' ? 'هتمسح كل المحادثات من الجهاز. متأكد؟' : 'Delete all chats from this device?')) return;
    await idbClear('chats'); State.chats = []; newChat(); renderSidebar(); toast(t('cleared'));
  };

  $('#agentToggle').onclick = () => {
    S.agent = !S.agent; saveSettings();
    $('#agentBadge').textContent = S.agent ? t('on') : t('off');
    $('#agentToggle').style.color = S.agent ? 'var(--brand-2)' : '';
    toast(t('agentOn'));
  };
  $('#voiceToggle').onclick = () => {
    S.voice = !S.voice; saveSettings();
    $('#voiceBadge').textContent = S.voice ? t('on') : t('off');
    $('#voiceToggle').style.color = S.voice ? 'var(--brand-2)' : '';
    if (S.voice) { S.autoSpeak = true; saveSettings(); $('#setSpeak').classList.add('on'); }
  };
  $('#agentBadge').textContent = S.agent ? t('on') : t('off');
  $('#voiceBadge').textContent = S.voice ? t('on') : t('off');

  $('#addProject').onclick = () => { pickedColor = COLORS[0]; fillColors(); $('#projName').value = ''; $('#projectModal').classList.add('open'); };
  $('#createProject').onclick = async () => {
    const name = $('#projName').value.trim();
    if (!name) { toast(t('needName')); return; }
    const p = { id: uid('p'), name, color: pickedColor, createdAt: Date.now() };
    await saveProject(p);
    State.projectId = p.id;
    $('#projectModal').classList.remove('open');
    renderSidebar(); toast(t('projectMade'));
  };

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { $('#settingsModal').classList.remove('open'); $('#projectModal').classList.remove('open'); closeSidebar(); }
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); $('#chatSearch').focus(); }
  });
}

boot();
