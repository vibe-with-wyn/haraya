import React, { useState } from 'react';
import { HelpCircle, Info } from 'lucide-react';

export default function CalculatorCover({ onUnlockRealApp, onUnlockDuress, onExitToLanding }) {
  const [display, setDisplay] = useState('0');
  const [equation, setEquation] = useState('');
  const [showHint, setShowHint] = useState(false);

  const handleDigit = (digit) => {
    if (display === '0' || display === 'Error') {
      setDisplay(digit);
    } else {
      setDisplay(display + digit);
    }
  };

  const handleOperator = (op) => {
    setEquation(display + ' ' + op + ' ');
    setDisplay('0');
  };

  const handleClear = () => {
    setDisplay('0');
    setEquation('');
  };

  const handleEquals = () => {
    const rawInput = display.trim();

    // 1. Check for Secret Real Safe PIN (2004)
    if (rawInput === '2004') {
      onUnlockRealApp();
      return;
    }

    // 2. Check for Duress PIN (0000)
    if (rawInput === '0000') {
      onUnlockDuress();
      return;
    }

    // 3. Normal Calculator Calculation
    try {
      if (!equation) return;
      const fullExpr = equation + display;
      // Sanitize expression for safe eval
      const sanitizedExpr = fullExpr.replace(/×/g, '*').replace(/÷/g, '/');
      if (/^[0-9+\-*/.\s()]+$/.test(sanitizedExpr)) {
        // eslint-disable-next-line no-eval
        const result = Function('"use strict";return (' + sanitizedExpr + ')')();
        setDisplay(String(Number(result.toFixed(6))));
        setEquation('');
      } else {
        setDisplay('Error');
      }
    } catch (e) {
      setDisplay('Error');
    }
  };

  return (
    <div style={{ maxWidth: '380px', margin: '30px auto', padding: '20px', background: '#202124', borderRadius: '28px', boxShadow: '0 8px 30px rgba(0,0,0,0.5)', color: '#ffffff' }}>
      {/* Top Decoy Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', padding: '0 8px' }}>
        <span style={{ fontSize: '13px', color: '#9aa0a6', fontWeight: 500 }}>Calculator</span>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={() => setShowHint(!showHint)}
            style={{ background: 'none', border: 'none', color: '#80868b', cursor: 'pointer' }}
            title="Secret PIN hint"
          >
            <HelpCircle size={16} />
          </button>
          <button
            onClick={onExitToLanding}
            style={{ background: 'none', border: 'none', color: '#80868b', cursor: 'pointer', fontSize: '12px' }}
          >
            Public Site
          </button>
        </div>
      </div>

      {showHint && (
        <div style={{ background: '#303134', padding: '10px 14px', borderRadius: '12px', fontSize: '12px', color: '#8ab4f8', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
          <Info size={14} style={{ flexShrink: 0 }} />
          <span>Type <strong>2004</strong> then press <strong>=</strong> to unlock the crisis dashboard. Type <strong>0000=</strong> for duress decoy notes.</span>
        </div>
      )}

      {/* Screen Display */}
      <div style={{ padding: '16px', background: '#303134', borderRadius: '18px', textAlign: 'right', marginBottom: '20px', minHeight: '80px', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
        <div style={{ fontSize: '14px', color: '#9aa0a6', minHeight: '18px' }}>{equation}</div>
        <div style={{ fontSize: '36px', fontWeight: 600, color: '#ffffff', wordBreak: 'break-all' }}>{display}</div>
      </div>

      {/* Calculator Buttons Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
        <button className="calc-btn calc-btn-op" onClick={handleClear}>C</button>
        <button className="calc-btn calc-btn-op" onClick={() => handleOperator('(')}>(</button>
        <button className="calc-btn calc-btn-op" onClick={() => handleOperator(')')}>)</button>
        <button className="calc-btn calc-btn-op" onClick={() => handleOperator('÷')}>÷</button>

        <button className="calc-btn" onClick={() => handleDigit('7')}>7</button>
        <button className="calc-btn" onClick={() => handleDigit('8')}>8</button>
        <button className="calc-btn" onClick={() => handleDigit('9')}>9</button>
        <button className="calc-btn calc-btn-op" onClick={() => handleOperator('×')}>×</button>

        <button className="calc-btn" onClick={() => handleDigit('4')}>4</button>
        <button className="calc-btn" onClick={() => handleDigit('5')}>5</button>
        <button className="calc-btn" onClick={() => handleDigit('6')}>6</button>
        <button className="calc-btn calc-btn-op" onClick={() => handleOperator('-')}>−</button>

        <button className="calc-btn" onClick={() => handleDigit('1')}>1</button>
        <button className="calc-btn" onClick={() => handleDigit('2')}>2</button>
        <button className="calc-btn" onClick={() => handleDigit('3')}>3</button>
        <button className="calc-btn calc-btn-op" onClick={() => handleOperator('+')}>+</button>

        <button className="calc-btn" onClick={() => handleDigit('0')} style={{ gridColumn: 'span 2' }}>0</button>
        <button className="calc-btn" onClick={() => handleDigit('.')}>.</button>
        <button className="calc-btn calc-btn-equals" onClick={handleEquals}>=</button>
      </div>

      <style>{`
        .calc-btn {
          height: 60px;
          border-radius: 50%;
          border: none;
          background-color: #3c4043;
          color: #ffffff;
          font-size: 20px;
          font-weight: 500;
          cursor: pointer;
          transition: background-color 0.15s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .calc-btn:hover {
          background-color: #5f6368;
        }
        .calc-btn-op {
          background-color: #5f6368;
          color: #8ab4f8;
        }
        .calc-btn-equals {
          background-color: #8ab4f8;
          color: #202124;
          font-weight: 700;
        }
        .calc-btn-equals:hover {
          background-color: #aecbfa;
        }
      `}</style>
    </div>
  );
}
