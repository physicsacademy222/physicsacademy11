/**
 * Shared SET Physics 2027 manager:
 * - Isolated draft question bank & answer-key vault
 * - Single-question and batch Markdown parser supporting "Correct option (x) · [text]" cross-validation
 * - Duplicate detection, missing-option / ambiguous-notation / KaTeX validation
 * - Shared KaTeX question/option/review HTML renderer with justified desktop / left mobile prose & scrollable display equations
 * - Live CBT session persistence and +4 / -1 / 0 signed scoring helpers
 */
(function (global) {
  'use strict';

  const STORAGE_KEYS = {
    draftQuestions: 'set_physics_2027_draft_questions',
    draftKeys: 'set_physics_2027_draft_keys',
    settings: 'set_physics_2027_settings',
    liveAttemptPrefix: 'pa_live_attempt_'
  };

  const DEFAULT_SETTINGS = {
    examTitle: 'SET Physics 2027',
    category: 'SET Physics',
    targetCount: 100,
    partACount: 50,
    partBCount: 50,
    durationMinutes: 120,
    correctMark: 4,
    incorrectMark: 1,
    maxMarks: 400,
    isPublished: false
  };

  const OPT_LETTERS = ['a', 'b', 'c', 'd'];

  const KATEX_DELIMITERS = [
    { left: '\\[', right: '\\]', display: true },
    { left: '$$', right: '$$', display: true },
    { left: '\\(', right: '\\)', display: false },
    { left: '$', right: '$', display: false }
  ];

  function escapeHtml(raw) {
    return String(raw ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /** Converts Markdown **...** to <strong>...</strong> ONLY outside LaTeX delimiters. */
  function formatBoldOutsideMath(escapedText) {
    const segRe = /(\\\[[\s\S]*?\\\]|\$\$[\s\S]*?\$\$|\\\([\s\S]*?\\\)|\$[^$\n]+?\$)/g;
    return String(escapedText).split(segRe).map((chunk, idx) => {
      if (idx % 2 === 1) return chunk;
      return chunk.replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>');
    }).join('');
  }

  function formatInlineHtml(raw) {
    return formatBoldOutsideMath(escapeHtml(String(raw ?? '').trim()));
  }

  /** Renders question stem HTML with inline first-line question number and scrollable centered display equations. */
  function formatSetQuestionHtml(rawText, qNumber) {
    const src = String(rawText ?? '').replace(/\r\n/g, '\n').trim();
    const lines = src.split('\n');
    const out = [];
    let paraLines = [];
    let prefixPlaced = false;
    const prefix = (qNumber !== undefined && qNumber !== null && qNumber !== '')
      ? `<strong class="q-inline-num">Q${escapeHtml(qNumber)}.</strong> `
      : '';

    const takePrefix = () => {
      if (!prefixPlaced && prefix) {
        prefixPlaced = true;
        return prefix;
      }
      return '';
    };

    const flushPara = () => {
      if (paraLines.length === 0) return;
      const joined = paraLines.join('\n').trim();
      paraLines = [];
      if (!joined) return;
      const parts = joined.split(/(\\\[[\s\S]*?\\\]|\$\$[\s\S]*?\$\$)/g);
      const html = parts.map(part => {
        if (!part) return '';
        if (part.startsWith('\\[') || part.startsWith('$$')) {
          return `${takePrefix()}<div class="set-disp-wrap">${escapeHtml(part)}</div>`;
        }
        const trimmed = part.replace(/^\n+|\n+$/g, '');
        if (!trimmed) return '';
        const formatted = formatBoldOutsideMath(escapeHtml(trimmed))
          .replace(/\n{2,}/g, '<span class="cuet-para-gap"></span>')
          .replace(/  \n|\n/g, '<br />');
        return `${takePrefix()}${formatted}`;
      }).join('');
      out.push(html);
    };

    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i].trim();
      const nextLn = (i + 1 < lines.length) ? lines[i + 1].trim() : '';
      if (/^\|.*\|$/.test(ln) && /^\|[\s:-]+(?:\|[\s:-]+)+\|$/.test(nextLn)) {
        flushPara();
        const headerCells = ln.slice(1, -1).split('|').map(c => formatInlineHtml(c.trim()));
        i += 2;
        const bodyRows = [];
        while (i < lines.length && /^\|.*\|$/.test(lines[i].trim())) {
          bodyRows.push(lines[i].trim().slice(1, -1).split('|').map(c => formatInlineHtml(c.trim())));
          i++;
        }
        i--;
        const thHtml = headerCells.map(h => `<th>${h}</th>`).join('');
        const trHtml = bodyRows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('');
        out.push(`${takePrefix()}<div class="cuet-table-wrap"><table class="cuet-match-table"><thead><tr>${thHtml}</tr></thead><tbody>${trHtml}</tbody></table></div>`);
        continue;
      }
      if (ln === '') {
        if (paraLines.length > 0 && paraLines[paraLines.length - 1] !== '') paraLines.push('');
      } else {
        paraLines.push(lines[i].replace(/\s+$/, ''));
      }
    }
    flushPara();
    return out.join('\n') || `${takePrefix()}`;
  }

  function renderMathIn(el, retryCount = 0) {
    if (!el) return;
    if (typeof global.renderMathInElement === 'function') {
      global.renderMathInElement(el, {
        delimiters: KATEX_DELIMITERS,
        throwOnError: false,
        errorColor: '#cc0000',
        strict: false
      });
    } else if (retryCount < 25) {
      setTimeout(() => renderMathIn(el, retryCount + 1), 100);
    }
  }

  function countMatches(str, regex) {
    const m = String(str).match(regex);
    return m ? m.length : 0;
  }

  /** Normalizes a math/option string ONLY for comparison when validating answer text against the keyed option. */
  function normalizeCompareString(str) {
    return String(str ?? '')
      .replace(/\\(\(|\)|\[|\])/g, '')
      .replace(/\$\$/g, '')
      .replace(/\$/g, '')
      .replace(/\\displaystyle\s*/g, '')
      .replace(/\\tfrac/g, '\\frac')
      .replace(/\\dfrac/g, '\\frac')
      .replace(/\\,|\\;|\\:|\\!|\\\s/g, '')
      .replace(/\s+/g, '')
      .replace(/[.,;]+$/, '')
      .toLowerCase();
  }

  /** Validates whether a supplied answer text agrees with the keyed option rather than another option. */
  function checkAnswerTextAgreement(options, correctIdx, answerText) {
    const rawAns = String(answerText ?? '').trim();
    if (!rawAns || correctIdx < 0 || correctIdx >= options.length) {
      return { ok: true };
    }
    const normAns = normalizeCompareString(rawAns);
    if (!normAns) return { ok: true };

    const normOpts = options.map(o => normalizeCompareString(o));
    const targetNorm = normOpts[correctIdx];

    if (targetNorm && (normAns === targetNorm || normAns.includes(targetNorm) || targetNorm.includes(normAns))) {
      return { ok: true };
    }

    // Check if supplied answer text matches a DIFFERENT option verbatim/closely
    for (let i = 0; i < normOpts.length; i++) {
      if (i === correctIdx || !normOpts[i]) continue;
      if (normAns === normOpts[i] || (normOpts[i].length >= 2 && normAns.includes(normOpts[i]))) {
        return {
          ok: false,
          reason: `Answer key letter (${OPT_LETTERS[correctIdx]}) disagrees with supplied answer text "${rawAns}" (matches option (${OPT_LETTERS[i]})).`
        };
      }
    }

    // Allow descriptive summaries (e.g., "The antisymmetric spin singlet.", "Approximately ...") when they contain multiple plain words
    const plainWords = rawAns
      .replace(/\\\([\s\S]*?\\\)/g, '')
      .replace(/\\\[[\s\S]*?\\\]/g, '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (plainWords.length >= 2 && !/^[0-9+\-*/=^_.\\{}\s]+$/.test(rawAns)) {
      return { ok: true };
    }

    // Short symbolic/numeric answer text with zero overlap against chosen option -> flag mismatch
    return {
      ok: false,
      reason: `Answer key (${OPT_LETTERS[correctIdx]})="${options[correctIdx]}" disagrees with supplied answer text "${rawAns}".`
    };
  }

  /** Detects control-character escaping corruption, unbalanced delimiters, ambiguous placeholders, and KaTeX syntax issues. */
  function inspectFieldNotation(rawText, fieldLabel) {
    const text = String(rawText ?? '');
    const warnings = [];
    if (!text.trim()) return warnings;

    if (/[\x00-\x08\x0B\x0C\x0E-\x1F]/.test(text)) {
      warnings.push(`${fieldLabel}: Control character detected (check LaTeX escaping for \\f, \\t, \\b).`);
    }
    if (/\?\?\?|\[\s*unclear\s*\]|TBD/i.test(text)) {
      warnings.push(`${fieldLabel}: Unclear or placeholder notation detected.`);
    }

    const openParen = countMatches(text, /\\\(/g);
    const closeParen = countMatches(text, /\\\)/g);
    if (openParen !== closeParen) {
      warnings.push(`${fieldLabel}: Unmatched \\( (${openParen}) vs \\) (${closeParen}).`);
    }
    const openBrk = countMatches(text, /\\\[/g);
    const closeBrk = countMatches(text, /\\\]/g);
    if (openBrk !== closeBrk) {
      warnings.push(`${fieldLabel}: Unmatched \\[ (${openBrk}) vs \\] (${closeBrk}).`);
    }

    const mathSegRegex = /\\\[([\s\S]*?)\\\]|\$\$([\s\S]*?)\$\$|\\\(([\s\S]*?)\\\)|(?<!\\)\$([^$\n]+?)(?<!\\)\$/g;
    let m;
    while ((m = mathSegRegex.exec(text)) !== null) {
      const inner = (m[1] ?? m[2] ?? m[3] ?? m[4] ?? '').trim();
      if (!inner) {
        warnings.push(`${fieldLabel}: Empty math delimiter block.`);
        continue;
      }
      let depth = 0;
      for (let i = 0; i < inner.length; i++) {
        if (inner[i] === '{' && inner[i - 1] !== '\\') depth++;
        else if (inner[i] === '}' && inner[i - 1] !== '\\') depth--;
        if (depth < 0) break;
      }
      if (depth !== 0) {
        warnings.push(`${fieldLabel}: Unbalanced braces in "${inner.slice(0, 40)}".`);
      }
      if (typeof global.katex === 'object' && typeof global.katex.renderToString === 'function') {
        try {
          global.katex.renderToString(inner, { displayMode: Boolean(m[1] || m[2]), throwOnError: true, strict: false });
        } catch (err) {
          warnings.push(`${fieldLabel}: KaTeX error in "${inner.slice(0, 40)}" — ${err.message.replace(/^KaTeX parse error:\s*/i, '')}`);
        }
      }
    }
    return warnings;
  }

  function inspectQuestionItem(q, keyObj, allQuestions) {
    const flags = [];
    const num = Number(q.number);
    if (!Number.isInteger(num) || num < 1 || num > 100) {
      flags.push(`Q${q.number}: Question number must be an integer between 1 and 100.`);
    } else if (Array.isArray(allQuestions)) {
      const dupes = allQuestions.filter(x => Number(x.number) === num);
      if (dupes.length > 1) flags.push(`Q${num}: Duplicate question number detected.`);
    }

    if (!String(q.question || '').trim()) {
      flags.push(`Q${num}: Empty question stem.`);
    } else {
      flags.push(...inspectFieldNotation(q.question, `Q${num} stem`));
    }

    const opts = Array.isArray(q.options) ? q.options : [];
    if (opts.length !== 4) {
      flags.push(`Q${num}: Must have exactly 4 options (a)-(d).`);
    }
    const seenOpts = new Set();
    opts.forEach((opt, i) => {
      const lbl = OPT_LETTERS[i] || String(i);
      const t = String(opt ?? '').trim();
      if (!t) {
        flags.push(`Q${num} Option (${lbl}): Missing option text.`);
      } else {
        if (seenOpts.has(t)) flags.push(`Q${num} Option (${lbl}): Duplicate option text.`);
        seenOpts.add(t);
        flags.push(...inspectFieldNotation(t, `Q${num} Option (${lbl})`));
      }
    });

    const cIdx = keyObj && Number.isInteger(keyObj.correctIndex) ? keyObj.correctIndex : -1;
    if (!keyObj || cIdx < 0 || cIdx > 3) {
      flags.push(`Q${num}: Invalid or missing answer key (must be a, b, c, or d).`);
    } else {
      if (Array.isArray(q.optionIds) && keyObj.correctOptionId !== q.optionIds[cIdx]) {
        flags.push(`Q${num}: Answer key optionId mismatch.`);
      }
      if (keyObj.answerText) {
        const agree = checkAnswerTextAgreement(opts, cIdx, keyObj.answerText);
        if (!agree.ok) flags.push(`Q${num}: ${agree.reason}`);
      }
    }

    if (keyObj && String(keyObj.justification || '').trim()) {
      flags.push(...inspectFieldNotation(keyObj.justification, `Q${num} justification`));
    }
    return flags;
  }

  function derivePartByNumber(num, explicitPart) {
    if (Number(num) >= 1 && Number(num) <= 50) return 'Part A';
    if (Number(num) >= 51 && Number(num) <= 100) return 'Part B';
    return explicitPart || 'Part A';
  }

  function buildStableIds(paperPrefix, num) {
    const qId = `${paperPrefix}-q${num}`;
    const optionIds = OPT_LETTERS.map(l => `${qId}-${l}`);
    return { qId, optionIds };
  }

  function stripKeyAndJustificationFields(q) {
    if (!q || typeof q !== 'object') return q;
    const copy = Object.assign({}, q);
    delete copy.correctIndex;
    delete copy.correctOptionId;
    delete copy.correctLabel;
    delete copy.answerText;
    delete copy.correctAnswer;
    delete copy.justification;
    delete copy.solution;
    delete copy.explanation;
    return copy;
  }

  /**
   * Parses individual or batched SET Physics 2027 questions.
   * Supports headings `## Part A`, question markers `**1.**` or `**Q1.**` or `1.`,
   * lowercase choices `(a)`..`(d)`, answer lines `**Correct option (c)** · [answer text]`,
   * and optional `Justification:` blocks.
   */
  function parseSetMarkdownBatch(rawText, paperPrefix = 'set-physics-2027') {
    const src = String(rawText ?? '').replace(/\r\n/g, '\n').trim();
    if (!src) return { items: [], keys: {}, errors: ['Paste at least one question before importing.'], batchDuplicates: [] };

    const lines = src.split('\n');
    const blocks = [];
    let currentPart = 'Part A';
    let curBlock = null;

    const qStartRe = /^(?:\*\*Q?(\d{1,3})\.\*\*|Q(\d{1,3})\.|(\d{1,3})\.)\s*(.*)$/;
    const partHeaderRe = /^##\s*(Part\s+[AB])\b/i;

    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i];
      const trimmed = ln.trim();
      const pm = trimmed.match(partHeaderRe);
      if (pm) {
        currentPart = /Part\s+B/i.test(pm[1]) ? 'Part B' : 'Part A';
        continue;
      }
      if (/^#\s+/.test(trimmed) || /^---\s*$/.test(trimmed)) continue;

      const qm = trimmed.match(qStartRe);
      if (qm) {
        if (curBlock) blocks.push(curBlock);
        const qNum = Number(qm[1] || qm[2] || qm[3]);
        curBlock = { number: qNum, part: derivePartByNumber(qNum, currentPart), lines: [qm[4] || ''] };
      } else if (curBlock) {
        curBlock.lines.push(ln);
      }
    }
    if (curBlock) blocks.push(curBlock);

    if (blocks.length === 0) {
      return {
        items: [],
        keys: {},
        errors: ['No questions detected. Start each question with e.g. **1.** or **Q1.** followed by (a)-(d) and Correct option (x).'],
        batchDuplicates: []
      };
    }

    const items = [];
    const keys = {};
    const errors = [];
    const seenInBatch = new Set();
    const batchDuplicates = [];

    blocks.forEach(blk => {
      const num = blk.number;
      if (seenInBatch.has(num)) {
        batchDuplicates.push(num);
      }
      seenInBatch.add(num);

      const { qId, optionIds } = buildStableIds(paperPrefix, num);
      const stemLines = [];
      const optMap = { a: '', b: '', c: '', d: '' };
      let activeOpt = null;
      let ansLetter = null;
      let ansText = '';
      let justLines = [];
      let inJust = false;

      const optLineRe = /^\(([a-d])\)\s*(.*)$/;
      const ansLineRe = /^(?:\*\*)?Correct\s+option:?\s*\(([a-d])\)(?:\*\*)?(?:\s*(?:·|\||:|-)\s*(.*))?$/i;
      const justLineRe = /^(?:\*\*)?Justification:?(?:\*\*)?\s*(.*)$/i;

      blk.lines.forEach(rawLn => {
        const trimmed = rawLn.trim();
        const am = trimmed.match(ansLineRe);
        if (am) {
          ansLetter = am[1].toLowerCase();
          ansText = (am[2] || '').trim();
          activeOpt = null;
          inJust = false;
          return;
        }
        const jm = trimmed.match(justLineRe);
        if (jm) {
          inJust = true;
          activeOpt = null;
          if (jm[1]) justLines.push(jm[1]);
          return;
        }
        if (inJust) {
          if (trimmed || justLines.length > 0) justLines.push(rawLn.trimEnd());
          return;
        }
        const om = trimmed.match(optLineRe);
        if (om && !activeOpt && stemLines.length === 0) {
          // Safeguard if option appears right after Qn
        }
        if (om && ansLetter === null) {
          activeOpt = om[1].toLowerCase();
          optMap[activeOpt] = (om[2] || '').trim();
          return;
        }
        if (activeOpt) {
          if (trimmed) {
            optMap[activeOpt] = (optMap[activeOpt] ? optMap[activeOpt] + ' ' : '') + trimmed;
          }
          return;
        }
        stemLines.push(rawLn.replace(/\s+$/, ''));
      });

      const stem = stemLines.join('\n').trim();
      const options = [optMap.a, optMap.b, optMap.c, optMap.d];
      const correctIdx = ansLetter ? OPT_LETTERS.indexOf(ansLetter) : -1;

      if (!stem) errors.push(`Q${num}: Empty question text.`);
      if (options.some(o => !o)) errors.push(`Q${num}: Missing one or more options (a)-(d).`);
      if (correctIdx < 0) errors.push(`Q${num}: Missing valid Correct option (a)-(d) line.`);

      const qItem = {
        id: qId,
        questionId: qId,
        number: num,
        part: blk.part,
        section: blk.part,
        subj: blk.part,
        type: 'MCQ',
        marks: 4,
        negMarks: 1,
        marksDisplay: '+4 / -1',
        question: stem,
        options,
        optionIds
      };
      const kItem = {
        questionId: qId,
        number: num,
        part: blk.part,
        correctIndex: correctIdx,
        correctOptionId: correctIdx >= 0 ? optionIds[correctIdx] : '',
        correctLabel: correctIdx >= 0 ? `(${OPT_LETTERS[correctIdx]})` : '',
        answerText: ansText,
        justification: justLines.join('\n').trim()
      };

      const itemFlags = inspectQuestionItem(qItem, kItem, null);
      if (itemFlags.length > 0 && correctIdx >= 0) {
        // Still allow saving into draft so author sees flags & can review/fix!
      }

      items.push(qItem);
      keys[qId] = kItem;
    });

    return { items, keys, errors, batchDuplicates };
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.settings);
      if (!raw) return Object.assign({}, DEFAULT_SETTINGS);
      return Object.assign({}, DEFAULT_SETTINGS, JSON.parse(raw));
    } catch (e) {
      return Object.assign({}, DEFAULT_SETTINGS);
    }
  }

  function saveSettings(partial) {
    const next = Object.assign({}, loadSettings(), partial || {});
    try {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(next));
    } catch (e) {}
    return next;
  }

  function loadDraftQuestions() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.draftQuestions);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr.map(stripKeyAndJustificationFields) : [];
    } catch (e) {
      return [];
    }
  }

  function loadDraftKeys() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.draftKeys);
      if (!raw) return {};
      const obj = JSON.parse(raw);
      return (obj && typeof obj === 'object') ? obj : {};
    } catch (e) {
      return {};
    }
  }

  /**
   * Upserts draft questions while preserving existing questions on duplicate paste unless allowOverwrite=true.
   */
  function upsertDraftBatch(parsedItems, parsedKeysMap, allowOverwrite = false) {
    const curQs = loadDraftQuestions();
    const curKeys = loadDraftKeys();
    const byNum = new Map();
    curQs.forEach(q => byNum.set(Number(q.number), q));

    let added = 0;
    let updated = 0;
    const skippedDuplicates = [];

    (parsedItems || []).forEach(item => {
      const num = Number(item.number);
      const exists = byNum.has(num);
      if (exists && !allowOverwrite) {
        skippedDuplicates.push(num);
        return;
      }
      const clean = stripKeyAndJustificationFields(item);
      if (exists) updated++;
      else added++;
      byNum.set(num, clean);
      const k = parsedKeysMap[clean.questionId] || parsedKeysMap[String(num)];
      if (k) curKeys[clean.questionId] = k;
    });

    const sorted = Array.from(byNum.values()).sort((a, b) => Number(a.number) - Number(b.number));
    localStorage.setItem(STORAGE_KEYS.draftQuestions, JSON.stringify(sorted));
    localStorage.setItem(STORAGE_KEYS.draftKeys, JSON.stringify(curKeys));
    return { total: sorted.length, added, updated, skippedDuplicates };
  }

  function deleteDraftQuestion(num) {
    const targetNum = Number(num);
    const curQs = loadDraftQuestions().filter(q => Number(q.number) !== targetNum);
    const curKeys = loadDraftKeys();
    delete curKeys[`set-physics-2027-q${targetNum}`];
    localStorage.setItem(STORAGE_KEYS.draftQuestions, JSON.stringify(curQs));
    localStorage.setItem(STORAGE_KEYS.draftKeys, JSON.stringify(curKeys));
    if (curQs.length < 100) saveSettings({ isPublished: false });
    return curQs.length;
  }

  function clearDraftBank() {
    localStorage.removeItem(STORAGE_KEYS.draftQuestions);
    localStorage.removeItem(STORAGE_KEYS.draftKeys);
    saveSettings({ isPublished: false });
  }

  /** Resolves isolated answer keys ONLY on final submission or in Admin author preview. */
  function resolvePaperKeys(paperKey) {
    if (paperKey === 'set-physics-2027-draft') {
      return Promise.resolve(loadDraftKeys());
    }
    if (paperKey === 'set-physics-2027') {
      if (global.__set2027KeysOnSubmit) {
        return Promise.resolve(global.__set2027KeysOnSubmit);
      }
      if (typeof global.fetch === 'function' && global.location && global.location.protocol !== 'file:') {
        return global.fetch('data/set-physics-2027-keys.json')
          .then(r => {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.json();
          })
          .then(data => {
            global.__set2027KeysOnSubmit = data.keys || data;
            return global.__set2027KeysOnSubmit;
          });
      }
      return new Promise((resolve, reject) => {
        const sc = document.createElement('script');
        sc.src = 'js/set-physics-2027-keys.js';
        sc.onload = () => {
          global.__set2027KeysOnSubmit = global.setPhysics2027Keys || {};
          resolve(global.__set2027KeysOnSubmit);
        };
        sc.onerror = () => reject(new Error('Failed to load SET Physics 2027 answer keys'));
        document.head.appendChild(sc);
      });
    }
    return Promise.resolve({});
  }

  function saveLiveAttempt(paperKey, stateObj) {
    if (!paperKey) return;
    try {
      localStorage.setItem(STORAGE_KEYS.liveAttemptPrefix + paperKey, JSON.stringify(stateObj));
    } catch (e) {}
  }

  function loadLiveAttempt(paperKey) {
    if (!paperKey) return null;
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.liveAttemptPrefix + paperKey);
      if (!raw) return null;
      const obj = JSON.parse(raw);
      return (obj && typeof obj === 'object') ? obj : null;
    } catch (e) {
      return null;
    }
  }

  function clearLiveAttempt(paperKey) {
    if (!paperKey) return;
    try {
      localStorage.removeItem(STORAGE_KEYS.liveAttemptPrefix + paperKey);
    } catch (e) {}
  }

  global.Set2027Manager = {
    STORAGE_KEYS,
    DEFAULT_SETTINGS,
    OPT_LETTERS,
    escapeHtml,
    formatInlineHtml,
    formatSetQuestionHtml,
    renderMathIn,
    inspectFieldNotation,
    inspectQuestionItem,
    checkAnswerTextAgreement,
    buildStableIds,
    stripKeyAndJustificationFields,
    parseSetMarkdownBatch,
    loadSettings,
    saveSettings,
    loadDraftQuestions,
    loadDraftKeys,
    upsertDraftBatch,
    deleteDraftQuestion,
    clearDraftBank,
    resolvePaperKeys,
    saveLiveAttempt,
    loadLiveAttempt,
    clearLiveAttempt
  };
})(window);
