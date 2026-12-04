/* ================= engine.js — AI transport (worker + fallback) ================= */
const ENGINE = {
  base: 'https://mahmoud-ai-bot.mahmoud11ashraf2.workers.dev',
  fallback: 'https://text.pollinations.ai/openai',
  primaryOK: false,
  checked: false,
  model: '',
  maxChars: 800
};

const SUGG_TAG = '<<SUGG>>';

function systemPrompt(lang) {
  if (lang === 'en') return 'You are a helpful, sharp assistant. Answer clearly and briefly, in the user language. Use short paragraphs and lists when useful.';
  return 'انت مساعد ذكي وبسيط. جاوب بالعربي المصري الواضح، بجمل قصيرة ومنظمة. لو السؤال محتاج خطوات اكتبها كنقط. متطولش من غير داعي.';
}

async function checkEngine() {
  ENGINE.checked = true;
  try {
    const c = new AbortController(); const t = setTimeout(() => c.abort(), 6000);
    const r = await fetch(ENGINE.base + '/api/health', { signal: c.signal, cache: 'no-store' });
    clearTimeout(t);
    if (r.ok) {
      const j = await r.json().catch(() => ({}));
      if (j && (j.ok === true || j.ok === 'true')) { ENGINE.primaryOK = true; return true; }
    }
  } catch (e) { /* offline or blocked */ }
  ENGINE.primaryOK = false;
  return false;
}

/* ---------- SSE reader shared by both engines ---------- */
async function readSSE(resp, onEvent) {
  const reader = resp.body.getReader();
  const dec = new TextDecoder();
  let buf = '';
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let idx;
    while ((idx = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, idx).trim();
      buf = buf.slice(idx + 1);
      if (!line || line.startsWith(':')) continue;
      if (line.startsWith('data:')) {
        const data = line.slice(5).trim();
        if (data === '[DONE]') return;
        try { onEvent(JSON.parse(data)); } catch (e) { /* ignore keepalive */ }
      }
    }
  }
  if (buf.trim().startsWith('data:')) {
    try { onEvent(JSON.parse(buf.trim().slice(5).trim())); } catch (e) {}
  }
}

function withSugg(messages, lang, addInstr) {
  const m = messages.map(x => ({ role: x.role, content: x.content }));
  const instr = lang === 'en'
    ? '\n\n(End with one line: ' + SUGG_TAG + ' q1 | q2 | q3 — three very short follow-up questions.)'
    : '\n\n(متبدأش الإجابة بإعادة السؤال. في الآخر اكتب سطر: ' + SUGG_TAG + ' سؤال1 | سؤال2 | سؤال3)';
  const last = m[m.length - 1];
  if (addInstr !== false && last && last.role === 'user' && last.content.length < 560) last.content = last.content + instr;
  return m;
}

function splitSuggestions(text) {
  const out = { text: text, suggestions: [] };
  const re = new RegExp(SUGG_TAG.replace(/[<>]/g, '\\$&') + '([^\\n]*)');
  const m = text.match(re);
  if (m) {
    out.text = text.replace(m[0], '').trim();
    out.suggestions = m[1].split('|').map(s => s.trim().replace(/^[-•*]\s*/, '')).filter(Boolean).slice(0, 3);
  }
  return out;
}

/* ---------- primary: worker ---------- */
async function askPrimary({ messages, lang, search, onDelta, signal }) {
  const body = { messages: withSugg(messages, lang, true), lang, search: !!search, stream: true };
  const r = await fetch(ENGINE.base + '/api/chat', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body), signal
  });
  if (!r.ok) {
    let err = {};
    try { err = await r.json(); } catch (e) {}
    const e = new Error(err.error || ('http_' + r.status));
    e.code = err.error || (r.status === 429 ? 'rate_limit' : r.status >= 500 ? 'busy' : 'http');
    e.retryAfter = err.retryAfter || 60;
    e.status = r.status;
    throw e;
  }
  let answer = '', sources = [], model = '';
  await readSSE(r, ev => {
    if (ev.delta) { answer += ev.delta; onDelta && onDelta(ev.delta, answer); }
    if (ev.done) { sources = ev.sources || []; model = ev.model || ''; }
    if (ev.answer && !ev.delta) { answer += ev.answer; }
  });
  ENGINE.model = model || ENGINE.model;
  return { answer, sources, model };
}

/* ---------- fallback: pollinations (OpenAI compatible, CORS open) ---------- */
async function askFallback({ messages, lang, onDelta, signal, withSugg: ws }) {
  const body = {
    model: 'openai', stream: true, private: true,
    messages: [{ role: 'system', content: systemPrompt(lang) }, ...withSugg(messages, lang, ws !== false)]
  };
  const r = await fetch(ENGINE.fallback, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body), signal
  });
  if (!r.ok) {
    const e = new Error('fallback_http_' + r.status);
    e.code = r.status === 429 ? 'rate_limit' : 'busy';
    e.retryAfter = 45;
    throw e;
  }
  const ct = r.headers.get('content-type') || '';
  let answer = '';
  if (ct.includes('event-stream') || ct.includes('stream')) {
    await readSSE(r, ev => {
      const d = ev.choices && ev.choices[0] && ev.choices[0].delta;
      if (d && d.content) { answer += d.content; onDelta && onDelta(d.content, answer); }
    });
  } else {
    const j = await r.json();
    answer = (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || '';
    onDelta && onDelta(answer, answer);
  }
  return { answer, sources: [], model: 'pollinations' };
}

/* ---------- public ---------- */
async function ask({ messages, lang, search, onDelta, signal }) {
  const tooLong = messages.some(m => m.content.length > 760);
  const tryFallbackFirst = tooLong || !ENGINE.primaryOK;
  let lastErr = null;
  const order = tryFallbackFirst ? ['fb', 'pri'] : ['pri', 'fb'];
  for (const which of order) {
    try {
      const out = which === 'pri'
        ? await askPrimary({ messages, lang, search, onDelta, signal })
        : await askFallback({ messages, lang, onDelta, signal, withSugg: !tooLong });
      out.engine = which === 'pri' ? 'worker' : 'fallback';
      return out;
    } catch (e) {
      if (e.name === 'AbortError') throw e;
      if (e.code === 'quota' || !lastErr || lastErr.code !== 'quota') lastErr = e;
      if (e.code === 'rate_limit' || e.code === 'busy' || e.code === 'http' || e.code === 'quota') {
        if (which === 'pri') continue;               // try the fallback once
        if (which === 'fb' && !ENGINE.primaryOK) break;
      }
    }
  }
  throw lastErr || new Error('failed');
}

/* plain JSON call used by agent mode steps */
async function askOnce({ messages, lang, search }) {
  const out = await ask({ messages, lang, search, onDelta: null, signal: null });
  const s = splitSuggestions(out.answer || '');
  return { text: s.text, suggestions: s.suggestions, sources: out.sources, engine: out.engine };
}
