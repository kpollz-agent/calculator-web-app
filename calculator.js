// Safe expression evaluator and helper utilities for the calculator.

const MAX_DIGITS = 16;

// Tokenize a raw expression string into numbers and operators.
export function tokenize(expression) {
  const tokens = [];
  let num = '';
  for (let i = 0; i < expression.length; i++) {
    const ch = expression[i];
    if (ch === ' ') continue;
    if (/[0-9.]/.test(ch)) {
      num += ch;
    } else if (/[+\-*/%()]/.test(ch)) {
      if (num !== '') { tokens.push(num); num = ''; }
      tokens.push(ch);
    } else {
      throw new Error('Invalid character');
    }
  }
  if (num !== '') tokens.push(num);
  return tokens;
}

// Convert infix tokens to Reverse Polish Notation using the shunting-yard algorithm.
export function toRPN(tokens) {
  const output = [];
  const ops = [];
  const precedence = { '+': 1, '-': 1, '*': 2, '/': 2, '%': 3 };

  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (!isNaN(Number(token)) || token === '.') {
      output.push(token);
      continue;
    }
    if (token === '(') {
      ops.push(token);
    } else if (token === ')') {
      while (ops.length && ops[ops.length - 1] !== '(') {
        output.push(ops.pop());
      }
      if (!ops.length) throw new Error('Mismatched parentheses');
      ops.pop(); // remove '('
    } else if (precedence[token]) {
      // Handle unary minus: if '-' is at start or after '(' or another operator.
      if (token === '-' && (i === 0 || /[+\-*/%(]/.test(tokens[i - 1]))) {
        output.push('0'); // turn unary minus into binary 0 - x
      }
      while (
        ops.length &&
        ops[ops.length - 1] !== '(' &&
        precedence[ops[ops.length - 1]] >= precedence[token]
      ) {
        output.push(ops.pop());
      }
      ops.push(token);
    } else {
      throw new Error('Invalid token');
    }
  }

  while (ops.length) {
    const op = ops.pop();
    if (op === '(' || op === ')') throw new Error('Mismatched parentheses');
    output.push(op);
  }
  return output;
}

// Evaluate an RPN expression array.
export function evaluateRPN(rpn) {
  const stack = [];
  for (const token of rpn) {
    if (!isNaN(Number(token)) || token === '.') {
      stack.push(Number(token));
    } else if (token === '%') {
      if (stack.length < 1) throw new Error('Invalid syntax');
      const a = stack.pop();
      stack.push(a / 100);
    } else {
      if (stack.length < 2) throw new Error('Invalid syntax');
      const b = stack.pop();
      const a = stack.pop();
      let result;
      switch (token) {
        case '+': result = a + b; break;
        case '-': result = a - b; break;
        case '*': result = a * b; break;
        case '/':
          if (b === 0) throw new Error('Cannot divide by zero');
          result = a / b;
          break;
        default: throw new Error('Unknown operator');
      }
      stack.push(result);
    }
  }
  if (stack.length !== 1) throw new Error('Invalid syntax');
  return stack[0];
}

export function evaluate(expression) {
  if (!expression || expression.trim() === '') throw new Error('Empty expression');
  const tokens = tokenize(expression);
  const rpn = toRPN(tokens);
  const result = evaluateRPN(rpn);
  if (!isFinite(result)) throw new Error('Result overflow');
  return result;
}

export function formatResult(value) {
  let s = String(value);
  if (s.length <= MAX_DIGITS) return s;
  let precision = MAX_DIGITS;
  while (precision > 1) {
    s = value.toPrecision(precision);
    if (s.length <= MAX_DIGITS) return s;
    precision--;
  }
  return s;
}

export function isOperator(char) {
  return /[+\-*/%]/.test(char);
}

export default { evaluate, formatResult, tokenize, toRPN, evaluateRPN, isOperator };
