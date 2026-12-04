/* ================= agent.js — agent mode (plan → approve → run steps) ================= */
const _approve = {};   // key -> resolve fn
let _planRunning = false;

function planKey(m, i) { return m.id + ':' + i; }

function planCard(m, chat) {
  const box = document.createElement('div');
  box.className = 'plan';
  const p = m.plan;
  const statusIcon = s => s === 'done' ? '✓' : s === 'run' ? '⏳' : s === 'skip' ? '—' : '•';
  box.innerHTML =
    '<h4>🧭 ' + t('agentPlanTitle') + ': <span style="font-weight:600">' + esc(p.goal || '') + '</span></h4>' +
    '<ol>' + p.steps.map((s, i) =>
      '<li class="' + (s.status || '') + '">' + statusIcon(s.status) + ' ' + esc(s.title) +
      (s.needsApproval ? ' <span style="font-size:10.5px;color:var(--brand-3)">(' + (S.lang === 'ar' ? 'محتاجة موافقة' : 'needs approval') + ')</span>' : '') +
      '</li>').join('') + '</ol>' +
    '<div class="acts"></div>';
  const acts = box.querySelector('.acts');

  const btn = (label, cls, fn) => {
    const b = document.createElement('button');
    b.className = cls; b.textContent = label; b.onclick = fn; acts.appendChild(b); return b;
  };

  if (p.state === 'proposed') {
    btn(t('runPlan'), 'go', () => runPlan(m, chat));
    btn(t('cancelPlan'), 'no', () => { p.state = 'cancelled'; saveChat(chat); renderMessages(); });
  } else if (p.state === 'running' && p.waitingIdx != null) {
    btn(t('approveStep'), 'go', () => { const r = _approve[planKey(m, p.waitingIdx)]; if (r) r(true); });
    btn(t('skipStep'), 'no', () => { const r = _approve[planKey(m, p.waitingIdx)]; if (r) r(false); });
  } else if (p.state === 'done') {
    const d = document.createElement('div');
    d.style.cssText = 'font-size:11.5px;color:var(--ok);margin-top:6px';
    d.textContent = '✓ ' + t('planDone');
    box.appendChild(d);
  }
  return box;
}

function extractJSON(s) {
  if (!s) return null;
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b < a) return null;
  try { return JSON.parse(s.slice(a, b + 1)); } catch (e) { return null; }
}

async function runAgentTurn(chat, text, extra) {
  if (_planRunning) { toast(S.lang === 'ar' ? 'فيه خطة شغالة بالفعل' : 'A plan is already running'); return; }
  const m = { id: uid('m'), role: 'assistant', content: '', ts: Date.now(), plan: null };
  chat.messages.push(m);
  await saveChat(chat); renderMessages();
  scrollBottom(true);

  const planPrompt = (S.lang === 'ar'
    ? 'قسّم الطلب ده لخطوات تنفيذ عملية (٣ لـ ٦ خطوات). رجّع JSON فقط بالشكل: {"goal":"...","steps":[{"title":"...","needsApproval":true|false}]} — حط needsApproval=true لأي خطوة بتعمل فعل خارجي (إرسال، حجز، شراء، حذف).'
    : 'Split this request into 3-6 concrete steps. Return ONLY JSON: {"goal":"...","steps":[{"title":"...","needsApproval":true|false}]} — needsApproval=true for any step with an external effect (send, book, buy, delete).')
    + '\n\n' + (S.lang === 'ar' ? 'الطلب: ' : 'Request: ') + text;

  try {
    const out = await askOnce({ messages: [{ role: 'user', content: planPrompt + (extra ? '\n\n' + extra : '') }], lang: S.lang, search: false });
    const parsed = extractJSON(out.text);
    const steps = (parsed && Array.isArray(parsed.steps) ? parsed.steps : []).slice(0, 6).map(s => ({
      title: (s.title || String(s)).toString().slice(0, 160),
      needsApproval: !!s.needsApproval,
      status: 'todo'
    }));
    m.plan = {
      goal: (parsed && parsed.goal) || text.slice(0, 80),
      steps: steps.length ? steps : [{ title: text.slice(0, 120), needsApproval: false, status: 'todo' }],
      state: 'proposed', waitingIdx: null
    };
    m.content = '';
  } catch (e) {
    m.plan = null;
    m.error = true;
    m.content = '⚠️ ' + (e.code === 'rate_limit' ? t('rateLimited') : t('genError'));
  }
  await saveChat(chat); renderMessages(); scrollBottom(true);
}

async function runPlan(m, chat) {
  if (_planRunning) return;
  _planRunning = true;
  m.plan.state = 'running';
  await saveChat(chat); renderMessages();

  const goal = m.plan.goal;
  const results = [];

  for (let i = 0; i < m.plan.steps.length; i++) {
    const step = m.plan.steps[i];
    if (step.status === 'skip') continue;

    if (step.needsApproval) {
      m.plan.waitingIdx = i;
      await saveChat(chat); renderMessages();
      const go = await new Promise(res => { _approve[planKey(m, i)] = res; });
      delete _approve[planKey(m, i)];
      m.plan.waitingIdx = null;
      if (!go) { step.status = 'skip'; await saveChat(chat); renderMessages(); continue; }
    }

    step.status = 'run';
    await saveChat(chat); renderMessages();

    const ctx = (S.lang === 'ar'
      ? 'إحنا بننفذ خطة لهدف: ' + goal + '\nالخطوة الحالية: ' + step.title + '\n'
      : 'We are executing a plan for: ' + goal + '\nCurrent step: ' + step.title + '\n')
      + (results.length ? (S.lang === 'ar' ? '\nنتايج الخطوات السابقة:\n' : '\nPrevious step results:\n') + results.map((r, k) => (k + 1) + ') ' + r.slice(0, 600)).join('\n') : '')
      + (S.lang === 'ar' ? '\n\nنفّذ الخطوة دي واكتب نتيجتها بشكل مختصر ومفيد.' : '\n\nDo this step and write its result briefly.');

    try {
      const out = await askOnce({ messages: [{ role: 'user', content: ctx }], lang: S.lang, search: S.search });
      results.push(out.text);
      step.status = 'done';
      const stepMsg = {
        id: uid('m'), role: 'assistant', ts: Date.now(),
        content: '**' + (S.lang === 'ar' ? 'خطوة ' : 'Step ') + (i + 1) + ':** ' + step.title + '\n\n' + out.text,
        sources: out.sources || []
      };
      chat.messages.push(stepMsg);
    } catch (e) {
      step.status = 'skip';
      chat.messages.push({
        id: uid('m'), role: 'assistant', ts: Date.now(), error: true,
        content: '⚠️ ' + (e.code === 'rate_limit' ? t('rateLimited') : t('genError'))
      });
      break;
    }
    await saveChat(chat); renderMessages(); scrollBottom(true);
  }

  m.plan.state = 'done';
  _planRunning = false;
  await saveChat(chat); renderMessages(); scrollBottom(true);
}
