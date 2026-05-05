import React, { useEffect, useState } from 'react';

const STORAGE_KEY = 'notebooklm_files_processed';

export const useCounter = () => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      setCount(parseInt(saved, 10));
    }
  }, []);

  const increment = () => {
    const newCount = count + 1;
    setCount(newCount);
    localStorage.setItem(STORAGE_KEY, newCount.toString());
  };

  return { count, increment };
};

interface CounterDisplayProps {
  count: number;
}

export const CounterDisplay: React.FC<CounterDisplayProps> = ({ count }) => {
  if (count === 0) return null;

  const formatNumber = (n: number) => {
    return n.toLocaleString('ru-RU');
  };

  const getMessage = () => {
    if (count === 1) return 'файл обработан';
    if (count >= 2 && count <= 4) return 'файла обработано';
    return 'файлов обработано';
  };

  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        padding: '8px 16px',
        background: 'rgba(99, 102, 241, 0.1)',
        border: '1px solid rgba(99, 102, 241, 0.3)',
        borderRadius: '20px',
        fontSize: '13px',
        color: 'rgba(255,255,255,0.7)',
        marginTop: '12px'
      }}
    >
      <span style={{ fontSize: '16px' }}>📊</span>
      <span>
        <strong style={{ color: '#a855f7' }}>{formatNumber(count)}</strong> {getMessage()}
      </span>
    </div>
  );
};
