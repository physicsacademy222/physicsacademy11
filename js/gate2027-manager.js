/**
 * Shared GATE Physics 2027 question editor, validator, KaTeX math renderer,
 * separated key-vault storage, batch importer, and exact grading helpers.
 */
(function (global) {
  'use strict';

  const STORAGE_KEYS = {
    questions: 'gate_2027_custom_questions',
    keys: 'gate_2027_custom_keys',
    settings: 'gate_2027_custom_settings'
  };

  const DEFAULT_SETTINGS = {
    examTitle: 'GATE 2027 Physics Examination (Custom Set)',
    durationMinutes: 180
  };

  const KATEX_DELIMITERS = [
    { left: '\\[', right: '\\]', display: true },
    { left: '$$', right: '$$', display: true },
    { left: '\\(', right: '\\)', display: false },
    { left: '$', right: '$', display: false }
  ];

  const OPT_LETTERS = ['A', 'B', 'C', 'D'];

  /** Escapes HTML special characters so raw LaTeX '<' and '>' stay intact inside text nodes. */
  function escapeHtml(raw) {
    return String(raw ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /** Renders prose + inline/display math into an HTML string without mutating formulas. */
  function formatGateQuestionHtml(rawText, qNumber) {
    const src = String(rawText ?? '').trim();
    const parts = src.split(/(\\\[[\s\S]*?\\\]|\$\$[\s\S]*?\$\$)/g);
    let prefixPlaced = false;
    const prefix = (qNumber !== undefined && qNumber !== null && qNumber !== '')
      ? `<strong class="q-inline-num">Q${escapeHtml(qNumber)}.</strong> `
      : '';

    return parts.map(part => {
      if (!part) return '';
      if (part.startsWith('\\[') || part.startsWith('$$')) {
        const prefixOut = (!prefixPlaced && prefix) ? ((prefixPlaced = true), prefix) : '';
        return prefixOut + `<div class="gate-disp-wrap">${escapeHtml(part)}</div>`;
      }
      const trimmed = part.replace(/^\n+|\n+$/g, '');
      if (!trimmed) return '';
      const escaped = escapeHtml(trimmed).replace(/\n{2,}/g, '<span class="gate-para-gap"></span>');
      if (!prefixPlaced && prefix) {
        prefixPlaced = true;
        return prefix + escaped;
      }
      return escaped;
    }).join('');
  }

  /** Renders inline text (options, units, answer values) safely for KaTeX. */
  function formatGateInlineHtml(rawText) {
    return escapeHtml(String(rawText ?? '').trim());
  }

  /** Runs KaTeX auto-render on a target DOM element, retrying if defer script is still loading. */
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

  /** Computes count of non-escaped token occurrences via regex. */
  function countMatches(str, regex) {
    const m = String(str).match(regex);
    return m ? m.length : 0;
  }

  /** Validates a single field's LaTeX delimiters, braces, environments, and KaTeX syntax. */
  function inspectFieldNotation(rawText, fieldLabel) {
    const text = String(rawText ?? '');
    const warnings = [];
    if (!text.trim()) return warnings;

    // 1. Check inline/display delimiter parity
    const openParen = countMatches(text, /\\\(/g);
    const closeParen = countMatches(text, /\\\)/g);
    if (openParen !== closeParen) {
      warnings.push(`${fieldLabel}: Unmatched inline math delimiter \\( (${openParen}) vs \\) (${closeParen}).`);
    }

    const openBrk = countMatches(text, /\\\[/g);
    const closeBrk = countMatches(text, /\\\]/g);
    if (openBrk !== closeBrk) {
      warnings.push(`${fieldLabel}: Unmatched display math delimiter \\[ (${openBrk}) vs \\] (${closeBrk}).`);
    }

    // Check unescaped '$' parity after masking '$$'
    const withoutDisplayDollar = text.replace(/\$\$/g, () => '\u0000\u0000');
    const displayDollarPairs = countMatches(text, /\$\$/g);
    if (displayDollarPairs % 2 !== 0) {
      warnings.push(`${fieldLabel}: Unclosed $$ display math block.`);
    }
    const singleDollars = countMatches(withoutDisplayDollar, /(?<!\\)\$/g);
    if (singleDollars % 2 !== 0) {
      warnings.push(`${fieldLabel}: Unpaired $ delimiter.`);
    }

    // Check \begin{env} vs \end{env}
    const begins = Array.from(text.matchAll(/\\begin\{([^}]+)\}/g)).map(m => m[1]);
    const ends = Array.from(text.matchAll(/\\end\{([^}]+)\}/g)).map(m => m[1]);
    if (begins.length !== ends.length) {
      warnings.push(`${fieldLabel}: Mismatched \\begin{...} (${begins.length}) and \\end{...} (${ends.length}).`);
    }

    // 2. Inspect each extracted math segment with brace balance + KaTeX parse check
    const mathSegRegex = /\\\[([\s\S]*?)\\\]|\$\$([\s\S]*?)\$\$|\\\(([\s\S]*?)\\\)|(?<!\\)\$([^$\n]+?)(?<!\\)\$/g;
    let coveredRanges = [];
    let m;
    while ((m = mathSegRegex.exec(text)) !== null) {
      coveredRanges.push([m.index, m.index + m[0].length]);
      const inner = (m[1] ?? m[2] ?? m[3] ?? m[4] ?? '').trim();
      if (!inner) {
        warnings.push(`${fieldLabel}: Empty math delimiter block found.`);
        continue;
      }
      let depth = 0;
      for (let i = 0; i < inner.length; i++) {
        if (inner[i] === '{' && inner[i - 1] !== '\\') depth++;
        else if (inner[i] === '}' && inner[i - 1] !== '\\') depth--;
        if (depth < 0) break;
      }
      if (depth !== 0) {
        warnings.push(`${fieldLabel}: Unbalanced curly braces inside math expression "${inner.slice(0, 40)}".`);
      }
      if (/\\left(?![.\(\[\|\\\/]|\\\{|\\langle|\\lvert|\\lVert)/.test(inner)) {
        // Basic \left / \right count check
      }
      const lefts = countMatches(inner, /\\left\b/g);
      const rights = countMatches(inner, /\\right\b/g);
      if (lefts !== rights) {
        warnings.push(`${fieldLabel}: Unmatched \\left (${lefts}) and \\right (${rights}) in "${inner.slice(0, 40)}".`);
      }
      if (typeof global.katex === 'object' && typeof global.katex.renderToString === 'function') {
        try {
          global.katex.renderToString(inner, { displayMode: Boolean(m[1] || m[2]), throwOnError: true, strict: false });
        } catch (err) {
          warnings.push(`${fieldLabel}: KaTeX syntax issue in "${inner.slice(0, 40)}" — ${err.message.replace(/^KaTeX parse error:\s*/i, '')}`);
        }
      }
    }

    // 3. Flag stray LaTeX commands outside math delimiters
    let outsideText = '';
    let pos = 0;
    coveredRanges.forEach(([s, e]) => {
      outsideText += text.slice(pos, s) + ' ';
      pos = e;
    });
    outsideText += text.slice(pos);
    const bareCmd = outsideText.match(/\\(frac|dfrac|tfrac|sqrt|alpha|beta|gamma|delta|epsilon|theta|lambda|mu|nu|omega|Omega|hbar|partial|nabla|langle|rangle|begin|end|mathrm|mathbf|hat|overline)\b/);
    if (bareCmd) {
      warnings.push(`${fieldLabel}: LaTeX command "\\${bareCmd[1]}" appears outside \\( ... \\) math delimiters.`);
    }

    return warnings;
  }

  /** Aggregates LaTeX/notation warnings across question stem, options, and unit. */
  function inspectQuestionNotation(q) {
    const warnings = [];
    warnings.push(...inspectFieldNotation(q.question, 'Question stem'));
    if (q.type !== 'NAT' && Array.isArray(q.options)) {
      q.options.forEach((opt, i) => {
        warnings.push(...inspectFieldNotation(opt, `Option (${OPT_LETTERS[i] || i + 1})`));
      });
    }
    if (q.type === 'NAT' && q.unit) {
      warnings.push(...inspectFieldNotation(q.unit, 'Unit'));
    }
    return warnings;
  }

  /** Parses numeric entry strictly, allowing zero, negatives, decimals, and scientific notation. */
  function parseStrictNumber(val) {
    const raw = String(val ?? '').trim();
    if (!raw) return null;
    const cleaned = raw.replace(/\s+/g, '');
    if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(cleaned)) return null;
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : null;
  }

  /** Builds Oxford-comma letter list like "B" or "A and C" or "A, C and D". */
  function joinOptionLetters(indices) {
    const letters = (Array.isArray(indices) ? indices : [])
      .slice()
      .sort((a, b) => a - b)
      .map(i => OPT_LETTERS[i] || String(i));
    if (letters.length === 0) return '';
    if (letters.length === 1) return letters[0];
    if (letters.length === 2) return `${letters[0]} and ${letters[1]}`;
    return `${letters.slice(0, -1).join(', ')} and ${letters[letters.length - 1]}`;
  }

  /** Returns default negative mark for a GATE question type & marks value. */
  function computeDefaultNegMarks(type, marks) {
    if (type === 'MCQ') {
      const m = Number(marks);
      if (Number.isFinite(m) && m > 0) return Number((m / 3).toFixed(6));
    }
    return 0;
  }

  /** Builds public (key-stripped) question + isolated key record, deriving draft/published status. */
  function normalizeAndValidateItem(input) {
    const type = ['MCQ', 'MSQ', 'NAT'].includes(String(input.type || '').toUpperCase())
      ? String(input.type).toUpperCase()
      : 'MCQ';
    const num = parseInt(input.number, 10);
    const section = String(input.section || input.part || 'Physics').trim() || 'Physics';
    const marksRaw = input.marks;
    const hasMarks = marksRaw !== undefined && marksRaw !== null && String(marksRaw).trim() !== '' && Number(marksRaw) > 0;
    const marks = hasMarks ? Number(marksRaw) : null;
    const negMarks = (input.negMarks !== undefined && input.negMarks !== null && String(input.negMarks).trim() !== '')
      ? Number(input.negMarks)
      : (hasMarks ? computeDefaultNegMarks(type, marks) : 0);

    const missingFields = [];
    const questionText = String(input.question ?? '').trim();
    if (!questionText) missingFields.push('question text');
    if (!hasMarks) missingFields.push('marks');

    let options = [];
    const keyRecord = { number: num, type };

    if (type === 'MCQ' || type === 'MSQ') {
      options = Array.isArray(input.options) ? input.options.map(o => String(o ?? '').trim()) : ['', '', '', ''];
      while (options.length < 4) options.push('');
      options = options.slice(0, 4);
      options.forEach((opt, oi) => {
        if (!opt) missingFields.push(`Option (${OPT_LETTERS[oi]})`);
      });

      if (type === 'MCQ') {
        const ci = (input.correctIndex !== undefined && input.correctIndex !== null && input.correctIndex !== '')
          ? parseInt(input.correctIndex, 10)
          : (input.correctAnswer ? OPT_LETTERS.indexOf(String(input.correctAnswer).trim().toUpperCase()) : -1);
        if (Number.isInteger(ci) && ci >= 0 && ci <= 3) {
          keyRecord.correctIndex = ci;
          keyRecord.correctAnswer = OPT_LETTERS[ci];
        } else {
          missingFields.push('answer key');
        }
      } else {
        let arr = Array.isArray(input.correctIndices) ? input.correctIndices : [];
        if (arr.length === 0 && input.correctAnswer) {
          arr = String(input.correctAnswer)
            .split(/[,&\s]+|\band\b/i)
            .map(s => OPT_LETTERS.indexOf(s.trim().toUpperCase()))
            .filter(idx => idx >= 0 && idx <= 3);
        }
        const unique = Array.from(new Set(arr.map(n => parseInt(n, 10)).filter(n => n >= 0 && n <= 3))).sort((a, b) => a - b);
        if (unique.length > 0) {
          keyRecord.correctIndices = unique;
          keyRecord.correctAnswer = joinOptionLetters(unique);
        } else {
          missingFields.push('answer key');
        }
      }
    } else {
      // NAT: zero is valid; blank or non-numeric is missing
      const natAnsRaw = (input.correctAnswer !== undefined && input.correctAnswer !== null) ? String(input.correctAnswer).trim() : '';
      const hasRangeMin = input.rangeMin !== undefined && input.rangeMin !== null && String(input.rangeMin).trim() !== '';
      const hasRangeMax = input.rangeMax !== undefined && input.rangeMax !== null && String(input.rangeMax).trim() !== '';
      const minVal = hasRangeMin ? parseStrictNumber(input.rangeMin) : null;
      const maxVal = hasRangeMax ? parseStrictNumber(input.rangeMax) : null;
      const ansVal = natAnsRaw !== '' ? parseStrictNumber(natAnsRaw) : null;

      if (hasRangeMin && hasRangeMax && minVal !== null && maxVal !== null) {
        if (minVal > maxVal) {
          missingFields.push('valid NAT range (min <= max)');
        } else {
          keyRecord.natRange = { min: minVal, max: maxVal, minRaw: String(input.rangeMin).trim(), maxRaw: String(input.rangeMax).trim() };
        }
      }
      if (natAnsRaw !== '' && ansVal === null && !keyRecord.natRange) {
        missingFields.push('valid numeric answer');
      } else if (natAnsRaw !== '' && ansVal !== null) {
        keyRecord.correctAnswer = natAnsRaw;
        keyRecord.numericValue = ansVal;
      }
      if (keyRecord.correctAnswer === undefined && !keyRecord.natRange) {
        missingFields.push('answer key');
      }
      if (input.unit !== undefined && input.unit !== null && String(input.unit).trim() !== '') {
        keyRecord.unit = String(input.unit).trim();
      }
      if (input.correctAnswerDisplay) {
        keyRecord.correctAnswerDisplay = String(input.correctAnswerDisplay).trim();
      }
    }

    const status = missingFields.length > 0 ? 'draft' : 'published';
    const publicQuestion = {
      id: num,
      number: num,
      part: section,
      section,
      subj: `${section} (${type}${marks ? ` · ${marks} ${marks === 1 ? 'mark' : 'marks'}` : ''})`,
      type,
      marks: marks ?? 0,
      negMarks,
      marksThirds: Math.round((marks ?? 0) * 3),
      negThirds: Math.round((negMarks ?? 0) * 3),
      marksDisplay: hasMarks
        ? `+${Number(marks).toFixed(2)} / ${negMarks > 0 ? ('-' + (Math.round(negMarks * 3) === 1 ? '1/3' : (Math.round(negMarks * 3) === 2 ? '2/3' : Number(negMarks).toFixed(2)))) : '0.00'}`
        : 'Draft (Marks unset)',
      unit: input.unit ? String(input.unit).trim() : '',
      inputUnitLabel: input.inputUnitLabel ? String(input.inputUnitLabel).trim() : (input.unit ? String(input.unit).trim() : ''),
      question: questionText,
      options,
      status,
      missingFields
    };
    publicQuestion.notationWarnings = inspectQuestionNotation(publicQuestion);

    return { publicQuestion, keyRecord, status, missingFields };
  }

  /** Strips any key fields if accidentally attached, preserving public view only. */
  function stripAnswerKeyFields(q) {
    if (!q || typeof q !== 'object') return q;
    const copy = Object.assign({}, q);
    delete copy.correctIndex;
    delete copy.correctIndices;
    delete copy.correctAnswer;
    delete copy.correctAnswerDisplay;
    delete copy.natRange;
    delete copy.numericValue;
    delete copy.solution;
    delete copy.explanation;
    delete copy.hint;
    return copy;
  }

  /** Formats the post-submission / preview answer key line below each question. */
  function formatAnswerKeyHtml(q, keyObj) {
    const k = keyObj || {};
    if (q.type === 'MCQ') {
      const letter = (k.correctIndex !== undefined && k.correctIndex !== null && k.correctIndex >= 0 && k.correctIndex <= 3)
        ? OPT_LETTERS[k.correctIndex]
        : (k.correctAnswer || '');
      return letter
        ? `<strong>Correct option:</strong> ${escapeHtml(letter)}`
        : `<span class="gate-draft-flag">Draft &mdash; Missing answer key</span>`;
    }
    if (q.type === 'MSQ') {
      const joined = Array.isArray(k.correctIndices) && k.correctIndices.length > 0
        ? joinOptionLetters(k.correctIndices)
        : (k.correctAnswer || '');
      return joined
        ? `<strong>Correct options:</strong> ${escapeHtml(joined)}`
        : `<span class="gate-draft-flag">Draft &mdash; Missing answer key</span>`;
    }
    // NAT
    if (k.correctAnswerDisplay) {
      return `<strong>Correct answer:</strong> ${formatGateInlineHtml(k.correctAnswerDisplay)}`;
    }
    if (k.natRange && k.correctAnswer === undefined) {
      const unitHtml = (k.unit || q.unit) ? ` ${formatGateInlineHtml(k.unit || q.unit)}` : '';
      return `<strong>Correct answer:</strong> ${escapeHtml(k.natRange.minRaw)} to ${escapeHtml(k.natRange.maxRaw)}${unitHtml}`;
    }
    if (k.correctAnswer !== undefined && k.correctAnswer !== null && String(k.correctAnswer).trim() !== '') {
      const unitStr = (k.unit !== undefined && k.unit !== '') ? k.unit : (q.unit || '');
      let unitHtml = '';
      if (unitStr) {
        const hasDelims = /(\\\(|\\\[|\$)/.test(unitStr);
        if (hasDelims) {
          unitHtml = ` ${formatGateInlineHtml(unitStr)}`;
        } else if (/\\/.test(unitStr)) {
          unitHtml = ` \\(${escapeHtml(unitStr)}\\)`;
        } else {
          unitHtml = ` ${escapeHtml(unitStr)}`;
        }
      }
      const rangeNote = k.natRange ? ` (accepted range: ${escapeHtml(k.natRange.minRaw)} to ${escapeHtml(k.natRange.maxRaw)})` : '';
      return `<strong>Correct answer:</strong> ${escapeHtml(String(k.correctAnswer).trim())}${unitHtml}${rangeNote}`;
    }
    return `<span class="gate-draft-flag">Draft &mdash; Missing answer key</span>`;
  }

  /** Grades a single question response cleanly against a key record. */
  function gradeGateResponse(q, keyObj, resp) {
    const hasResp = Array.isArray(resp)
      ? resp.length > 0
      : (resp !== undefined && resp !== null && String(resp).trim() !== '');
    if (!hasResp) return { attempted: false, isCorrect: false, marksDeltaThirds: 0 };

    const qMarksThirds = q.marksThirds !== undefined ? Number(q.marksThirds) : Math.round(Number(q.marks || 0) * 3);
    const qNegThirds = q.negThirds !== undefined ? Number(q.negThirds) : Math.round(Number(q.negMarks || 0) * 3);

    let isCorrect = false;
    if (q.type === 'MCQ') {
      isCorrect = Number(resp) === Number(keyObj?.correctIndex);
    } else if (q.type === 'MSQ') {
      const exp = (Array.isArray(keyObj?.correctIndices) ? keyObj.correctIndices : []).slice().sort((a, b) => a - b);
      const usr = (Array.isArray(resp) ? resp : []).slice().sort((a, b) => a - b);
      isCorrect = exp.length > 0 && exp.length === usr.length && exp.every((v, idx) => v === usr[idx]);
    } else {
      const uVal = parseStrictNumber(resp);
      if (uVal !== null && keyObj) {
        if (keyObj.natRange && uVal >= keyObj.natRange.min - 1e-9 && uVal <= keyObj.natRange.max + 1e-9) {
          isCorrect = true;
        } else if (keyObj.correctAnswer !== undefined && keyObj.correctAnswer !== null && String(keyObj.correctAnswer).trim() !== '') {
          const expVal = keyObj.numericValue !== undefined ? Number(keyObj.numericValue) : parseStrictNumber(keyObj.correctAnswer);
          if (expVal !== null) {
            const tol = Math.max(1e-6, Math.abs(expVal) * 1e-6);
            isCorrect = Math.abs(uVal - expVal) <= tol;
          }
        }
      }
    }

    return {
      attempted: true,
      isCorrect,
      marksDeltaThirds: isCorrect ? qMarksThirds : -qNegThirds
    };
  }

  /** Storage CRUD for GATE 2027 custom set (questions & keys stored separately). */
  function loadCustomQuestions() {
    try {
      const arr = JSON.parse(localStorage.getItem(STORAGE_KEYS.questions) || '[]');
      return Array.isArray(arr) ? arr.map(stripAnswerKeyFields) : [];
    } catch (e) {
      return [];
    }
  }

  function loadCustomKeys() {
    try {
      const obj = JSON.parse(localStorage.getItem(STORAGE_KEYS.keys) || '{}');
      return (obj && typeof obj === 'object') ? obj : {};
    } catch (e) {
      return {};
    }
  }

  function loadCustomSettings() {
    try {
      const obj = JSON.parse(localStorage.getItem(STORAGE_KEYS.settings) || 'null');
      return Object.assign({}, DEFAULT_SETTINGS, (obj && typeof obj === 'object') ? obj : {});
    } catch (e) {
      return Object.assign({}, DEFAULT_SETTINGS);
    }
  }

  function saveCustomSettings(settings) {
    const merged = Object.assign({}, DEFAULT_SETTINGS, settings || {});
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(merged));
    return merged;
  }

  function persistCustomBank(questions, keysMap) {
    const sorted = questions.slice().sort((a, b) => Number(a.number) - Number(b.number)).map(stripAnswerKeyFields);
    localStorage.setItem(STORAGE_KEYS.questions, JSON.stringify(sorted));
    localStorage.setItem(STORAGE_KEYS.keys, JSON.stringify(keysMap || {}));
    return sorted;
  }

  function upsertCustomQuestion(input, options = {}) {
    const allowOverwrite = Boolean(options.allowOverwrite);
    const existing = loadCustomQuestions();
    const keysMap = loadCustomKeys();

    let num = parseInt(input.number, 10);
    if (!Number.isInteger(num) || num < 1) {
      num = existing.reduce((mx, q) => Math.max(mx, Number(q.number) || 0), 0) + 1;
    }

    const dupIdx = existing.findIndex(q => Number(q.number) === num);
    if (dupIdx >= 0 && !allowOverwrite) {
      return {
        ok: false,
        duplicate: true,
        error: `Question Q${num} already exists. Click Edit on Q${num}, choose another number, or confirm overwrite.`,
        number: num
      };
    }

    const res = normalizeAndValidateItem(Object.assign({}, input, { number: num }));
    if (res.missingFields.includes('question text')) {
      return { ok: false, duplicate: false, error: 'Question text is required.' };
    }

    if (dupIdx >= 0) existing[dupIdx] = res.publicQuestion;
    else existing.push(res.publicQuestion);
    keysMap[String(num)] = res.keyRecord;
    persistCustomBank(existing, keysMap);

    return {
      ok: true,
      duplicate: false,
      item: res.publicQuestion,
      key: res.keyRecord,
      status: res.status,
      missingFields: res.missingFields
    };
  }

  function deleteCustomQuestion(number) {
    const target = Number(number);
    const existing = loadCustomQuestions().filter(q => Number(q.number) !== target);
    const keysMap = loadCustomKeys();
    delete keysMap[String(target)];
    persistCustomBank(existing, keysMap);
    return { questions: existing, keys: keysMap };
  }

  function clearCustomBank() {
    localStorage.removeItem(STORAGE_KEYS.questions);
    localStorage.removeItem(STORAGE_KEYS.keys);
    return { questions: [], keys: {} };
  }

  /** Derives published/draft counts & total marks dynamically from saved items. */
  function deriveBankStats(questionsInput) {
    const qs = Array.isArray(questionsInput) ? questionsInput : loadCustomQuestions();
    const published = qs.filter(q => q.status !== 'draft');
    const drafts = qs.filter(q => q.status === 'draft');
    const totalMarks = published.reduce((sum, q) => sum + (Number(q.marks) || 0), 0);
    const totalMarksRounded = Math.round(totalMarks * 100) / 100;
    const notationFlagCount = qs.filter(q => Array.isArray(q.notationWarnings) && q.notationWarnings.length > 0).length;
    return {
      totalCount: qs.length,
      publishedCount: published.length,
      draftCount: drafts.length,
      totalMarks: totalMarksRounded,
      notationFlagCount
    };
  }

  /** Parses markdown-style pasted batch (e.g. **Q1.**, (A)..(D), **Correct option/options/answer:**). */
  function parseMarkdownBatch(rawText, existingQuestions) {
    const src = String(rawText ?? '').replace(/\r\n/g, '\n').trim();
    if (!src) return { items: [], duplicates: [], errors: ['Paste at least one question before importing.'] };

    let curSection = 'Physics';
    let curType = '';
    let curMarks = null;
    const lines = src.split('\n');
    const blocks = [];
    let curBlock = null;

    const flushBlock = () => {
      if (curBlock) blocks.push(curBlock);
      curBlock = null;
    };

    lines.forEach(line => {
      const trimmed = line.trim();
      const headMatch = trimmed.match(/^#{1,4}\s+(.+)$/);
      if (headMatch) {
        const hText = headMatch[1];
        if (/general aptitude/i.test(hText)) curSection = 'General Aptitude';
        else if (/physics/i.test(hText)) curSection = 'Physics';
        if (/multiple-select|msq/i.test(hText)) curType = 'MSQ';
        else if (/numerical/i.test(hText)) curType = 'NAT';
        else if (/mcq/i.test(hText)) curType = 'MCQ';
        const mk = hText.match(/(\d+(?:\.\d+)?)\s*marks?\s*each/i);
        if (mk) curMarks = Number(mk[1]);
        return;
      }
      const qStart = line.match(/^\s*\*{0,2}Q(\d+)\.\*{0,2}\s*(.*)$/);
      if (qStart) {
        flushBlock();
        curBlock = {
          number: parseInt(qStart[1], 10),
          section: curSection,
          typeHint: curType,
          marks: curMarks,
          rawLines: [qStart[2]]
        };
      } else if (curBlock) {
        curBlock.rawLines.push(line);
      }
    });
    flushBlock();

    if (blocks.length === 0) {
      return { items: [], duplicates: [], errors: ['No questions matching **Q1.** format were detected.'] };
    }

    const existingNums = new Set((existingQuestions || []).map(q => Number(q.number)));
    const seenInBatch = new Set();
    const items = [];
    const duplicates = [];

    blocks.forEach(blk => {
      const num = blk.number;
      if (existingNums.has(num) || seenInBatch.has(num)) {
        duplicates.push(num);
      }
      seenInBatch.add(num);

      const stemLines = [];
      const opts = ['', '', '', ''];
      let activeOpt = -1;
      let ansLine = '';

      blk.rawLines.forEach(ln => {
        const t = ln.trim();
        const ansMatch = t.match(/^\*{0,2}Correct\s+(option|options|answer)\s*:\s*(.+?)\*{0,2}$/i);
        if (ansMatch) {
          ansLine = ansMatch[0].replace(/^\*{2}|\*{2}$/g, '').trim();
          activeOpt = -1;
          return;
        }
        const optMatch = t.match(/^\(([A-D])\)\s*(.*)$/);
        if (optMatch) {
          activeOpt = OPT_LETTERS.indexOf(optMatch[1]);
          opts[activeOpt] = optMatch[2].trim();
          return;
        }
        if (activeOpt >= 0) {
          if (t) opts[activeOpt] += ' ' + t;
        } else {
          stemLines.push(ln.replace(/\s+$/, ''));
        }
      });

      const hasAnyOpt = opts.some(Boolean);
      let inferredType = blk.typeHint || (hasAnyOpt ? 'MCQ' : 'NAT');
      if (/^Correct\s+options\s*:/i.test(ansLine)) inferredType = 'MSQ';
      else if (/^Correct\s+option\s*:/i.test(ansLine)) inferredType = 'MCQ';
      else if (/^Correct\s+answer\s*:/i.test(ansLine)) inferredType = 'NAT';

      const parsedItem = {
        number: num,
        section: blk.section,
        type: inferredType,
        marks: blk.marks,
        question: stemLines.join('\n').trim(),
        options: hasAnyOpt ? opts : []
      };

      if (inferredType === 'MCQ') {
        const m = ansLine.match(/^Correct\s+option\s*:\s*([A-D])\b/i);
        if (m) parsedItem.correctAnswer = m[1].toUpperCase();
      } else if (inferredType === 'MSQ') {
        const m = ansLine.match(/^Correct\s+options\s*:\s*(.+)$/i);
        if (m) parsedItem.correctAnswer = m[1].trim();
      } else {
        const m = ansLine.match(/^Correct\s+answer\s*:\s*(.+)$/i);
        if (m) {
          let rhs = m[1].trim();
          // Strip outer inline \( ... \) only to inspect numeric + unit
          const unwrapped = rhs.replace(/^\\\(([\s\S]*)\\\)$/, '$1').trim();
          const numMatch = unwrapped.match(/^([+-]?(?:\d+(?:\\,\d+)*\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)(?:\s*(.*))?$/);
          if (numMatch) {
            parsedItem.correctAnswer = numMatch[1].replace(/\\,/g, '');
            const unitPart = (numMatch[2] || '').trim();
            if (unitPart) {
              parsedItem.unit = /\\/.test(unitPart) ? `\\(${unitPart}\\)` : unitPart;
              parsedItem.correctAnswerDisplay = rhs;
            }
          }
        }
      }
      items.push(parsedItem);
    });

    return { items, duplicates, errors: [] };
  }

  /** Dynamically resolves answer keys upon submission (never loaded during live student attempt). */
  function resolvePaperKeys(paperKey) {
    if (paperKey === 'gate-physics-2027-custom') {
      return Promise.resolve(loadCustomKeys());
    }
    if (paperKey === 'gate-physics-2027-paper1') {
      if (global.__gatePaper1KeysOnSubmit) {
        return Promise.resolve(global.__gatePaper1KeysOnSubmit);
      }
      if (typeof global.fetch === 'function' && global.location && global.location.protocol !== 'file:') {
        return global.fetch('data/gate-physics-2027-paper1-keys.json')
          .then(r => {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return r.json();
          })
          .then(data => {
            global.__gatePaper1KeysOnSubmit = data.keys || data;
            return global.__gatePaper1KeysOnSubmit;
          });
      }
      return new Promise((resolve, reject) => {
        const sc = document.createElement('script');
        sc.src = 'js/gate-physics-2027-paper1-keys.js';
        sc.onload = () => {
          global.__gatePaper1KeysOnSubmit = global.gatePhysics2027Paper1Keys || {};
          resolve(global.__gatePaper1KeysOnSubmit);
        };
        sc.onerror = () => reject(new Error('Failed to load GATE Physics 2027 answer keys'));
        document.head.appendChild(sc);
      });
    }
    return Promise.resolve({});
  }

  global.Gate2027Manager = {
    STORAGE_KEYS,
    OPT_LETTERS,
    escapeHtml,
    formatGateQuestionHtml,
    formatGateInlineHtml,
    renderMathIn,
    inspectFieldNotation,
    inspectQuestionNotation,
    parseStrictNumber,
    joinOptionLetters,
    computeDefaultNegMarks,
    normalizeAndValidateItem,
    stripAnswerKeyFields,
    formatAnswerKeyHtml,
    gradeGateResponse,
    loadCustomQuestions,
    loadCustomKeys,
    loadCustomSettings,
    saveCustomSettings,
    persistCustomBank,
    upsertCustomQuestion,
    deleteCustomQuestion,
    clearCustomBank,
    deriveBankStats,
    parseMarkdownBatch,
    resolvePaperKeys
  };
})(window);
