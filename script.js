(() => {
  const exprEl = document.getElementById('calcExpr');
  const valueEl = document.getElementById('calcValue');

  let current = '0';
  let prev = null; // previous number as string
  let op = null;   // '+', '-', '*', '/'
  let justEvaluated = false;

  function setValue(v){
    current = v;
    valueEl.textContent = current;
  }

  function appendDigit(d){
    if (justEvaluated) {
      current = '0';
      prev = null;
      op = null;
      justEvaluated = false;
      exprEl.textContent = '';
    }

    if (current === '0') setValue(d);
    else setValue(current + d);
  }

  function appendDot(){
    if (justEvaluated) {
      current = '0';
      prev = null;
      op = null;
      justEvaluated = false;
      exprEl.textContent = '';
    }
    if (!current.includes('.')) setValue(current + '.');
  }

  function formatExpr(){
    const a = prev ?? '';
    const b = current ?? '';
    if (prev === null || op === null) return;
    exprEl.textContent = `${a} ${op} ${b}`;
  }

  function clearAll(){
    current = '0';
    prev = null;
    op = null;
    justEvaluated = false;
    exprEl.textContent = '';
    valueEl.textContent = '0';
  }

  function backspace(){
    if (justEvaluated) return;
    if (current.length <= 1) return setValue('0');
    setValue(current.slice(0, -1));
  }

  function applyOp(aStr, bStr, operator){
    const a = Number(aStr);
    const b = Number(bStr);
    if (!Number.isFinite(a) || !Number.isFinite(b)) return 'Error';

    let res;
    switch(operator){
      case '+': res = a + b; break;
      case '-': res = a - b; break;
      case '*': res = a * b; break;
      case '/': res = b === 0 ? NaN : a / b; break;
      default: return 'Error';
    }

    if (!Number.isFinite(res)) return 'Error';

    const rounded = Math.round(res * 1e12) / 1e12;
    return String(rounded);
  }

  function applyUnary(action, xStr){
    const x = Number(xStr);
    if (!Number.isFinite(x)) return 'Error';

    let res;
    switch(action){
      case 'percent': res = x / 100; break; // simple percent
      case 'sqrt':
        if (x < 0) return 'Error';
        res = Math.sqrt(x);
        break;
      case 'pow':
        // xʸ handled as binary in chooseOperator chain; here we treat unary as x^2 if pressed alone
        res = x * x;
        break;
      default:
        return 'Error';
    }

    if (!Number.isFinite(res)) return 'Error';
    const rounded = Math.round(res * 1e12) / 1e12;
    return String(rounded);
  }


  function chooseOperator(nextOp){
    if (nextOp === null) return;

    if (op !== null && prev !== null && !justEvaluated) {
      // chain operations: evaluate previous op
      const res = applyOp(prev, current, op);
      if (res === 'Error') return setValue('Error');
      prev = res;
      setValue('0');
    } else {
      prev = current;
      setValue('0');
    }

    op = nextOp;
    justEvaluated = false;
    formatExpr();
  }

  function equals(){
    if (op === null || prev === null) return;
    const res = applyOp(prev, current, op);
    setValue(res);

    exprEl.textContent = '';
    prev = null;
    op = null;
    justEvaluated = true;
  }

  function runUnary(action) {
    if (action === null) return;
    const res = applyUnary(action, current);
    if (res === 'Error') return setValue('Error');
    current = res;
    valueEl.textContent = current;
    exprEl.textContent = action === 'sqrt' ? `√${current}` : '';
    prev = null;
    op = null;
    justEvaluated = true;
  }

  document.querySelectorAll('.key').forEach((btn) => {
    btn.addEventListener('click', () => {
      const digit = btn.getAttribute('data-digit');
      const opAttr = btn.getAttribute('data-op');
      const action = btn.getAttribute('data-action');

      if (digit !== null) return appendDigit(digit);
      if (opAttr !== null) return chooseOperator(opAttr);

      if (action === 'clear') return clearAll();
      if (action === 'backspace') return backspace();
      if (action === 'dot') return appendDot();
      if (action === 'equals') return equals();
      if (['percent','sqrt','pow'].includes(action)) return runUnary(action);
      // pow button is treated as xʸ (we use current^2 for now)
    });
  });



  // Keyboard support
  document.addEventListener('keydown', (e) => {
    if (e.key >= '0' && e.key <= '9') return appendDigit(e.key);
    if (e.key === '.') return appendDot();
    if (e.key === 'Backspace') return backspace();
    if (e.key === 'Escape') return clearAll();
    if (e.key === 'Enter' || e.key === '=') return equals();

    if (['+','-','*','/'].includes(e.key)) {
      return chooseOperator(e.key);
    }
  });
})();

