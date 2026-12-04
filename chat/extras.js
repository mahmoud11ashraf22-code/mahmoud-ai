/* ================= extras.js — i18n, markdown, files, export, voice ================= */

/* ---------------- i18n ---------------- */
const I18N = {
  ar: {
    brandSub: 'شات ذكي مجاني', newChat: 'محادثة جديدة', searchChats: 'ابحث في المحادثات',
    projects: 'المشاريع', add: 'جديد', chats: 'المحادثات', agentMode: 'وضع الوكيل',
    voiceMode: 'الوضع الصوتي', off: 'مقفول', on: 'شغال', settings: 'الإعدادات',
    connecting: 'جاري الاتصال…', placeholder: 'اسأل أي حاجة…',
    disclaimer: 'الإجابات ممكن تغلط — راجعها قبل ما تعتمد عليها.',
    settingsSub: 'كل حاجة بتتحفظ على جهازك بس.', botName: 'اسم البوت', botAvatar: 'صورة البوت',
    language: 'اللغة', theme: 'المظهر', dark: 'ليلي', light: 'نهاري',
    webSearch: 'بحث في الإنترنت', webSearchSub: 'يجيب مصادر مع الإجابة',
    autoSpeak: 'قراءة الإجابة صوتيًا', autoSpeakSub: 'في الوضع الصوتي',
    compareModels: 'مقارنة موديلين', compareSub: 'مش متاح في النسخة المجانية',
    freeNoteTitle: 'مجاني بالكامل. ', freeNote: 'مفيش حساب ولا كارت. المحادثات محفوظة على جهازك، والملفات بتتقرأ في المتصفح.',
    clearAll: 'مسح كل المحادثات', done: 'تم', newProject: 'مشروع جديد',
    projectSub: 'مساحة منفصلة بمحادثاتها وملفاتها.', projectName: 'اسم المشروع',
    color: 'اللون', cancel: 'إلغاء', create: 'إنشاء',
    hello: 'إزيك 👋 أنا', helloTail: 'اسألني أي حاجة، أو ابعتلي ملف وأنا أقراه.',
    tryAsk: 'جرّب تسأل:', thinking: 'بيفكر…', copied: 'اتنسخ ✓', copy: 'نسخ',
    download: 'تحميل', pdf: 'PDF', retry: 'إعادة', speak: 'سمعني', stop: 'إيقاف',
    you: 'إنت', today: 'النهاردة', yesterday: 'امبارح', emptyChats: 'مفيش محادثات لسه',
    engineWorker: 'المحرك: محمود AI', engineFallback: 'المحرك: بديل مؤقت',
    engineDown: 'المحرك مش متاح دلوقتي', rateLimited: 'الحد اليومي للمحرك خلص. جرّب تاني بعد',
    seconds: 'ثانية', genError: 'حصلت مشكلة في الاتصال. جرّب تاني.',
    agentOn: 'وضع الوكيل شغال: هقسّم الطلب لخطوات وأستنى موافقتك قبل أي خطوة مهمة.',
    agentPlanTitle: 'خطة التنفيذ', runPlan: 'شغّل الخطة', cancelPlan: 'إلغاء',
    step: 'خطوة', approveStep: 'نفّذ الخطوة', skipStep: 'تخطي', doneStep: 'خلصت',
    voiceUnsupported: 'المتصفح ده مش بيدعم المايك. جرّب Chrome على أندرويد.',
    listening: 'بسمعك…', fileRead: 'الملف اتقرأ', fileBig: 'الملف كبير، هقرأ أول جزء منه',
    fileUnsupported: 'نوع الملف ده مش مدعوم هنا (PDF / Excel / نص).',
    cleared: 'اتمسحت كل المحادثات', projectMade: 'المشروع اتعمل', needName: 'اكتب اسم',
    searchOn: 'بحث الإنترنت شغال', searchOff: 'بحث الإنترنت مقفول',
    newChatTitle: 'محادثة جديدة', copyAll: 'نسخ المحادثة', exportChat: 'تحميل المحادثة',
    noAnswer: 'مفيش إجابة', sources: 'المصادر', suggestions: 'كمّل بسؤالك:',
    planRunning: 'بينفذ الخطوات…', planDone: 'الخطة خلصت', openBot: 'افتح بوت تيليجرام',
    sugg1: 'اشرحلي أبسط', sugg2: 'اديني مثال', sugg3: 'ايه الخطوات؟'
  },
  en: {
    brandSub: 'Free smart chat', newChat: 'New chat', searchChats: 'Search chats',
    projects: 'Projects', add: 'New', chats: 'Chats', agentMode: 'Agent mode',
    voiceMode: 'Voice mode', off: 'off', on: 'on', settings: 'Settings',
    connecting: 'Connecting…', placeholder: 'Ask anything…',
    disclaimer: 'Answers can be wrong — double-check before relying on them.',
    settingsSub: 'Everything is stored on this device.', botName: 'Bot name', botAvatar: 'Bot avatar',
    language: 'Language', theme: 'Theme', dark: 'Dark', light: 'Light',
    webSearch: 'Web search', webSearchSub: 'Include sources with answers',
    autoSpeak: 'Read answers aloud', autoSpeakSub: 'In voice mode',
    compareModels: 'Compare two models', compareSub: 'Not available on the free tier',
    freeNoteTitle: 'Completely free. ', freeNote: 'No account, no card. Chats stay on your device and files are read in the browser.',
    clearAll: 'Delete all chats', done: 'Done', newProject: 'New project',
    projectSub: 'A separate space with its own chats and files.', projectName: 'Project name',
    color: 'Color', cancel: 'Cancel', create: 'Create',
    hello: 'Hi 👋 I am', helloTail: 'Ask me anything, or drop a file and I will read it.',
    tryAsk: 'Try asking:', thinking: 'Thinking…', copied: 'Copied ✓', copy: 'Copy',
    download: 'Download', pdf: 'PDF', retry: 'Retry', speak: 'Read aloud', stop: 'Stop',
    you: 'You', today: 'Today', yesterday: 'Yesterday', emptyChats: 'No chats yet',
    engineWorker: 'Engine: Mahmoud AI', engineFallback: 'Engine: temporary backup',
    engineDown: 'Engine unavailable right now', rateLimited: 'Daily engine limit reached. Try again in',
    seconds: 's', genError: 'Connection problem. Please try again.',
    agentOn: 'Agent mode is on: I split the request into steps and ask before important ones.',
    agentPlanTitle: 'Plan', runPlan: 'Run plan', cancelPlan: 'Cancel',
    step: 'Step', approveStep: 'Run step', skipStep: 'Skip', doneStep: 'done',
    voiceUnsupported: 'This browser has no mic support. Try Chrome on Android.',
    listening: 'Listening…', fileRead: 'File read', fileBig: 'Large file — reading the first part',
    fileUnsupported: 'Unsupported file type here (PDF / Excel / text).',
    cleared: 'All chats deleted', projectMade: 'Project created', needName: 'Enter a name',
    searchOn: 'Web search on', searchOff: 'Web search off',
    newChatTitle: 'New chat', copyAll: 'Copy chat', exportChat: 'Download chat',
    noAnswer: 'No answer', sources: 'Sources', suggestions: 'Keep going:',
    planRunning: 'Running steps…', planDone: 'Plan finished', openBot: 'Open the Telegram bot',
    sugg1: 'Explain simpler', sugg2: 'Give an example', sugg3: 'What are the steps?'
  }
};
const t = k => (I18N[S.lang] && I18N[S.lang][k]) || I18N.ar[k] || k;

/* ---------------- markdown (compact, safe) ---------------- */
function cleanTitle(s) {
  if (!s) return '';
  const d = document.createElement('textarea');
  d.innerHTML = String(s).replace(/<[^>]*>/g, '');
  return (d.value || '').replace(/\s+/g, ' ').trim().slice(0, 60);
}
function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function inline(s) {
  return s
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/(^|[\s(])\*([^*\n]+)\*/g, '$1<i>$2</i>')
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    .replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>');
}
function md(src) {
  if (!src) return '';
  const blocks = [];
  let s = esc(src).replace(/```([\s\S]*?)```/g, (m, code) => {
    blocks.push('<pre><code>' + code.replace(/^\w*\n/, '') + '</code></pre>');
    return '\u0000B' + (blocks.length - 1) + '\u0000';
  });
  const lines = s.split('\n');
  let out = '', list = null, table = null;
  const closeList = () => { if (list) { out += '</' + list + '>'; list = null; } };
  const closeTable = () => { if (table) { out += '</table>'; table = null; } };
  for (let raw of lines) {
    const line = raw.replace(/\s+$/, '');
    if (!line.trim()) { closeList(); closeTable(); continue; }
    if (/^\u0000B\d+\u0000$/.test(line.trim())) { closeList(); closeTable(); out += line.trim(); continue; }
    let m;
    if ((m = line.match(/^(#{1,4})\s+(.*)$/))) { closeList(); closeTable(); out += '<h4>' + inline(m[2]) + '</h4>'; continue; }
    if ((m = line.match(/^\s*[-*•]\s+(.*)$/))) {
      closeTable();
      if (list !== 'ul') { closeList(); out += '<ul>'; list = 'ul'; }
      out += '<li>' + inline(m[1]) + '</li>'; continue;
    }
    if ((m = line.match(/^\s*\d+[.)]\s+(.*)$/))) {
      closeTable();
      if (list !== 'ol') { closeList(); out += '<ol>'; list = 'ol'; }
      out += '<li>' + inline(m[1]) + '</li>'; continue;
    }
    if (line.includes('|') && line.trim().startsWith('|')) {
      closeList();
      const cells = line.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
      if (cells.every(c => /^:?-{2,}:?$/.test(c))) continue;
      if (!table) { out += '<table>'; table = true; }
      out += '<tr>' + cells.map(c => '<td>' + inline(c) + '</td>').join('') + '</tr>';
      continue;
    }
    closeList(); closeTable();
    out += '<p>' + inline(line) + '</p>';
  }
  closeList(); closeTable();
  out = out.replace(/\u0000B(\d+)\u0000/g, (m, i) => blocks[+i] || '');
  return out;
}

/* ---------------- files ---------------- */
const MAX_CHARS = 18000;
function loadScript(src) {
  return new Promise((res, rej) => {
    if ([...document.scripts].some(s => s.src === src)) return res();
    const el = document.createElement('script');
    el.src = src; el.onload = () => res(); el.onerror = () => rej(new Error('cdn'));
    document.head.appendChild(el);
  });
}
async function parsePDF(file) {
  await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
  const pdfjs = window.pdfjsLib;
  pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  const buf = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({ data: buf }).promise;
  let text = '';
  const pages = Math.min(doc.numPages, 25);
  for (let i = 1; i <= pages; i++) {
    const page = await doc.getPage(i);
    const c = await page.getTextContent();
    text += c.items.map(it => it.str).join(' ') + '\n';
    if (text.length > MAX_CHARS) break;
  }
  return text.slice(0, MAX_CHARS);
}
async function parseSheet(file) {
  await loadScript('https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js');
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: 'array' });
  let out = '';
  wb.SheetNames.slice(0, 4).forEach(n => {
    out += '### ' + n + '\n' + XLSX.utils.sheet_to_csv(wb.Sheets[n]).slice(0, 6000) + '\n';
  });
  return out.slice(0, MAX_CHARS);
}
async function parseFile(file) {
  const name = file.name || 'file';
  const ext = (name.split('.').pop() || '').toLowerCase();
  if (ext === 'pdf') return { name, kind: 'pdf', text: await parsePDF(file) };
  if (['xlsx', 'xls', 'csv'].includes(ext)) return { name, kind: 'sheet', text: await parseSheet(file) };
  if (['txt', 'md', 'json', 'js', 'html', 'css', 'log'].includes(ext)) return { name, kind: 'text', text: (await file.text()).slice(0, MAX_CHARS) };
  throw new Error('unsupported');
}

/* ---------------- export ---------------- */
async function copyText(txt) {
  try { await navigator.clipboard.writeText(txt); return true; }
  catch (e) {
    const ta = document.createElement('textarea');
    ta.value = txt; document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e2) {}
    ta.remove(); return true;
  }
}
function download(name, text, mime) {
  const blob = new Blob([text], { type: mime || 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
function printPDF(title, htmlBody) {
  const w = window.open('', '_blank');
  if (!w) { download(title + '.md', htmlBody.replace(/<[^>]+>/g, ''), 'text/markdown'); return; }
  w.document.write('<!DOCTYPE html><html dir="' + (S.lang === 'ar' ? 'rtl' : 'ltr') + '"><head><meta charset="utf-8"><title>' +
    esc(title) + '</title><style>body{font-family:"Cairo",system-ui,sans-serif;padding:26px;line-height:1.9;color:#111}' +
    'pre{background:#f4f4f7;padding:10px;border-radius:8px;overflow:auto;direction:ltr;text-align:left}' +
    'code{background:#f4f4f7;padding:1px 5px;border-radius:4px}h4{margin:14px 0 6px}' +
    'a{color:#4b2ee0}</style></head><body><h2>' + esc(title) + '</h2>' + htmlBody + '</body></html>');
  w.document.close();
  setTimeout(() => { w.focus(); w.print(); }, 500);
}

/* ---------------- voice ---------------- */
let _rec = null, _speaking = false;
function voiceSupported() { return !!(window.SpeechRecognition || window.webkitSpeechRecognition); }
function startListen(onText, onEnd) {
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Rec) { toast(t('voiceUnsupported')); return false; }
  try { if (_rec) _rec.abort(); } catch (e) {}
  _rec = new Rec();
  _rec.lang = S.lang === 'ar' ? 'ar-EG' : 'en-US';
  _rec.interimResults = true; _rec.continuous = false;
  let finalText = '';
  _rec.onresult = e => {
    let interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i];
      if (r.isFinal) finalText += r[0].transcript; else interim += r[0].transcript;
    }
    onText(finalText || interim, !!finalText);
  };
  _rec.onerror = () => { onEnd && onEnd(); };
  _rec.onend = () => { onEnd && onEnd(); };
  _rec.start();
  return true;
}
function stopListen() { try { _rec && _rec.abort(); } catch (e) {} _rec = null; }
function speak(text) {
  if (!('speechSynthesis' in window) || !text) return;
  stopSpeak();
  const clean = text.replace(/```[\s\S]*?```/g, ' ').replace(/[*_#>`]/g, '').replace(/\[(.*?)\]\(.*?\)/g, '$1').slice(0, 1200);
  const u = new SpeechSynthesisUtterance(clean);
  u.lang = S.lang === 'ar' ? 'ar-EG' : 'en-US';
  u.rate = 1.02; u.pitch = 1;
  _speaking = true;
  u.onend = () => { _speaking = false; };
  window.speechSynthesis.speak(u);
}
function stopSpeak() { try { window.speechSynthesis.cancel(); } catch (e) {} _speaking = false; }
function isSpeaking() { return _speaking; }
