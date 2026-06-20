const expressionEl = document.getElementById('expression');
const resultEl = document.getElementById('result');
const buttons = Array.from(document.querySelectorAll('.btn'));

let expression = '';
let lastAnswer = '0';

function updateDisplay(preview = true) {
  expressionEl.textContent = expression || '0';

  if (!expression) {
    resultEl.textContent = '0';
    return;
  }

  const value = evaluateExpression(expression);
  resultEl.textContent = value === null ? (preview ? '...' : 'Error') : formatResult(value);
}

function formatResult(value) {
  if (!Number.isFinite(value)) {
    return 'Error';
  }

  const rounded = Math.round((value + Number.EPSILON) * 1000000000) / 1000000000;
  return String(rounded);
}

function evaluateExpression(input) {
  try {
    if (!/^[0-9+\-*/().\s]+$/.test(input)) {
      return null;
    }

    const normalized = input.replace(/\s+/g, '');
    if (!normalized) {
      return 0;
    }

    const result = Function(`"use strict"; return (${normalized});`)();
    return Number.isFinite(result) ? result : null;
  } catch {
    return null;
  }
}

function appendValue(value) {
  if (expression === 'Error') {
    expression = '';
  }

  const lastChar = expression.slice(-1);

  if (value === '.' && /(^|[+\-*/(])\d*\.$/.test(expression + value)) {
    return;
  }

  if (/[+\-*/]/.test(value) && /[+\-*/]$/.test(lastChar)) {
    expression = expression.slice(0, -1) + value;
  } else {
    expression += value;
  }

  updateDisplay();
}

function clearAll() {
  expression = '';
  lastAnswer = '0';
  updateDisplay();
}

function backspace() {
  expression = expression.slice(0, -1);
  updateDisplay();
}

function equals() {
  const value = evaluateExpression(expression);
  if (value === null) {
    resultEl.textContent = 'Error';
    return;
  }

  const formatted = formatResult(value);
  expression = formatted;
  lastAnswer = formatted;
  expressionEl.textContent = formatted;
  resultEl.textContent = formatted;
}

buttons.forEach((button) => {
  button.addEventListener('click', () => {
    const { action, value } = button.dataset;

    if (action === 'clear') {
      clearAll();
      return;
    }

    if (action === 'backspace') {
      backspace();
      return;
    }

    if (action === 'equals') {
      equals();
      return;
    }

    if (value) {
      appendValue(value);
    }
  });
});

document.addEventListener('keydown', (event) => {
  const { key } = event;

  if (/^[0-9]$/.test(key) || ['+', '-', '*', '/', '(', ')', '.'].includes(key)) {
    event.preventDefault();
    appendValue(key);
    return;
  }

  if (key === 'Enter' || key === '=') {
    event.preventDefault();
    equals();
    return;
  }

  if (key === 'Backspace') {
    event.preventDefault();
    backspace();
    return;
  }

  if (key === 'Escape') {
    event.preventDefault();
    clearAll();
  }
});

updateDisplay();
