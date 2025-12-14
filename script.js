// Basic calculator logic
const display = document.getElementById('display');
const keys = document.querySelector('.keys');

let expression = ''; // internal expression string

function updateDisplay() {
  display.textContent = expression === '' ? '0' : expression;
}

// sanitize expression characters allowed: digits, operators, parentheses, dot and spaces
function isSafeExpression(expr) {
  return /^[0-9+\-*/(). %]*$/.test(expr);
}

function calculate() {
  if (expression.trim() === '') return;
  // Replace × and ÷ if present (we use * and / internally)
  const expr = expression.replace(/×/g, '*').replace(/÷/g, '/').replace(/%/g, '/100');
  if (!isSafeExpression(expr)) {
    display.textContent = 'Error';
    expression = '';
    return;
  }
  try {
    // Evaluate safely by using Function rather than raw eval; still validate characters above.
    // For a production calculator, use a proper parser.
    const result = Function('"use strict";return (' + expr + ')')();
    expression = String(result);
    updateDisplay();
  } catch (err) {
    display.textContent = 'Error';
    expression = '';
  }
}

keys.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;

  const val = btn.getAttribute('data-value');
  const action = btn.getAttribute('data-action');

  if (action === 'clear') {
    expression = '';
    updateDisplay();
    return;
  }
  if (action === 'delete') {
    expression = expression.slice(0, -1);
    updateDisplay();
    return;
  }
  if (action === 'calculate') {
    calculate();
    return;
  }
  if (action === 'percent') {
    // simple percent handling: append % (script converts % -> /100 on calculate)
    if (expression === '') return;
    expression += '%';
    updateDisplay();
    return;
  }

  // Normal value button
  if (val) {
    // Prevent multiple operators in a row (except minus for negative)
    const last = expression.slice(-1);
    const operators = ['+', '-', '*', '/', '.'];
    if (operators.includes(val)) {
      if (expression === '' && val !== '-') return; // don't start with + * /
      if (operators.includes(last) && !(val === '-' && last !== '-')) {
        // replace last operator with new one (excluding negative sign behavior)
        expression = expression.slice(0, -1) + val;
        updateDisplay();
        return;
      }
    }

    // Prevent multiple decimals in the same number
    if (val === '.') {
      // find last operator to determine current number
      const lastOpIndex = Math.max(
        expression.lastIndexOf('+'),
        expression.lastIndexOf('-'),
        expression.lastIndexOf('*'),
        expression.lastIndexOf('/')
      );
      const currentNumber = expression.slice(lastOpIndex + 1);
      if (currentNumber.includes('.')) return;
    }

    expression += val;
    updateDisplay();
  }
});

// Keyboard support
window.addEventListener('keydown', (e) => {
  if ((e.key >= '0' && e.key <= '9') || ['+', '-', '*', '/', '.', '(', ')', '%'].includes(e.key)) {
    // Simulate button press
    const fakeVal = e.key;
    // reuse validation similar to button click
    const last = expression.slice(-1);
    const operators = ['+', '-', '*', '/', '.'];
    if (operators.includes(fakeVal)) {
      if (expression === '' && fakeVal !== '-') return;
      if (operators.includes(last) && !(fakeVal === '-' && last !== '-')) {
        expression = expression.slice(0, -1) + fakeVal;
        updateDisplay();
        return;
      }
    }
    if (fakeVal === '.') {
      const lastOpIndex = Math.max(
        expression.lastIndexOf('+'),
        expression.lastIndexOf('-'),
        expression.lastIndexOf('*'),
        expression.lastIndexOf('/')
      );
      const currentNumber = expression.slice(lastOpIndex + 1);
      if (currentNumber.includes('.')) return;
    }
    expression += fakeVal;
    updateDisplay();
    return;
  }

  if (e.key === 'Enter' || e.key === '=') {
    e.preventDefault();
    calculate();
    return;
  }

  if (e.key === 'Backspace') {
    expression = expression.slice(0, -1);
    updateDisplay();
    return;
  }

  if (e.key.toLowerCase() === 'c') {
    expression = '';
    updateDisplay();
    return;
  }
});

// initial
updateDisplay();
