import { useState } from 'react';
import { Sparkles, MessageSquareText, Key, Globe2, AlertCircle } from 'lucide-react';
import { API_URL } from '../config';
import Card from './Card';

const SENTIMENT_CONFIG = {
  POSITIVE: { color: '#22c55e', bg: 'rgba(34,197,94,0.1)',  border: 'rgba(34,197,94,0.25)',  emoji: '😊', label: 'Positive' },
  NEGATIVE: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)',  border: 'rgba(239,68,68,0.25)',  emoji: '😞', label: 'Negative' },
  NEUTRAL:  { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.25)', emoji: '😐', label: 'Neutral'  },
  MIXED:    { color: '#a855f7', bg: 'rgba(168,85,247,0.1)', border: 'rgba(168,85,247,0.25)', emoji: '🤔', label: 'Mixed'    },
};

const LANG_NAMES = {
  en: 'English', ar: 'Arabic', fr: 'French', es: 'Spanish',
  de: 'German',  it: 'Italian', pt: 'Portuguese', zh: 'Chinese',
};

const SAMPLES = [
  "This product exceeded all my expectations! The quality is outstanding and delivery was super fast. I absolutely love it and highly recommend it to everyone!",
  "Absolutely terrible experience. The product broke after one day, customer support never replied, and I wasted my money. Complete disappointment.",
  "The package arrived on time. The item looks exactly as described. Nothing special but does the job.",
];

export default function TextAnalyzer() {
  const [text, setText]       = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult]   = useState(null);
  const [error, setError]     = useState(null);

  const analyze = async () => {
    if (!text.trim()) return;
    setLoading(true); setError(null); setResult(null);
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'analyze_text', text }),
      });
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data = await res.json();
      setResult(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <Card>
        <label style={{
          display: 'block', color: '#64748b', fontSize: '0.8rem',
          fontWeight: 600, marginBottom: 10, letterSpacing: '0.06em', textTransform: 'uppercase',
        }}>
          Enter a Product Review or Any Text
        </label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste a product review, tweet, news article, or any text..."
          style={{
            width: '100%', padding: '14px 16px', borderRadius: 10,
            border: '1.5px solid rgba(99,102,241,0.2)',
            background: 'rgba(15,23,42,0.8)', color: '#e2e8f0',
            fontSize: '0.95rem', fontFamily: 'inherit',
            resize: 'vertical', minHeight: 130, outline: 'none',
            transition: 'border-color 0.2s',
          }}
          onFocus={(e) => e.target.style.borderColor = 'rgba(99,102,241,0.6)'}
          onBlur={(e)  => e.target.style.borderColor = 'rgba(99,102,241,0.2)'}
        />

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
          <span style={{ color: '#475569', fontSize: '0.78rem', alignSelf: 'center' }}>Try a sample:</span>
          {['Positive Review', 'Negative Review', 'Neutral Review'].map((label, i) => (
            <button key={label} onClick={() => setText(SAMPLES[i])} style={{
              padding: '4px 12px', borderRadius: 8, fontSize: '0.78rem', fontWeight: 600,
              border: '1px solid rgba(99,102,241,0.25)', background: 'rgba(99,102,241,0.08)',
              color: '#a5b4fc', cursor: 'pointer', fontFamily: 'inherit',
            }}>
              {label}
            </button>
          ))}
        </div>

        <button
          onClick={analyze}
          disabled={!text.trim() || loading}
          style={{
            width: '100%', marginTop: 12, padding: '14px',
            borderRadius: 10, border: 'none',
            background: !text.trim() || loading
              ? 'rgba(99,102,241,0.2)'
              : 'linear-gradient(135deg, #4f46e5, #7c3aed)',
            color: !text.trim() || loading ? '#475569' : '#fff',
            fontSize: '0.95rem', fontWeight: 700,
            cursor: !text.trim() || loading ? 'not-allowed' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            transition: 'all 0.2s',
            boxShadow: text.trim() && !loading ? '0 4px 24px rgba(99,102,241,0.35)' : 'none',
          }}
        >
          {loading
            ? <><span style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}>⟳</span> Analyzing Sentiment...</>
            : <><Sparkles size={17} /> Analyze Sentiment</>
          }
        </button>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </Card>

      {error && (
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#f87171' }}>
            <AlertCircle size={20} />
            <span style={{ fontWeight: 600 }}>{error}</span>
          </div>
        </Card>
      )}

      {result && (
        <>
          <SentimentCard sentiment={result.sentiment} scores={result.sentiment_scores} />

          {result.key_phrases?.length > 0 && (
            <Card title="Key Phrases" icon={<Key size={18} color="#f59e0b" />}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {result.key_phrases.map((p, i) => (
                  <span key={i} style={{
                    padding: '6px 14px', borderRadius: 8,
                    background: 'rgba(245,158,11,0.1)',
                    border: '1px solid rgba(245,158,11,0.2)',
                    color: '#fcd34d', fontSize: '0.88rem', fontWeight: 500,
                  }}>
                    {p}
                  </span>
                ))}
              </div>
            </Card>
          )}

          <Card title="Detected Language" icon={<Globe2 size={18} color="#06b6d4" />}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{
                fontSize: '1.8rem', padding: '8px 16px', borderRadius: 10,
                background: 'rgba(6,182,212,0.1)', border: '1px solid rgba(6,182,212,0.2)',
              }}>
                {result.language === 'ar' ? '🇸🇦'
                  : result.language === 'fr' ? '🇫🇷'
                  : result.language === 'es' ? '🇪🇸'
                  : result.language === 'de' ? '🇩🇪'
                  : '🌐'}
              </span>
              <div>
                <p style={{ color: '#e2e8f0', fontWeight: 700, fontSize: '1.1rem' }}>
                  {LANG_NAMES[result.language] || result.language?.toUpperCase()}
                </p>
                <p style={{ color: '#475569', fontSize: '0.8rem' }}>
                  Language code: <span style={{ color: '#64748b' }}>{result.language}</span>
                </p>
              </div>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}

function SentimentCard({ sentiment, scores }) {
  const cfg = SENTIMENT_CONFIG[sentiment] || SENTIMENT_CONFIG.NEUTRAL;
  const bars = [
    { label: 'Positive', value: scores?.Positive || 0, color: '#22c55e' },
    { label: 'Negative', value: scores?.Negative || 0, color: '#ef4444' },
    { label: 'Neutral',  value: scores?.Neutral  || 0, color: '#f59e0b' },
    { label: 'Mixed',    value: scores?.Mixed    || 0, color: '#a855f7' },
  ];

  return (
    <Card title="Sentiment Analysis" icon={<MessageSquareText size={18} color={cfg.color} />}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 14,
        padding: '16px 20px', borderRadius: 12,
        background: cfg.bg, border: `1.5px solid ${cfg.border}`,
        marginBottom: 20,
      }}>
        <span style={{ fontSize: '2.2rem' }}>{cfg.emoji}</span>
        <div>
          <p style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            Overall Sentiment
          </p>
          <p style={{ fontSize: '1.5rem', fontWeight: 800, color: cfg.color }}>{cfg.label}</p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {bars.map(({ label, value, color }) => (
          <div key={label}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
              <span style={{ color: '#94a3b8', fontSize: '0.82rem', fontWeight: 600 }}>{label}</span>
              <span style={{ color, fontSize: '0.82rem', fontWeight: 700 }}>{(value * 100).toFixed(1)}%</span>
            </div>
            <div style={{ height: 6, background: 'rgba(255,255,255,0.06)', borderRadius: 9999 }}>
              <div style={{
                height: '100%', width: `${(value * 100).toFixed(1)}%`,
                background: color, borderRadius: 9999,
                transition: 'width 0.8s cubic-bezier(0.4,0,0.2,1)',
                boxShadow: `0 0 8px ${color}60`,
              }} />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}
