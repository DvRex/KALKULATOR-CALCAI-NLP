/**
 * CalcAI — script.js
 * ─────────────────────────────────────────────
 * Fully functional calculator + NLP chatbot.
 * Architecture: modular functions, no libraries.
 * ─────────────────────────────────────────────
 */

/* ══════════════════════════════════════════════
   STATE
══════════════════════════════════════════════ */
const state = {
  currentInput: '',   
  lastResult:   null, 
  justEvaled:   false 
};

/* ══════════════════════════════════════════════
   DOM REFERENCES
══════════════════════════════════════════════ */
const displayResult     = document.getElementById('display-result');
const displayExpression = document.getElementById('display-expression');
const chatMessages      = document.getElementById('chat-messages');
const chatInput         = document.getElementById('chat-input');
const sendBtn           = document.getElementById('send-btn');
const clearChatBtn      = document.getElementById('clear-chat');

/* ══════════════════════════════════════════════
   CALCULATOR — CORE LOGIC
══════════════════════════════════════════════ */

function handleButtonClick(action, value) {
  switch (action) {
    case 'num':       handleNum(value);    break;
    case 'op':        handleOp(value);     break;
    case 'equals':    handleEquals();      break;
    case 'clear':     handleClear();       break;
    case 'backspace': handleBackspace();   break;
    case 'percent':   handlePercent();     break;
  }
}

function handleNum(val) {
  if (state.justEvaled) {
    state.currentInput = '';
    state.justEvaled = false;
  }

  if (val === '.') {
    const parts = state.currentInput.split(/[\+\-\×\÷]/);
    const lastPart = parts[parts.length - 1];
    if (lastPart.includes('.')) return;
  }

  if (val === '0' || val === '00') {
    const parts = state.currentInput.split(/[\+\-\×\÷]/);
    const lastPart = parts[parts.length - 1];
    if (lastPart === '0') return;
  }

  state.currentInput += val;
  updateDisplay();
}

function handleOp(op) {
  state.justEvaled = false;

  if (state.currentInput === '' && state.lastResult !== null) {
    state.currentInput = String(state.lastResult);
  }

  if (state.currentInput === '') return;

  const lastChar = state.currentInput.slice(-1);
  if (['+', '−', '×', '÷'].includes(lastChar)) {
    state.currentInput = state.currentInput.slice(0, -1);
  }

  state.currentInput += op;
  updateDisplay();
}

function handleEquals() {
  if (!state.currentInput || state.currentInput === '') return;

  const expr = state.currentInput;
  const result = safeEval(expr);

  if (result === null || result === undefined) {
    flashDisplay('Error');
    return;
  }

  displayExpression.textContent = expr + ' =';
  state.lastResult   = result;
  state.currentInput = String(result);
  state.justEvaled   = true;

  setDisplayValue(formatNumber(result));
  popDisplay();
}

function handleClear() {
  state.currentInput = '';
  state.justEvaled   = false;
  displayExpression.innerHTML = '&nbsp;';
  setDisplayValue('0');
}

function handleBackspace() {
  if (state.justEvaled) {
    handleClear();
    return;
  }
  state.currentInput = state.currentInput.slice(0, -1);
  updateDisplay();
}

function handlePercent() {
  if (!state.currentInput) return;
  const num = parseFloat(state.currentInput);
  if (isNaN(num)) return;
  
  const hasOp = /[\+\-\×\÷]/.test(state.currentInput);
  if (!hasOp) {
    const result = num / 100;
    state.currentInput = String(result);
    updateDisplay();
  }
}

function updateDisplay() {
  const val = state.currentInput;
  if (!val) {
    setDisplayValue('0');
    displayExpression.innerHTML = '&nbsp;';
  } else {
    setDisplayValue(val);
  }
}

function setDisplayValue(val) {
  displayResult.textContent = val;
}

function popDisplay() {
  displayResult.classList.add('pop');
  setTimeout(() => displayResult.classList.remove('pop'), 200);
}

function flashDisplay(msg) {
  displayResult.textContent = msg;
  displayResult.style.color = '#ff6060';
  setTimeout(() => {
    displayResult.style.color = '';
    handleClear();
  }, 1200);
}

function formatNumber(n) {
  if (Number.isInteger(n)) return String(n);
  return parseFloat(n.toFixed(10)).toString();
}


/* ══════════════════════════════════════════════
   SAFE EXPRESSION EVALUATOR
══════════════════════════════════════════════ */

function safeEval(expr) {
  try {
    let normalized = expr
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/−/g, '-')
      .replace(/,/g, '.');

    if (!/^[\d\s\+\-\*\/\.\(\)]+$/.test(normalized)) return null;
    if (/\/\s*0(?!\.)/.test(normalized)) return 'Infinity';

    const result = new Function(`"use strict"; return (${normalized})`)();
    if (!isFinite(result) || isNaN(result)) return null;
    return result;
  } catch (e) {
    return null;
  }
}


/* ══════════════════════════════════════════════
   NLP PIPELINE
══════════════════════════════════════════════ */

function normalizeInput(text) {
  let t = text.toLowerCase().trim();

  const fillers = [
    'tolong', 'dong', 'coba', 'aku', 'gue', 'gw', 'saya', 'please',
    'bisa', 'kamu', 'kak', 'mas', 'mbak', 'hei', 'hey', 'hai', 'halo',
    'bantu', 'hitungkan', 'hitungin', 'deh', 'ya', 'yuk', 'nih',
    'sebentar', 'sekarang'
  ];
  fillers.forEach(f => {
    t = t.replace(new RegExp(`\\b${f}\\b`, 'g'), '');
  });

  t = t.replace(/\s+/g, ' ').trim();
  return t;
}

function detectIntent(text) {
  const t = text.toLowerCase();

  if (/\b(siapa|nama|kamu|who are you|what are you|who is)\b/.test(t)) return 'identity';
  if (/^(hai|halo|hello|hi|selamat|pagi|siang|sore|malam)\b/.test(t)) return 'greeting';
  if (/\b(terima kasih|makasih|thanks|thank you)\b/.test(t)) return 'thanks';
  if (/\b(bantuan|help|bisa apa|kemampuan|fitur|cara|bagaimana)\b/.test(t)) return 'help';
  if (/\d/.test(t)) return 'calculation';

  const mathWords = [
    'tambah', 'kurang', 'kali', 'bagi', 'plus', 'minus', 'times', 'divided',
    'hitung', 'berapa', 'hasil', 'total', 'jumlah', 'perkalian', 'pembagian'
  ];
  if (mathWords.some(w => t.includes(w))) return 'calculation';

  if (/\b(lagi|kemudian|terus|then|again|more)\b/.test(t)) return 'context_calc';

  return 'unknown';
}

function mapSynonyms(text) {
  let t = text;

  t = t.replace(/\bdibagi dengan\b/g, '/');
  t = t.replace(/\bdibagi\b/g, '/');
  t = t.replace(/\bdikali dengan\b/g, '*');
  t = t.replace(/\bdikali\b/g, '*');
  t = t.replace(/\bdikurangi\b/g, '-');
  t = t.replace(/\bditambah\b/g, '+');
  t = t.replace(/\bdivided by\b/g, '/');
  t = t.replace(/\btimes\b/g, '*');
  t = t.replace(/\bmultiplied by\b/g, '*');
  t = t.replace(/\bsubtracted by\b/g, '-');

  t = t.replace(/\btambah\b/g, '+');
  t = t.replace(/\bplus\b/g, '+');
  t = t.replace(/\bkurang\b/g, '-');
  t = t.replace(/\bminus\b/g, '-');
  t = t.replace(/\bkali\b/g, '*');
  t = t.replace(/\bbagi\b/g, '/');
  t = t.replace(/\bper\b/g, '/');

  t = t.replace(/\bx\b/g, '*');

  t = t.replace(/(\d+(?:\.\d+)?)\s*ribu\b/g, (_, n) => Number(n) * 1000);
  t = t.replace(/(\d+(?:\.\d+)?)\s*juta\b/g, (_, n) => Number(n) * 1000000);

  const wordNums = {
    'nol': '0', 'satu': '1', 'dua': '2', 'tiga': '3', 'empat': '4',
    'lima': '5', 'enam': '6', 'tujuh': '7', 'delapan': '8', 'sembilan': '9',
    'sepuluh': '10', 'sebelas': '11', 'dua belas': '12', 'dua puluh': '20',
    'tiga puluh': '30', 'seratus': '100', 'seribu': '1000'
  };
  Object.entries(wordNums).forEach(([word, num]) => {
    t = t.replace(new RegExp(`\\b${word}\\b`, 'g'), num);
  });

  return t;
}

/**
 * --- [NEW FUNCTION]: parseFlexibleStory ---
 * Mengabaikan kata-kata asing (seperti 'mobil', 'kuning') dan mengekstrak khusus 
 * angka dan operator secara berurutan. Menyelesaikan kendala "5 mobil kuning + 2 motor merah"
 */
function parseFlexibleStory(mappedText) {
  // Ekstrak token angka dan operator saja
  const tokens = mappedText.match(/(\d+(?:\.\d+)?|[+\-*/])/g);
  
  if (!tokens || tokens.length < 3) return null; // Butuh setidaknya pola num op num

  let expr = '';
  let expectNumber = true;

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    const isNum = !isNaN(token);

    if (expectNumber && isNum) {
      expr += token + ' ';
      expectNumber = false;
    } else if (!expectNumber && !isNum) {
      expr += token + ' ';
      expectNumber = true;
    } else if (expectNumber && token === '-') {
      // Menangani kasus angka negatif di awal
      expr += token; 
    }
  }

  // Membersihkan sisa spasi & operator yang menggantung di akhir
  expr = expr.trim().replace(/[+\-*/]+$/, '').trim();

  // Validasi ekspresi agar siap dieksekusi (min. 1 operator dan 2 angka)
  if (/[+\-*/]/.test(expr) && expr.match(/\d/g)?.length >= 2) {
    const result = safeEval(expr);
    if (result !== null) return { result, expr: expr.replace(/\s+/g, ' ') };
  }

  return null;
}

function parseStoryProblem(text) {
  const nums = text.match(/\d+(?:\.\d+)?/g);
  if (!nums || nums.length < 2) return null;

  const t = text.toLowerCase();
  const numValues = nums.map(Number);

  if (t.includes('sisa') || t.includes('kembalian')) {
    let maxIdx = 0;
    let maxVal = numValues[0];
    for (let i = 1; i < numValues.length; i++) {
      if (numValues[i] > maxVal) { maxVal = numValues[i]; maxIdx = i; }
    }

    let result = maxVal;
    let exprArr = [maxVal];
    for (let i = 0; i < numValues.length; i++) {
      if (i !== maxIdx) {
        result -= numValues[i];
        exprArr.push(numValues[i]);
      }
    }
    return { result, expr: exprArr.join(' − ') }; 
  }

  if (t.includes('masing') || t.includes('dibagikan') || t.includes('tiap')) {
    return {
      result: numValues[0] / numValues[1],
      expr: `${numValues[0]} ÷ ${numValues[1]}`
    };
  }

  if (t.includes('beli') || t.includes('harga') || t.includes('total')) {
    if (numValues.length === 2 && !t.includes('dan')) {
      return {
        result: numValues[0] * numValues[1],
        expr: `${numValues[0]} × ${numValues[1]}`
      };
    }
    let result = 0;
    for (let n of numValues) result += n;
    return { result, expr: numValues.join(' + ') };
  }

  return null;
}

/**
 * --- [MODIFIED]: extractExpression ---
 * Diganti dari regex kompleks menjadi deteksi berbasis token yang lebih presisi
 */
function extractExpression(text) {
  let t = text
    .replace(/\b(berapa|hitung|hasil|what is|calculate|compute|nilai)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  // Ekstrak token yang relevan saja (angka, operator, tanda kurung)
  const tokens = t.match(/(-?\d+(?:\.\d+)?|[+\-*/()])/g);
  if (!tokens) return null;

  const exprStr = tokens.join(' ');
  
  // Pastikan setidaknya ada operator dan angka agar tidak memicu eksekusi kosong
  if (/[+\-*/]/.test(exprStr) && /\d/.test(exprStr)) {
    return exprStr;
  }

  return null;
}

function evaluateExpression(exprStr) {
  if (!exprStr) return null;
  const result = safeEval(exprStr);
  if (result === null) return null;
  return { result, expr: exprStr };
}

function updateContext(result) {
  state.lastResult = result;
  setDisplayValue(formatNumber(result));
  displayExpression.textContent = '(dari chat)';
}

/**
 * --- [MODIFIED]: handleContextCalc ---
 * Dibuat lebih adaptif mengambil mappedText langsung dan menggunakan token angka/operator
 */
function handleContextCalc(mappedText) {
  if (state.lastResult === null) return null;

  // Mendeteksi operator tunggal dan angkanya untuk disambung ke context (e.g. "+ 10")
  const match = mappedText.match(/([+\-*/])\s*(\d+(?:\.\d+)?)/);
  if (match) {
    const op   = match[1];
    const num  = parseFloat(match[2]);
    const expr = `${state.lastResult} ${op} ${num}`;
    const result = safeEval(expr);
    return result !== null ? { result, expr } : null;
  }

  return null;
}

/* ══════════════════════════════════════════════
   CHATBOT RESPONSE GENERATOR
══════════════════════════════════════════════ */

function handleChat(userText) {
  const trimmed = userText.trim();
  if (!trimmed) return;

  appendMessage('user', trimmed);
  const typingEl = showTyping();

  setTimeout(() => {
    removeTyping(typingEl);
    const response = generateResponse(trimmed);
    appendMessage('ai', response.text, response.isError, response.resultValue);
  }, 400 + Math.random() * 300);
}

/**
 * --- [MODIFIED]: generateResponse ---
 * Mengurutkan PIPELINE sesuai prioritas terbaru agar lebih mulus
 */
function generateResponse(rawInput) {
  const normalized = normalizeInput(rawInput);
  if (!normalized) {
    return { text: 'Hmm, pesan Anda kosong. Silakan ketik sesuatu! 😊', isError: true };
  }

  const intent = detectIntent(rawInput);

  if (intent === 'greeting') {
    return { text: getGreetingResponse() };
  }

  if (intent === 'identity') {
    return { text: 'Saya adalah <strong>CalcAI</strong>, asisten kalkulator cerdas Anda. Saya bisa menghitung ekspresi matematika dan memahami bahasa natural Indonesia maupun Inggris. Ketik seperti: "berapa 15 dikali 8?" dan saya akan menjawab!' };
  }

  if (intent === 'thanks') {
    return { text: 'Sama-sama! Senang bisa membantu. Ada hitungan lain? 🧮' };
  }

  if (intent === 'help') {
    return {
      text: `Saya bisa:\n• Hitung: <em>"berapa 25 kali 4?"</em>\n• Berantai: <em>"tambah 10 lagi"</em>\n• Soal Cerita: <em>"3 apel ditambah 4 jeruk"</em>\n• Ekspresi: <em>"5 + 3 * 2"</em>\n\nCoba sekarang! ✨`
    };
  }

  // Terjemahkan semua sinonim dan 'ribu'/'juta'
  const mapped = mapSynonyms(normalized);

  // --- PRIORITAS 1: Flexible Story NLP ---
  const flexibleResult = parseFlexibleStory(mapped);
  if (flexibleResult) {
    updateContext(flexibleResult.result);
    const prettyExpr = flexibleResult.expr.replace(/\*/g, '×').replace(/\//g, '÷').replace(/-/g, '−');
    return {
      text: `${prettyExpr} = `,
      resultValue: formatNumber(flexibleResult.result)
    };
  }

  // --- PRIORITAS 2: Context Calculation (tambah 10 lagi) ---
  const contextResult = handleContextCalc(mapped);
  if (contextResult) {
    updateContext(contextResult.result);
    const prettyExpr = contextResult.expr.replace(/\*/g, '×').replace(/\//g, '÷').replace(/-/g, '−');
    return {
      text: `${prettyExpr} = `,
      resultValue: formatNumber(contextResult.result)
    };
  }

  // --- PRIORITAS 3: Normal / Legacy Story NLP ("sisa", "kembalian") ---
  const storyResult = parseStoryProblem(mapped);
  if (storyResult) {
    updateContext(storyResult.result);
    return {
      text: `${storyResult.expr} = `,
      resultValue: formatNumber(storyResult.result)
    };
  }

  // --- PRIORITAS 4: Ekstraksi Math String Biasa (Fallback) ---
  const exprStr = extractExpression(mapped);
  const evalResult = evaluateExpression(exprStr);

  if (!evalResult) {
    // Upaya eksekusi pamungkas untuk memastikan
    const pureExpr = mapped.replace(/\s/g,'');
    const pureResult = safeEval(pureExpr);
    if (pureResult !== null) {
      updateContext(pureResult);
      const prettyExpr = pureExpr.replace(/\*/g, '×').replace(/\//g, '÷').replace(/-/g, '−');
      return {
        text: `${prettyExpr} = `,
        resultValue: formatNumber(pureResult)
      };
    }

    return {
      text: 'Maaf, saya tidak memahami maksud Anda. 🤔\nCoba format seperti: <em>"5 mobil ditambah 2 motor"</em> atau ketik <em>"100 - 37"</em>',
      isError: true
    };
  }

  if (!isFinite(evalResult.result)) {
    return { text: 'Pembagian dengan nol tidak terdefinisi! ∞', isError: true };
  }

  updateContext(evalResult.result);
  
  const prettyFinalExpr = evalResult.expr.trim().replace(/\*/g, '×').replace(/\//g, '÷').replace(/-/g, '−');

  return {
    text: `${prettyFinalExpr} = `,
    resultValue: formatNumber(evalResult.result)
  };
}

function getGreetingResponse() {
  const responses = [
    'Halo! Saya CalcAI, siap menghitung apapun untuk Anda. 👋',
    'Hai! Ada yang bisa saya bantu hitung hari ini? 🧮',
    'Selamat datang di CalcAI! Ketik pertanyaan atau ekspresi matematika Anda.',
    'Halo! Butuh bantuan menghitung sesuatu? Saya siap!'
  ];
  return responses[Math.floor(Math.random() * responses.length)];
}


/* ══════════════════════════════════════════════
   CHAT UI HELPERS
══════════════════════════════════════════════ */

function appendMessage(role, text, isError = false, resultValue = null) {
  const wrap = document.createElement('div');
  wrap.className = `msg ${role}${isError ? ' error' : ''}`;

  const bubble = document.createElement('div');
  bubble.className = 'msg-bubble';

  if (role === 'ai') {
    const htmlText = text.replace(/\n/g, '<br>');
    bubble.innerHTML = htmlText;

    if (resultValue !== null) {
      const resultSpan = document.createElement('span');
      resultSpan.className = 'calc-result';
      resultSpan.textContent = resultValue;
      bubble.appendChild(resultSpan);
    }
  } else {
    bubble.textContent = text;
  }

  const timeEl = document.createElement('div');
  timeEl.className = 'msg-time';
  timeEl.textContent = getTimeString();

  wrap.appendChild(bubble);
  wrap.appendChild(timeEl);
  chatMessages.appendChild(wrap);
  scrollToBottom();
}

function showTyping() {
  const wrap = document.createElement('div');
  wrap.className = 'msg ai';
  wrap.id = 'typing-indicator';

  const typing = document.createElement('div');
  typing.className = 'typing-bubble';
  typing.innerHTML = '<span></span><span></span><span></span>';

  wrap.appendChild(typing);
  chatMessages.appendChild(wrap);
  scrollToBottom();
  return wrap;
}

function removeTyping(el) {
  if (el && el.parentNode) el.parentNode.removeChild(el);
}

function scrollToBottom() {
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function getTimeString() {
  const now = new Date();
  return now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}


/* ══════════════════════════════════════════════
   EVENT LISTENERS
══════════════════════════════════════════════ */

document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const action = btn.dataset.action;
    const val    = btn.dataset.val;

    btn.classList.add('pressed');
    setTimeout(() => btn.classList.remove('pressed'), 150);

    handleButtonClick(action, val);
  });
});

document.querySelectorAll('.tab').forEach(tab => {
  tab.addEventListener('click', () => {
    if (tab.classList.contains('disabled')) return;
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
  });
});

sendBtn.addEventListener('click', () => {
  const text = chatInput.value.trim();
  if (!text) return;
  chatInput.value = '';
  handleChat(text);
});

chatInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    const text = chatInput.value.trim();
    if (!text) return;
    chatInput.value = '';
    handleChat(text);
  }
});

clearChatBtn.addEventListener('click', () => {
  chatMessages.innerHTML = '';
  state.lastResult = null;
  sendWelcome();
});

document.addEventListener('keydown', e => {
  if (document.activeElement === chatInput) return; 

  const key = e.key;
  if (key >= '0' && key <= '9') handleNum(key);
  else if (key === '+') handleOp('+');
  else if (key === '-') handleOp('−');
  else if (key === '*') handleOp('×');
  else if (key === '/') { e.preventDefault(); handleOp('÷'); }
  else if (key === '.') handleNum('.');
  else if (key === 'Enter' || key === '=') handleEquals();
  else if (key === 'Backspace') handleBackspace();
  else if (key === 'Escape') handleClear();
  else if (key === '%') handlePercent();
});


/* ══════════════════════════════════════════════
   INITIALISATION
══════════════════════════════════════════════ */

function sendWelcome() {
  setTimeout(() => {
    const typingEl = showTyping();
    setTimeout(() => {
      removeTyping(typingEl);
      appendMessage(
        'ai',
        'Halo! Saya <strong>CalcAI</strong> 👋\nAsisten kalkulator cerdas Anda. Anda bisa:\n• Gunakan tombol kalkulator di sebelah kiri\n• Atau tanya langsung: <em>"5 mobil kuning ditambah 2 motor merah"</em>\n\nApa yang ingin Anda hitung?'
      );
    }, 800);
  }, 400);
}

chatInput.focus();
sendWelcome();