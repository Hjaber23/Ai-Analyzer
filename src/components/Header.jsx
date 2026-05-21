import { Brain } from 'lucide-react';

export default function Header() {
  return (
    <header style={{
      padding: '48px 24px 32px',
      textAlign: 'center',
      position: 'relative',
    }}>
      {/* Glow blob */}
      <div style={{
        position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)',
        width: 500, height: 300,
        background: 'radial-gradient(ellipse at center, rgba(99,102,241,0.18) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        width: 68, height: 68, borderRadius: 18,
        background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
        marginBottom: 20,
        boxShadow: '0 0 40px rgba(99,102,241,0.5)',
      }}>
        <Brain size={34} color="#fff" />
      </div>

      <h1 style={{
        fontSize: 'clamp(1.8rem, 4vw, 2.8rem)',
        fontWeight: 800,
        background: 'linear-gradient(135deg, #e0e7ff 0%, #a5b4fc 50%, #818cf8 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
        letterSpacing: '-0.02em',
        marginBottom: 10,
      }}>
        AI Analyzer
      </h1>

      <p style={{ color: '#64748b', fontSize: '1rem', maxWidth: 480, margin: '0 auto 16px' }}>
        Powered by <span style={{ color: '#818cf8', fontWeight: 600 }}>AWS Rekognition</span> &amp;{' '}
        <span style={{ color: '#818cf8', fontWeight: 600 }}>AWS Comprehend</span>
      </p>

      <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
        {['Image Analysis', 'Text Sentiment', 'Key Phrases', 'Language Detection'].map(tag => (
          <span key={tag} style={{
            fontSize: '0.72rem', fontWeight: 600, padding: '4px 12px',
            borderRadius: 9999,
            background: 'rgba(99,102,241,0.12)',
            color: '#a5b4fc',
            border: '1px solid rgba(99,102,241,0.25)',
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
          }}>
            {tag}
          </span>
        ))}
      </div>
    </header>
  );
}
