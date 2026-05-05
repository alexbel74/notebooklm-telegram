import React from 'react';

export const Footer: React.FC = () => {
  return (
    <div style={{
      marginTop: '40px',
      paddingTop: '24px',
      borderTop: '1px solid rgba(255,255,255,0.1)',
      textAlign: 'center'
    }}>
      <a 
        href="https://neyrohub.ru/neyromakers"
        target="_blank"
        rel="noopener noreferrer"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '12px 24px',
          background: 'linear-gradient(135deg, rgba(212,175,55,0.15) 0%, rgba(212,175,55,0.05) 100%)',
          border: '1px solid rgba(212,175,55,0.3)',
          borderRadius: '50px',
          textDecoration: 'none',
          transition: 'all 0.3s ease'
        }}
        onMouseOver={(e) => {
          e.currentTarget.style.background = 'linear-gradient(135deg, rgba(212,175,55,0.25) 0%, rgba(212,175,55,0.1) 100%)';
          e.currentTarget.style.borderColor = 'rgba(212,175,55,0.5)';
          e.currentTarget.style.transform = 'translateY(-2px)';
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.background = 'linear-gradient(135deg, rgba(212,175,55,0.15) 0%, rgba(212,175,55,0.05) 100%)';
          e.currentTarget.style.borderColor = 'rgba(212,175,55,0.3)';
          e.currentTarget.style.transform = 'translateY(0)';
        }}
      >
        <span style={{ fontSize: '20px' }}>👑</span>
        <span style={{
          background: 'linear-gradient(135deg, #d4af37 0%, #f4d03f 50%, #d4af37 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          fontWeight: '600',
          fontSize: '14px'
        }}>
          Такие приложения вайбкодят тут — Neyro Community
        </span>
        <span style={{ fontSize: '14px' }}>→</span>
      </a>
    </div>
  );
};
