import { evaluate, formatResult, isOperator } from './calculator.js';

const currentEl = document.getElementById('current');
const previousEl = document.getElementById('previous');
const historyEl = document.getElementById('history');

let expression = '';
let justEvaluated = false;
let history = [];

function updateDisplay() {
  currentEl.textContent = expression === '' ? '0' : expression;
  previousEl.textContent = '';
}

function addHistory(entry) {
  history.push(entry);
  if (history.length > 20) history.shift();
  renderHistory();
}

function renderHistory() {
  historyEl.innerHTML = history
    .slice()
    .reverse()
    .map(h => `<div class="history-entry"><span>${h.expr}</span><span>= ${h.result}</span></div>`)
    .join('');
}

function inputDigit(digit) {
  if (justEvaluated) {
    expression = '';
    justEvaluated = false;
  }
  expression += digit;
  updateDisplay();
}

function inputOperator(op) {
  justEvaluated = false;
  // Prevent leading operator except minus (handled as unary by evaluator)
  if (expression === '' && op !== '-') return;
  // Replace last operator if another operator is entered consecutively.
  if (isOperator(expression.slice(-1)) && op !== '-') {
    expression = expression.slice(0, -1) + op;
  } else {
    expression += op;
  }
  updateDisplay();
}

function inputDecimal() {
  if (justEvaluated) {
    expression = '';
    justEvaluated = false;
  }
  const tokens = expression.split(/[+\-*/%(]/);
  const currentNumber = tokens[tokens.length - 1];
  if (!currentNumber.includes('.')) {
    expression += '.';
    updateDisplay();
  }
}

function inputPercent() {
  if (expression === '') return;
  justEvaluated = false;
  expression += '%';
  updateDisplay();
}

function backspace() {
  expression = expression.slice(0, -1);
  updateDisplay();
}

function clearAll() {
  expression = '';
  justEvaluated = false;
  updateDisplay();
}

function equals() {
  if (expression === '') return;
  try {
    const raw = evaluate(expression);
    const result = formatResult(raw);
    previousEl.textContent = expression + ' =';
    addHistory({ expr: expression, result });
    expression = result;
    justEvaluated = true;
  } catch (err) {
    previousEl.textContent = 'Error';
    expression = err.message === 'Cannot divide by zero' ? 'Cannot divide by zero' : 'Error';
    justEvaluated = true;
  }
  updateDisplay();
}

// Button handling
document.querySelector('.keypad').addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;

  const num = btn.dataset.num;
  const op = btn.dataset.op;
  const action = btn.dataset.action;

  if (num !== undefined) {
    if (num === '.') inputDecimal();
    else inputDigit(num);
  } else if (op !== undefined) {
    inputOperator(op);
  } else if (action === 'clear') {
    clearAll();
  } else if (action === 'backspace') {
    backspace();
  } else if (action === 'percent') {
    inputPercent();
  } else if (action === 'equals') {
    equals();
  }
});

// Keyboard support
document.addEventListener('keydown', (e) => {
  if (e.key >= '0' && e.key <= '9') inputDigit(e.key);
  else if (['+', '-', '*', '/', '%'].includes(e.key)) inputOperator(e.key);
  else if (e.key === '.') inputDecimal();
  else if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); equals(); }
  else if (e.key === 'Backspace') backspace();
  else if (e.key === 'Escape') clearAll();
  else if (e.key === '(') inputDigit('(');
  else if (e.key === ')') inputDigit(')');
});

updateDisplay();
