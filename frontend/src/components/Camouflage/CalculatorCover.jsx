import React, { useState } from 'react';
import { Delete, History, X, Trash2 } from 'lucide-react';
import { PinService } from '../../domain/crypto/pin.service';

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

    // 1. Check Secret Security Codes (Defaults: Master 2004, Public 1111, Duress 963)
    const pinType = PinService.verifyPin(rawInput);
    if (pinType === 'master') {
      onUnlockRealApp();
      return;
    }
    if (pinType === 'public') {
      onExitToLanding();
      return;
    }
    if (pinType === 'duress') {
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
        setHistory([{ expr: fullExpr, res: formatted, time: 'Just now' }, ...history.slice(0, 14)]);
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
      {/* Sleek Native Smartphone Chassis */}
      <div className="calc-chassis">
        {/* Top Minimalist Header */}
        <div className="calc-header-bar">
          <span className="calc-brand-text">Calculator</span>
          <button
            type="button"
            className={`calc-icon-btn ${showHistory ? 'active' : ''}`}
            onClick={() => setShowHistory(!showHistory)}
            title="Recent Calculations"
            aria-label="Toggle calculation history"
          >
            <History size={18} />
          </button>
        </div>

        {/* History Slide-Over Overlay */}
        {showHistory && (
          <div className="calc-history-overlay">
            <div className="calc-history-header">
              <span>RECENT CALCULATIONS</span>
              <div style={{ display: 'flex', gap: '8px' }}>
                {history.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setHistory([])}
                    className="calc-history-btn"
                    title="Clear history"
                  >
                    <Trash2 size={14} />
                    <span>Clear</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowHistory(false)}
                  className="calc-history-btn"
                  title="Close"
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            <div className="calc-history-list">
              {history.length > 0 ? (
                history.map((h, i) => (
                  <div
                    key={i}
                    className="calc-history-item"
                    onClick={() => {
                      setDisplay(h.res);
                      setShowHistory(false);
                    }}
                  >
                    <div className="calc-history-expr">{h.expr}</div>
                    <div className="calc-history-res">= {h.res}</div>
                  </div>
                ))
              ) : (
                <div className="calc-history-empty">
                  No calculations recorded yet
                </div>
              )}
            </div>
          </div>
        )}

        {/* Dynamic Display Area */}
        <div className="calc-display-zone">
          <div className="calc-expression-preview">{expression}</div>
          <div
            className="calc-main-digits"
            style={{
              fontSize: display.length > 10
                ? 'clamp(22px, 6.5vw, 30px)'
                : display.length > 7
                ? 'clamp(28px, 8vw, 38px)'
                : 'clamp(36px, 11vw, 52px)'
            }}
          >
            {display}
          </div>
        </div>

        {/* Keypad Grid (5 Rows x 4 Columns, fills available height dynamically) */}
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
