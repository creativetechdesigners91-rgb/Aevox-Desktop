import { useState } from 'react';

export const CalculatorApp = () => {
  const [display, setDisplay] = useState('0');
  const [prevVal, setPrevVal] = useState<number | null>(null);
  const [op, setOp] = useState<string | null>(null);
  const [waitingForNewVal, setWaitingForNewVal] = useState(false);

  const inputDigit = (digit: string) => {
    if (waitingForNewVal) {
      setDisplay(digit);
      setWaitingForNewVal(false);
    } else {
      setDisplay(display === '0' ? digit : display + digit);
    }
  };

  const inputDot = () => {
    if (waitingForNewVal) {
      setDisplay('0.');
      setWaitingForNewVal(false);
    } else if (display.indexOf('.') === -1) {
      setDisplay(display + '.');
    }
  };

  const clear = () => {
    setDisplay('0');
    setPrevVal(null);
    setOp(null);
    setWaitingForNewVal(false);
  };

  const toggleSign = () => {
    setDisplay(String(parseFloat(display) * -1));
  };

  const inputPercent = () => {
    setDisplay(String(parseFloat(display) / 100));
  };

  const performOperation = (nextOp: string) => {
    const inputValue = parseFloat(display);

    if (prevVal == null) {
      setPrevVal(inputValue);
    } else if (op) {
      const currentVal = prevVal || 0;
      let newValue = currentVal;
      if (op === '+') newValue = currentVal + inputValue;
      else if (op === '-') newValue = currentVal - inputValue;
      else if (op === '*') newValue = currentVal * inputValue;
      else if (op === '/') newValue = currentVal / inputValue;

      setPrevVal(newValue);
      setDisplay(String(newValue));
    }

    setWaitingForNewVal(true);
    setOp(nextOp);
  };

  const calculate = () => {
    if (!op || prevVal == null) return;
    performOperation(op);
    setOp(null);
    setPrevVal(null);
  };

  return (
    <div className="h-full flex flex-col bg-[#1C1C1E] text-white p-4">
      <div className="flex-1 flex items-end justify-end pb-4 text-5xl font-light tracking-tight truncate px-2">
        {display}
      </div>
      <div className="grid grid-cols-4 gap-3">
        {['AC', '+/-', '%', '/'].map((btn) => (
          <button
            key={btn}
            onClick={() => {
              if (btn === 'AC') clear();
              else if (btn === '+/-') toggleSign();
              else if (btn === '%') inputPercent();
              else performOperation('/');
            }}
            className={`h-14 rounded-full text-xl flex items-center justify-center font-medium ${
              btn === '/' ? 'bg-[#FF9F0A] text-white' : 'bg-[#A5A5A5] text-black'
            }`}
          >
            {btn === 'AC' ? (display === '0' ? 'AC' : 'C') : btn === '/' ? '÷' : btn}
          </button>
        ))}
        {[7, 8, 9, '*'].map((btn) => (
          <button
            key={btn}
            onClick={() => typeof btn === 'number' ? inputDigit(String(btn)) : performOperation('*')}
            className={`h-14 rounded-full text-xl flex items-center justify-center font-medium ${
              btn === '*' ? 'bg-[#FF9F0A]' : 'bg-[#333333]'
            }`}
          >
            {btn === '*' ? '×' : btn}
          </button>
        ))}
        {[4, 5, 6, '-'].map((btn) => (
          <button
            key={btn}
            onClick={() => typeof btn === 'number' ? inputDigit(String(btn)) : performOperation('-')}
            className={`h-14 rounded-full text-xl flex items-center justify-center font-medium ${
              btn === '-' ? 'bg-[#FF9F0A]' : 'bg-[#333333]'
            }`}
          >
            {btn}
          </button>
        ))}
        {[1, 2, 3, '+'].map((btn) => (
          <button
            key={btn}
            onClick={() => typeof btn === 'number' ? inputDigit(String(btn)) : performOperation('+')}
            className={`h-14 rounded-full text-xl flex items-center justify-center font-medium ${
              btn === '+' ? 'bg-[#FF9F0A]' : 'bg-[#333333]'
            }`}
          >
            {btn}
          </button>
        ))}
        <button onClick={() => inputDigit('0')} className="col-span-2 h-14 rounded-full bg-[#333333] text-xl flex items-center justify-start pl-6 font-medium">0</button>
        <button onClick={inputDot} className="h-14 rounded-full bg-[#333333] text-xl flex items-center justify-center font-medium">.</button>
        <button onClick={calculate} className="h-14 rounded-full bg-[#FF9F0A] text-xl flex items-center justify-center font-medium">=</button>
      </div>
    </div>
  );
};
