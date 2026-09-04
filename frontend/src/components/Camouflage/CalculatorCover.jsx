import React, { useState } from 'react';
import { Delete, History } from 'lucide-react';

export default function CalculatorCover({ onUnlockRealApp, onUnlockDuress, onExitToLanding }) {
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('');
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  const handleDigit = (digit) => {
    if (display === '0' || display === 'Error') {
      setDisplay(digit);
    } else {
      setDisplay(display + digit);
    }
  };

  const handleOperator = (op) => {
    setExpression(display + ' ' + op + ' ');
    setDisplay('0');
  };

  const handleClear = () => {
    setDisplay('0');
    setExpression('');
  };

  const handleBackspace = () => {
    if (display.length > 1 && display !== 'Error') {
      setDisplay(display.slice(0, -1));
    } else {
      setDisplay('0');
    }
  };

  const handleToggleSign = () => {
    if (display !== '0' && display !== 'Error') {
      if (display.startsWith('-')) {
        setDisplay(display.slice(1));
      } else {
        setDisplay('-' + display);
      }
    }
  };

  const handlePercentage = () => {
    if (display !== 'Error') {
      const num = parseFloat(display);
      setDisplay(String(num / 100));
    }
  };

  const handleEquals = () => {
    const rawInput = display.trim();

    // 1. Secret PIN to Unlock Real Crisis Dashboard (2004)
    if (rawInput === '2004') {
      onUnlockRealApp();
      return;
    }

    // 2. Secret PIN to Return to Public Landing Page (1111)
    if (rawInput === '1111') {
      onExitToLanding();
      return;
    }

    // 3. Secret Duress PIN for Coerced Unlock (963)
    if (rawInput === '963') {
      onUnlockDuress();
      return;
    }

    // 4. Standard Math Calculation
    try {
      if (!expression && !rawInput) return;
      const fullExpr = (expression + display).trim();
      const sanitized = fullExpr.replace(/×/g, '*').replace(/÷/g, '/');

      if (/^[0-9+\-*/.\s()]+$/.test(sanitized)) {
        // eslint-disable-next-line no-eval
        const result = Function('"use strict";return (' + sanitized + ')')();
        const formatted = String(Number(result.toFixed(8)));
        setHistory([`${fullExpr} = ${formatted}`, ...history.slice(0, 9)]);
        setDisplay(formatted);
        setExpression('');
      } else {
        setDisplay('Error');
      }
    } catch (e) {
      setDisplay('Error');
    }
  };

  return (
    <div className="calculator-stealth-wrapper">
      {/* Sleek Calculator Chassis */}
      <div className="calc-chassis">
        {/* Top Minimalist Header */}
        <div className="calc-header-bar">
          <span className="calc-brand-text">Calculator</span>
          <button
            type="button"
            className="calc-icon-btn"
            onClick={() => setShowHistory(!showHistory)}
            title="History"
            aria-label="Toggle calculation history"
          >
            <History size={16} />
          </button>
        </div>

        {/* History Dropdown Overlay (If Toggled) */}
        {showHistory && (
          <div className="calc-history-drawer">
            <div style={{ fontSize: '11.5px', fontWeight: 600, color: '#80868b', marginBottom: 6 }}>
              RECENT CALCULATIONS
            </div>
            {history.length > 0 ? (
              history.map((h, i) => (
                <div key={i} style={{ fontSize: '13px', color: '#e8eaed', padding: '4px 0' }}>
                  {h}
                </div>
              ))
            ) : (
              <div style={{ fontSize: '12px', color: '#5f6368', padding: '6px 0' }}>
                No history yet
              </div>
            )}
          </div>
        )}

        {/* Dynamic Display Area */}
        <div className="calc-display-zone">
          <div className="calc-expression-preview">{expression}</div>
          <div className="calc-main-digits" style={{ fontSize: display.length > 9 ? '32px' : '44px' }}>
            {display}
          </div>
        </div>

        {/* Keypad Grid (Realistic Android / Google Calculator Layout) */}
        <div className="calc-keypad-grid">
          {/* Row 1: Function Keys */}
          <button type="button" className="calc-btn calc-btn-fn" onClick={handleClear}>
            {display !== '0' || expression ? 'C' : 'AC'}
          </button>
          <button type="button" className="calc-btn calc-btn-fn" onClick={handleToggleSign}>
            +/−
          </button>
          <button type="button" className="calc-btn calc-btn-fn" onClick={handlePercentage}>
            %
          </button>
          <button type="button" className="calc-btn calc-btn-operator" onClick={() => handleOperator('÷')}>
            ÷
          </button>

          {/* Row 2: 7 8 9 × */}
          <button type="button" className="calc-btn calc-btn-num" onClick={() => handleDigit('7')}>
            7
          </button>
          <button type="button" className="calc-btn calc-btn-num" onClick={() => handleDigit('8')}>
            8
          </button>
          <button type="button" className="calc-btn calc-btn-num" onClick={() => handleDigit('9')}>
            9
          </button>
          <button type="button" className="calc-btn calc-btn-operator" onClick={() => handleOperator('×')}>
            ×
          </button>

          {/* Row 3: 4 5 6 − */}
          <button type="button" className="calc-btn calc-btn-num" onClick={() => handleDigit('4')}>
            4
          </button>
          <button type="button" className="calc-btn calc-btn-num" onClick={() => handleDigit('5')}>
            5
          </button>
          <button type="button" className="calc-btn calc-btn-num" onClick={() => handleDigit('6')}>
            6
          </button>
          <button type="button" className="calc-btn calc-btn-operator" onClick={() => handleOperator('-')}>
            −
          </button>

          {/* Row 4: 1 2 3 + */}
          <button type="button" className="calc-btn calc-btn-num" onClick={() => handleDigit('1')}>
            1
          </button>
          <button type="button" className="calc-btn calc-btn-num" onClick={() => handleDigit('2')}>
            2
          </button>
          <button type="button" className="calc-btn calc-btn-num" onClick={() => handleDigit('3')}>
            3
          </button>
          <button type="button" className="calc-btn calc-btn-operator" onClick={() => handleOperator('+')}>
            +
          </button>

          {/* Row 5: 0 . Backspace = */}
          <button type="button" className="calc-btn calc-btn-num" onClick={() => handleDigit('0')}>
            0
          </button>
          <button type="button" className="calc-btn calc-btn-num" onClick={() => handleDigit('.')}>
            .
          </button>
          <button type="button" className="calc-btn calc-btn-num" onClick={handleBackspace} aria-label="Backspace">
            <Delete size={20} color="#e8eaed" />
          </button>
          <button type="button" className="calc-btn calc-btn-equals" onClick={handleEquals} aria-label="Equals">
            =
          </button>
        </div>
      </div>
    </div>
  );
}
