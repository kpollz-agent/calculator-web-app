import { evaluate, formatResult, tokenize, toRPN, evaluateRPN, isOperator } from './calculator.js';

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    passed++;
    console.log(`  PASS: ${name}`);
  } catch (err) {
    failed++;
    console.error(`  FAIL: ${name}`);
    console.error(`    ${err.message}`);
  }
}

function assertEqual(actual, expected, msg = '') {
  if (actual !== expected) {
    throw new Error(`${msg} expected ${expected}, got ${actual}`);
  }
}

function assertThrows(fn, expectedMsg, msg = '') {
  try {
    fn();
    throw new Error(`${msg} expected to throw "${expectedMsg}"`);
  } catch (err) {
    if (!err.message.includes(expectedMsg)) {
      throw new Error(`${msg} expected error containing "${expectedMsg}", got "${err.message}"`);
    }
  }
}

console.log('Running calculator tests...');

// Basic arithmetic
test('addition', () => assertEqual(evaluate('1 + 2'), 3));
test('subtraction', () => assertEqual(evaluate('10 - 4'), 6));
test('multiplication', () => assertEqual(evaluate('6 * 7'), 42));
test('division', () => assertEqual(evaluate('8 / 2'), 4));

// Chained operations with operator precedence
test('chained operations', () => assertEqual(evaluate('2 + 3 * 4'), 14));
test('left-to-right for same precedence', () => assertEqual(evaluate('10 - 3 - 2'), 5));
test('mixed precedence', () => assertEqual(evaluate('100 / 10 * 2'), 20));
test('parentheses override precedence', () => assertEqual(evaluate('(2 + 3) * 4'), 20));
test('nested parentheses', () => assertEqual(evaluate('((2 + 3) * 2) + 1'), 11));

// Decimal numbers
test('decimal addition', () => assertEqual(evaluate('0.1 + 0.2'), 0.30000000000000004)); // JS floating-point behavior
test('decimal multiplication', () => assertEqual(evaluate('1.5 * 4'), 6));
test('multiple decimals in expression', () => assertEqual(evaluate('1.1 + 2.2'), 3.3000000000000003));

// Division by zero
test('division by zero throws', () => assertThrows(() => evaluate('1 / 0'), 'Cannot divide by zero'));
test('division by zero after chain throws', () => assertThrows(() => evaluate('5 + 5 / 0'), 'Cannot divide by zero'));

// Percentage
test('percentage as unary postfix', () => assertEqual(evaluate('50 + 10%'), 50.1)); // 10% = 0.1, so 50 + 0.1 = 50.1
test('percentage alone', () => assertEqual(evaluate('20%'), 0.2));

// Very large numbers
test('very large number', () => {
  const result = evaluate('999999999999999 * 999999999999999');
  assertEqual(result, 9.99999999999998e+29);
});

// Unary minus
test('unary minus at start', () => assertEqual(evaluate('-5 + 3'), -2));
test('unary minus after parenthesis', () => assertEqual(evaluate('(-5) * 2'), -10));

// Error handling
test('invalid syntax throws', () => assertThrows(() => evaluate('1 + +'), 'Invalid'));
test('mismatched parentheses throws', () => assertThrows(() => evaluate('(1 + 2'), 'Mismatched'));
test('empty expression throws', () => assertThrows(() => evaluate(''), 'Empty'));
test('invalid character throws', () => assertThrows(() => evaluate('1 + a'), 'Invalid character'));

// Formatting
test('format short result', () => assertEqual(formatResult(42), '42'));
test('format long result', () => assertEqual(formatResult(1 / 3).length <= 16, true));

// Helpers
test('tokenize simple expression', () => {
  const tokens = tokenize('12 + 3 * 4');
  assertEqual(JSON.stringify(tokens), JSON.stringify(['12', '+', '3', '*', '4']));
});

test('toRPN respects precedence', () => {
  const rpn = toRPN(tokenize('2 + 3 * 4'));
  assertEqual(JSON.stringify(rpn), JSON.stringify(['2', '3', '4', '*', '+']));
});

test('evaluateRPN basic', () => assertEqual(evaluateRPN(toRPN(tokenize('3 + 4 * 2'))), 11));

test('isOperator', () => {
  assertEqual(isOperator('+'), true);
  assertEqual(isOperator('5'), false);
});

console.log(`\nResults: ${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
