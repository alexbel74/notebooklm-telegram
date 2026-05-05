import React, { useState, useEffect } from 'react';

export const PrivacyBadge: React.FC = () => {
  const [showEmbed, setShowEmbed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showEmbedButton, setShowEmbedButton] = useState(false);
  
  // Секретная комбинация: Ctrl+Shift+E показывает кнопку встраивания
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'E') {
        setShowEmbedButton(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
  
  const embedCode = `<iframe 
  src="https://notebookllm.ru" 
  width="100%" 
  height="700" 
  frameborder="0"
  style="border-radius: 12px; border: 1px solid #e0e0e0;"
></iframe>`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(embedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '12px',
        marginBottom: '24px'
      }}>
        {/* Большой зелёный бейдж */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          padding: '14px 28px',
          background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
          borderRadius: '50px',
          color: 'white',
          fontSize: '15px',
          fontWeight: '600',
          boxShadow: '0 4px 20px rgba(16, 185, 129, 0.4)'
        }}>
          <span style={{ fontSize: '20px' }}>🔒</span>
          <span>Локальная обработка — данные не покидают ваш браузер</span>
        </div>
        
        {/* Кнопка встраивания - скрыта по умолчанию, показывается по Ctrl+Shift+E */}
        {showEmbedButton && (
          <button
            onClick={() => setShowEmbed(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 16px',
              background: 'transparent',
              border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: '20px',
              color: '#888',
              fontSize: '13px',
              cursor: 'pointer'
            }}
          >
            <span>📎</span>
            <span>Встроить на сайт</span>
          </button>
        )}
      </div>

      {/* Modal для встраивания */}
      {showEmbed && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}
          onClick={() => setShowEmbed(false)}
        >
          <div 
            style={{
              background: '#1a1a2e',
              borderRadius: '16px',
              padding: '24px',
              maxWidth: '500px',
              width: '90%',
              boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
              border: '1px solid rgba(255,255,255,0.1)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '16px'
            }}>
              <h3 style={{ margin: 0, fontSize: '18px', color: 'white' }}>📎 Встроить на сайт</h3>
              <button
                onClick={() => setShowEmbed(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  fontSize: '24px',
                  cursor: 'pointer',
                  color: '#888'
                }}
              >
                ×
              </button>
            </div>
            
            <p style={{ color: '#888', fontSize: '14px', marginBottom: '16px' }}>
              Скопируйте код и вставьте на ваш сайт.
            </p>
            
            <pre style={{
              background: 'rgba(0,0,0,0.3)',
              padding: '16px',
              borderRadius: '8px',
              fontSize: '12px',
              overflow: 'auto',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-all',
              color: '#10b981'
            }}>
              {embedCode}
            </pre>
            
            <button
              onClick={copyToClipboard}
              style={{
                width: '100%',
                marginTop: '16px',
                padding: '12px',
                background: copied 
                  ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                  : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              {copied ? '✓ Скопировано!' : '📋 Скопировать код'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
