export default function Card({ children, title, icon }) {
  return (
    <div style={{
      background: 'rgba(13,17,23,0.85)',
      backdropFilter: 'blur(16px)',
      border: '1px solid rgba(255,255,255,0.06)',
      borderRadius: 16,
      padding: '24px',
      boxShadow: '0 4px 32px rgba(0,0,0,0.4)',
    }}>
      {title && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          marginBottom: 16,
          paddingBottom: 14,
          borderBottom: '1px solid rgba(255,255,255,0.05)',
        }}>
          {icon}
          <h3 style={{ color: '#cbd5e1', fontSize: '0.9rem', fontWeight: 700, letterSpacing: '0.02em' }}>
            {title}
          </h3>
        </div>
      )}
      {children}
    </div>
  );
}
