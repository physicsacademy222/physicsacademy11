/**
 * Shared CUET PG Physics 2027 (SCQP24) draft manager, Markdown/table/KaTeX renderer,
 * stable question/option ID linker, isolated key + justification vault, live attempt
 * persistence/expiry guard, and exact +4 / -1 / 0 scoring helper.
 */
(function (global) {
  'use strict';

  const STORAGE_KEYS = {
    draftQuestions: 'cuet_pg_2027_mock1_draft_questions',
    draftKeys: 'cuet_pg_2027_mock1_draft_keys',
    settings: 'cuet_pg_2027_mock1_settings',
    liveAttemptPrefix: 'pa_live_attempt_'
  };

  const DEFAULT_SETTINGS = {
    examTitle: 'CUET PG Physics 2027 — Mock Test 1',
    paperCode: 'SCQP24',
    targetCount: 75,
    durationMinutes: 90,
    maxMarks: 300,
    correctMark: 4,
    incorrectMark: 1,
    isPublished: false // Draft mode by default for manual workspace until published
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

  /** Renders inline text safely for KaTeX without touching raw LaTeX backslashes. */
  function formatInlineHtml(raw) {
    const escaped = escapeHtml(String(raw ?? '').trim());
    // Allow clean bold labels like **Assertion (A).** outside math spans
    return formatBoldOutsideMath(escaped);
  }

  /** Converts Markdown **...** to <strong>...</strong> ONLY outside LaTeX delimiters. */
  function formatBoldOutsideMath(escapedText) {
    const segRe = /(\\\[[\s\S]*?\\\]|\$\$[\s\S]*?\$\$|\\\([\s\S]*?\\\)|\$[^$\n]+?\$)/g;
    return String(escapedText).split(segRe).map((chunk, idx) => {
      if (idx % 2 === 1) return chunk; // math block: leave verbatim
      return chunk.replace(/\*\*([^*]+?)\*\*/g, '<strong>$1</strong>');
    }).join('');
  }

  /** Parses prose, Markdown matching tables, and display equations into clean HTML. */
  function formatCuetQuestionHtml(rawText, qNumber) {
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
      // Split display math blocks so they stay centered cleanly
      const parts = joined.split(/(\\\[[\s\S]*?\\\]|\$\$[\s\S]*?\$\$)/g);
      const html = parts.map(part => {
        if (!part) return '';
        if (part.startsWith('\\[') || part.startsWith('$$')) {
          return `${takePrefix()}<div class="cuet-disp-wrap">${escapeHtml(part)}</div>`;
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

    let i = 0;
    while (i < lines.length) {
      const ln = lines[i].trim();
      const isTableRow = /^\|.*\|$/.test(ln);
      const nextLn = (i + 1 < lines.length) ? lines[i + 1].trim() : '';
      const isSepRow = /^\|[\s:-]+(?:\|[\s:-]+)+\|$/.test(nextLn);

      if (isTableRow && isSepRow) {
        flushPara();
        const headerCells = ln.slice(1, -1).split('|').map(c => formatInlineHtml(c.trim()));
        i += 2; // skip header & separator row
        const bodyRows = [];
        while (i < lines.length && /^\|.*\|$/.test(lines[i].trim())) {
          const cells = lines[i].trim().slice(1, -1).split('|').map(c => formatInlineHtml(c.trim()));
          bodyRows.push(cells);
          i++;
        }
        const thHtml = headerCells.map(h => `<th>${h}</th>`).join('');
        const trHtml = bodyRows.map(row => `<tr>${row.map(c => `<td>${c}</td>`).join('')}</tr>`).join('');
        out.push(`${takePrefix()}<div class="cuet-table-wrap"><table class="cuet-match-table"><thead><tr>${thHtml}</tr></thead><tbody>${trHtml}</tbody></table></div>`);
        continue;
      }

      if (ln === '') {
        if (paraLines.length > 0 && paraLines[paraLines.length - 1] !== '') {
          paraLines.push('');
        }
      } else {
        paraLines.push(lines[i].replace(/\s+$/, ''));
      }
      i++;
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

  /** Checks a field for control-character escaping corruption, unbalanced delimiters, and KaTeX syntax issues. */
  function inspectFieldNotation(rawText, fieldLabel) {
    const text = String(rawText ?? '');
    const warnings = [];
    if (!text.trim()) return warnings;

    // Detect control chars caused by broken \f \t \b or similar JSON escaping
    if (/[\x00-\x08\x0B\x0C\x0E-\x1F]/.test(text)) {
      warnings.push(`${fieldLabel}: Control character detected (check LaTeX escaping for \\f, \\t, \\b).`);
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

  function inspectQuestionItem(q, keyObj) {
    const flags = [];
    flags.push(...inspectFieldNotation(q.question, `Q${q.number} stem`));
    const opts = Array.isArray(q.options) ? q.options : [];
    if (opts.length !== 4) {
      flags.push(`Q${q.number}: Must contain exactly 4 options (a)-(d).`);
    }
    const normSet = new Set();
    opts.forEach((opt, i) => {
      const lbl = OPT_LETTERS[i] || String(i);
      const t = String(opt ?? '').trim();
      if (!t) flags.push(`Q${q.number} Option (${lbl}): Empty choice.`);
      if (t && normSet.has(t)) flags.push(`Q${q.number}: Duplicate/equivalent option text in (${lbl}).`);
      normSet.add(t);
      flags.push(...inspectFieldNotation(t, `Q${q.number} Option (${lbl})`));
    });
    if (!keyObj || keyObj.correctIndex === undefined || keyObj.correctIndex < 0 || keyObj.correctIndex > 3) {
      flags.push(`Q${q.number}: Missing valid answer key (a)-(d).`);
    } else if (Array.isArray(q.optionIds) && keyObj.correctOptionId !== q.optionIds[keyObj.correctIndex]) {
      flags.push(`Q${q.number}: Key optionId mismatch.`);
    }
    if (!keyObj || !String(keyObj.justification || '').trim()) {
      flags.push(`Q${q.number}: Missing post-submission justification.`);
    } else {
      flags.push(...inspectFieldNotation(keyObj.justification, `Q${q.number} justification`));
    }
    return flags;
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
    delete copy.correctAnswer;
    delete copy.justification;
    delete copy.solution;
    delete copy.explanation;
    return copy;
  }

  /** Parses supplied Markdown/text questions (distinguishing uppercase (A)-(E) statements from lowercase (a)-(d) options). */
  function parseCuetMarkdownBatch(rawText, paperPrefix = 'cuet-pg-2027-mock1') {
    const src = String(rawText ?? '').replace(/\r\n/g, '\n').trim();
    if (!src) return { items: [], keys: {}, errors: ['Paste at least one question before importing.'] };

    const lines = src.split('\n');
    const blocks = [];
    let cur = null;
    lines.forEach(line => {
      const qStart = line.match(/^\s*\*{0,2}Q(\d+)\.\*{0,2}\s*(.*)$/);
      if (qStart) {
        if (cur) blocks.push(cur);
        cur = { number: parseInt(qStart[1], 10), rawLines: [qStart[2]] };
      } else if (cur) {
        cur.rawLines.push(line);
      }
    });
    if (cur) blocks.push(cur);

    if (blocks.length === 0) {
      return { items: [], keys: {}, errors: ['No questions starting with Q1., Q2., ... were detected.'] };
    }

    const items = [];
    const keys = {};

    blocks.forEach(blk => {
      const num = blk.number;
      const { qId, optionIds } = buildStableIds(paperPrefix, num);
      const stemLines = [];
      const opts = ['', '', '', ''];
      let activeOpt = -1;
      let ansLabel = '';
      let justLines = [];
      let inJust = false;

      blk.rawLines.forEach(ln => {
        const t = ln.trim();
        const justMatch = t.match(/^\*{0,2}Justification\s*:\*{0,2}\s*(.*)$/i);
        if (justMatch) {
          inJust = true;
          activeOpt = -1;
          if (justMatch[1]) justLines.push(justMatch[1]);
          return;
        }
        const keyMatch = t.match(/^\*{0,2}Correct\s+option\s*:\s*\(?([a-d])\)?\*{0,2}$/i);
        if (keyMatch) {
          ansLabel = keyMatch[1].toLowerCase();
          activeOpt = -1;
          inJust = false;
          return;
        }
        // Strictly lowercase (a)-(d) for answer choices; uppercase (A)-(E) stay in question stem!
        const optMatch = t.match(/^\(([a-d])\)\s*(.*)$/);
        if (optMatch) {
          activeOpt = OPT_LETTERS.indexOf(optMatch[1]);
          opts[activeOpt] = optMatch[2].trim();
          inJust = false;
          return;
        }
        if (inJust) {
          if (t) justLines.push(t);
        } else if (activeOpt >= 0) {
          if (t) opts[activeOpt] += ' ' + t;
        } else {
          stemLines.push(ln.replace(/\s+$/, ''));
        }
      });

      const correctIndex = ansLabel ? OPT_LETTERS.indexOf(ansLabel) : -1;
      const publicQ = {
        id: qId,
        questionId: qId,
        number: num,
        part: 'Physics',
        section: 'Physics',
        subj: 'Physics (SCQP24)',
        type: 'MCQ',
        marks: 4,
        negMarks: 1,
        marksDisplay: '+4.00 / -1.00',
        question: stemLines.join('\n').trim(),
        options: opts,
        optionIds
      };
      const keyRec = {
        questionId: qId,
        number: num,
        correctIndex,
        correctOptionId: (correctIndex >= 0 && correctIndex <= 3) ? optionIds[correctIndex] : '',
        correctLabel: correctIndex >= 0 ? `(${OPT_LETTERS[correctIndex]})` : '',
        justification: justLines.join(' ').trim()
      };
      keyRec.reviewFlags = inspectQuestionItem(publicQ, keyRec);
      items.push(publicQ);
      keys[qId] = keyRec;
    });

    return { items, keys, errors: [] };
  }

  /** Storage CRUD for CUET PG 2027 Admin Draft Workspace (JSON.parse/stringify only). */
  function loadDraftQuestions() {
    try {
      const arr = JSON.parse(localStorage.getItem(STORAGE_KEYS.draftQuestions) || '[]');
      return Array.isArray(arr) ? arr.map(stripKeyAndJustificationFields) : [];
    } catch (e) {
      return [];
    }
  }

  function loadDraftKeys() {
    try {
      const obj = JSON.parse(localStorage.getItem(STORAGE_KEYS.draftKeys) || '{}');
      return (obj && typeof obj === 'object') ? obj : {};
    } catch (e) {
      return {};
    }
  }

  function loadSettings() {
    try {
      const obj = JSON.parse(localStorage.getItem(STORAGE_KEYS.settings) || 'null');
      return Object.assign({}, DEFAULT_SETTINGS, (obj && typeof obj === 'object') ? obj : {});
    } catch (e) {
      return Object.assign({}, DEFAULT_SETTINGS);
    }
  }

  function saveSettings(partial) {
    const merged = Object.assign({}, loadSettings(), partial || {});
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(merged));
    return merged;
  }

  function upsertDraftBatch(parsedItems, parsedKeysMap) {
    const curQs = loadDraftQuestions();
    const curKeys = loadDraftKeys();
    const byNum = new Map(curQs.map(q => [Number(q.number), q]));
    let added = 0;
    let updated = 0;

    parsedItems.forEach(item => {
      const clean = stripKeyAndJustificationFields(item);
      if (byNum.has(Number(item.number))) updated++;
      else added++;
      byNum.set(Number(item.number), clean);
      const k = parsedKeysMap[item.questionId] || parsedKeysMap[String(item.number)];
      if (k) {
        curKeys[clean.questionId] = k;
      }
    });

    const sorted = Array.from(byNum.values()).sort((a, b) => Number(a.number) - Number(b.number));
    localStorage.setItem(STORAGE_KEYS.draftQuestions, JSON.stringify(sorted));
    localStorage.setItem(STORAGE_KEYS.draftKeys, JSON.stringify(curKeys));
    return { total: sorted.length, added, updated };
  }

  function clearDraftBank() {
    localStorage.removeItem(STORAGE_KEYS.draftQuestions);
    localStorage.removeItem(STORAGE_KEYS.draftKeys);
    saveSettings({ isPublished: false });
  }

  /** Resolves isolated answer keys + justifications ONLY upon final submission or in Admin preview. */
  function resolvePaperKeys(paperKey) {
    if (paperKey === 'cuet-pg-2027-mock1-draft') {
      return Promise.resolve(loadDraftKeys());
    }
    if (paperKey === 'cuet-pg-2027-mock1') {
      if (global.__cuetPaper1KeysOnSubmit) {
        return Promise.resolve(global.__cuetPaper1KeysOnSubmit);
      }
      if (typeof global.fetch === 'function' && global.location && global.location.protocol !== 'file:') {
        return global.fetch('data/cuet-pg-2027-mock1-keys.json')
          .then(r => {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.json();
          })
          .then(data => {
            global.__cuetPaper1KeysOnSubmit = data.keys || data;
            return global.__cuetPaper1KeysOnSubmit;
          });
      }
      return new Promise((resolve, reject) => {
        const sc = document.createElement('script');
        sc.src = 'js/cuet-pg-2027-mock1-keys.js';
        sc.onload = () => {
          global.__cuetPaper1KeysOnSubmit = global.cuetPg2027Mock1Keys || {};
          resolve(global.__cuetPaper1KeysOnSubmit);
        };
        sc.onerror = () => reject(new Error('Failed to load CUET PG 2027 answer keys'));
        document.head.appendChild(sc);
      });
    }
    return Promise.resolve({});
  }

  /** Live Attempt State Persistence across Page Refresh (per paperKey). */
  function saveLiveAttempt(paperKey, stateObj) {
    if (!paperKey) return;
    try {
      localStorage.setItem(STORAGE_KEYS.liveAttemptPrefix + paperKey, JSON.stringify(stateObj));
    } catch (e) { /* storage disabled */ }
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

  global.Cuet2027Manager = {
    STORAGE_KEYS,
    DEFAULT_SETTINGS,
    OPT_LETTERS,
    escapeHtml,
    formatInlineHtml,
    formatCuetQuestionHtml,
    renderMathIn,
    inspectFieldNotation,
    inspectQuestionItem,
    buildStableIds,
    stripKeyAndJustificationFields,
    parseCuetMarkdownBatch,
    loadDraftQuestions,
    loadDraftKeys,
    loadSettings,
    saveSettings,
    upsertDraftBatch,
    clearDraftBank,
    resolvePaperKeys,
    saveLiveAttempt,
    loadLiveAttempt,
    clearLiveAttempt
  };
})(window);
