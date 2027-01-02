// ═══════════════════════════════════════════════════════════════════════════
// VIRTUAL SCIENTIFIC CALCULATOR FOR PHYSICS CBT EXAMINATIONS
// Safe mathematical expression evaluation (No eval() used)
// Supports: Trig (DEG/RAD), Logs, Powers, Roots, Memory, Parentheses, Constants
// ═══════════════════════════════════════════════════════════════════════════

(function () {
  let isRadMode = false; // Default: Degrees mode for physics problems
  let memoryValue = 0;
  let currentExpression = '';
  let lastResult = null;

  // Safe Tokenizer & Evaluator
  function safeEvaluate(expr) {
    if (!expr || expr.trim() === '') return 0;
    
    // Factorial helper (safe integer/gamma-free up to 170!)
    function factorial(n) {
      if (!Number.isFinite(n) || n < 0 || Math.floor(n) !== n || n > 170) {
        throw new Error('Invalid factorial');
      }
      let r = 1;
      for (let k = 2; k <= n; k++) r *= k;
      return r;
    }

    // Replace visual symbols
    let sanitized = expr
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/−/g, '-')
      .replace(/π/g, '(' + Math.PI.toString() + ')');

    // Tokenizer
    const tokens = [];
    let i = 0;
    while (i < sanitized.length) {
      const ch = sanitized[i];
      if (/\s/.test(ch)) { i++; continue; }
      
      if (/[0-9.]/.test(ch)) {
        let numStr = '';
        while (i < sanitized.length && /[0-9.]/.test(sanitized[i])) {
          numStr += sanitized[i++];
        }
        // Scientific notation (e.g., 1.5E-3, 6.626E-34)
        if (i < sanitized.length && sanitized[i] === 'E') {
          numStr += sanitized[i++];
          if (i < sanitized.length && (sanitized[i] === '+' || sanitized[i] === '-')) {
            numStr += sanitized[i++];
          }
          let expDigits = '';
          while (i < sanitized.length && /[0-9]/.test(sanitized[i])) {
            expDigits += sanitized[i++];
          }
          if (!expDigits) throw new Error('Invalid exponent');
          numStr += expDigits;
        }
        tokens.push({ type: 'NUM', value: parseFloat(numStr) });
        continue;
      }

      if (/[a-zA-Z]/.test(ch)) {
        let fnName = '';
        while (i < sanitized.length && /[a-zA-Z0-9]/.test(sanitized[i])) {
          fnName += sanitized[i++];
        }
        if (fnName === 'e') {
          tokens.push({ type: 'NUM', value: Math.E });
        } else {
          tokens.push({ type: 'FN', value: fnName });
        }
        continue;
      }

      if ('+-*/^()!'.indexOf(ch) !== -1) {
        tokens.push({ type: 'OP', value: ch });
        i++;
        continue;
      }

      i++; // Skip unknown chars
    }

    // Recursive descent parser
    let pos = 0;
    function peek() { return tokens[pos]; }
    function consume() { return tokens[pos++]; }

    function parseExpression() {
      let node = parseTerm();
      while (peek() && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const right = parseTerm();
        node = op === '+' ? (node + right) : (node - right);
      }
      return node;
    }

    function parseTerm() {
      let node = parseFactor();
      while (peek() && (peek().value === '*' || peek().value === '/')) {
        const op = consume().value;
        const right = parseFactor();
        if (op === '/') {
          if (right === 0) throw new Error("Division by zero");
          node = node / right;
        } else {
          node = node * right;
        }
      }
      return node;
    }

    function parseFactor() {
      let node = parsePostfix();
      if (peek() && peek().value === '^') {
        consume();
        const right = parseFactor();
        node = Math.pow(node, right);
      }
      return node;
    }

    function parsePostfix() {
      let node = parsePower();
      while (peek() && peek().value === '!') {
        consume();
        node = factorial(node);
      }
      return node;
    }

    function parsePower() {
      const token = peek();
      if (!token) return 0;

      // Unary minus/plus
      if (token.type === 'OP' && (token.value === '-' || token.value === '+')) {
        const op = consume().value;
        const val = parsePower();
        return op === '-' ? -val : val;
      }

      // Functions (sin, cos, tan, log, ln, sqrt, etc.)
      if (token.type === 'FN') {
        const fn = consume().value.toLowerCase();
        let arg = 0;
        if (peek() && peek().value === '(') {
          consume(); // '('
          arg = parseExpression();
          if (peek() && peek().value === ')') consume(); // ')'
        } else {
          arg = parsePower();
        }

        switch (fn) {
          case 'sin':
            return Math.sin(isRadMode ? arg : (arg * Math.PI / 180));
          case 'cos':
            return Math.cos(isRadMode ? arg : (arg * Math.PI / 180));
          case 'tan':
            return Math.tan(isRadMode ? arg : (arg * Math.PI / 180));
          case 'asin':
            const asinVal = Math.asin(arg);
            return isRadMode ? asinVal : (asinVal * 180 / Math.PI);
          case 'acos':
            const acosVal = Math.acos(arg);
            return isRadMode ? acosVal : (acosVal * 180 / Math.PI);
          case 'atan':
            const atanVal = Math.atan(arg);
            return isRadMode ? atanVal : (atanVal * 180 / Math.PI);
          case 'sqrt':
            if (arg < 0) throw new Error("Invalid square root");
            return Math.sqrt(arg);
          case 'cbrt':
            return Math.cbrt(arg);
          case 'log':
          case 'log10':
            if (arg <= 0) throw new Error("Invalid log argument");
            return Math.log10(arg);
          case 'ln':
            if (arg <= 0) throw new Error("Invalid ln argument");
            return Math.log(arg);
          case 'exp':
            return Math.exp(arg);
          case 'abs':
            return Math.abs(arg);
          default:
            return arg;
        }
      }

      // Parentheses
      if (token.type === 'OP' && token.value === '(') {
        consume();
        const result = parseExpression();
        if (peek() && peek().value === ')') consume();
        return result;
      }

      // Numbers
      if (token.type === 'NUM') {
        return consume().value;
      }

      return 0;
    }

    return parseExpression();
  }

  // Calculator UI Functions
  window.calcInput = function (val) {
    const disp = document.getElementById('calcDisplay');
    if (!disp) return;
    
    if (val === 'C') {
      currentExpression = '';
      disp.value = '0';
      return;
    }

    if (val === 'DEL') {
      currentExpression = currentExpression.slice(0, -1);
      disp.value = currentExpression || '0';
      return;
    }

    if (val === '=') {
      try {
        const res = safeEvaluate(currentExpression);
        const formatted = Number.isInteger(res) && Math.abs(res) < 1e12
          ? res.toString()
          : ((Math.abs(res) >= 1e10 || (Math.abs(res) > 0 && Math.abs(res) < 1e-5))
            ? res.toExponential(6).replace(/\.?0+e/, 'e').replace('e', 'E')
            : parseFloat(res.toFixed(8)).toString());
        disp.value = formatted;
        lastResult = res;
        currentExpression = formatted;
      } catch (err) {
        disp.value = 'Error';
        currentExpression = '';
      }
      return;
    }

    // Functions with open parenthesis
    if (['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'sqrt', 'cbrt', 'log', 'ln', 'exp'].includes(val)) {
      currentExpression += val + '(';
      disp.value = currentExpression;
      return;
    }

    // Quick power/factorial shortcuts
    if (val === 'sq') {
      currentExpression = (currentExpression || '0') + '^2';
      disp.value = currentExpression;
      return;
    }
    if (val === 'cube') {
      currentExpression = (currentExpression || '0') + '^3';
      disp.value = currentExpression;
      return;
    }
    if (val === 'fact') {
      currentExpression = (currentExpression || '0') + '!';
      disp.value = currentExpression;
      return;
    }

    // Constants
    if (val === 'pi') {
      currentExpression += 'π';
      disp.value = currentExpression;
      return;
    }

    if (val === 'e') {
      currentExpression += 'e';
      disp.value = currentExpression;
      return;
    }

    // Memory keys
    if (val === 'MC') { memoryValue = 0; return; }
    if (val === 'MR') { currentExpression += memoryValue.toString(); disp.value = currentExpression; return; }
    if (val === 'M+') { memoryValue += parseFloat(disp.value || '0'); return; }
    if (val === 'M-') { memoryValue -= parseFloat(disp.value || '0'); return; }

    currentExpression += val;
    disp.value = currentExpression;
  };

  window.toggleCalcAngleMode = function () {
    isRadMode = !isRadMode;
    const btn = document.getElementById('calcAngleModeBtn');
    if (btn) {
      btn.textContent = isRadMode ? 'RAD' : 'DEG';
      btn.style.color = isRadMode ? '#10B981' : '#2563EB';
    }
  };

  window.toggleScientificCalculator = function () {
    const modal = document.getElementById('calcModal');
    if (!modal) return;
    const isVisible = modal.style.display === 'flex' || modal.style.display === 'block';
    modal.style.display = isVisible ? 'none' : 'block';
    if (!isVisible) {
      const disp = document.getElementById('calcDisplay');
      if (disp && !currentExpression) disp.value = '0';
    }
  };
})();
