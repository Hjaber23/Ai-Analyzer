import { useState, useRef } from 'react';
import { Scan, Tag, Type, AlertCircle, CheckCircle2, Image, SmilePlus } from 'lucide-react';
import { API_URL } from '../config';
import Card from './Card';

export default function ImageAnalyzer() {
  const [preview, setPreview]   = useState(null);
  const [loading, setLoading]   = useState(false);
  const [result, setResult]     = useState(null);
  const [error, setError]       = useState(null);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef();

  // Resize and compress image using canvas before sending to API
  const compressImage = (dataUrl, maxWidth = 1024, quality = 0.75) => {
    return new Promise((resolve) => {
      const img = new window.Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = dataUrl;
    });
  };

  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    setResult(null); setError(null);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(file);
  };

  const analyze = async () => {
    if (!preview) return;
    setLoading(true); setError(null); setResult(null);
    try {
      // Compress image to stay well under API Gateway's 6MB limit
      const compressed = await compressImage(preview);
      const base64 = compressed.split(',')[1];
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'analyze_image', image: base64 }),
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

  const onDrop = (e) => {
    e.preventDefault(); setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <Card>
        {/* Drop zone */}
        <div
          onClick={() => fileRef.current.click()}
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          style={{
            border: `2px dashed ${dragging ? '#6366f1' : 'rgba(99,102,241,0.3)'}`,
            borderRadius: 12,
            padding: preview ? '12px' : '48px 20px',
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s',
            background: dragging ? 'rgba(99,102,241,0.08)' : 'transparent',
          }}
        >
          {preview ? (
            <img
              src={preview}
              alt="preview"
              style={{ maxWidth: '100%', maxHeight: 320, borderRadius: 10, objectFit: 'contain' }}
            />
          ) : (
            <>
              <div style={{
                width: 56, height: 56, borderRadius: 16,
                background: 'rgba(99,102,241,0.15)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 16px',
              }}>
                <Image size={28} color="#818cf8" />
              </div>
              <p style={{ color: '#94a3b8', fontSize: '0.95rem', fontWeight: 500 }}>
                Drop an image here or <span style={{ color: '#818cf8' }}>click to browse</span>
              </p>
              <p style={{ color: '#475569', fontSize: '0.78rem', marginTop: 6 }}>
                JPG, PNG, WEBP — any photo works
              </p>
            </>
          )}
        </div>
        <input
          ref={fileRef} type="file" accept="image/*" hidden
          onChange={(e) => handleFile(e.target.files[0])}
        />

        <button
          onClick={analyze}
          disabled={!preview || loading}
          style={{
            width: '100%', marginTop: 16, padding: '14px',
            borderRadius: 10, border: 'none',
            background: !preview || loading
              ? 'rgba(99,102,241,0.2)'
              : 'linear-gradient(135deg, #4f46e5, #7c3aed)',
            color: !preview || loading ? '#475569' : '#fff',
            fontSize: '0.95rem', fontWeight: 700, cursor: !preview || loading ? 'not-allowed' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            transition: 'all 0.2s',
            boxShadow: preview && !loading ? '0 4px 24px rgba(99,102,241,0.35)' : 'none',
          }}
        >
          {loading ? (
            <>
              <span style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}>⟳</span>
              Analyzing with AWS Rekognition...
            </>
          ) : (
            <><Scan size={17} /> Analyze Image</>
          )}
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
          {result.labels?.length > 0 && (
            <Card title="Detected Objects & Labels" icon={<Tag size={18} color="#818cf8" />}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {result.labels.map((l, i) => (
                  <LabelTag key={i} name={l.name} confidence={l.confidence} />
                ))}
              </div>
            </Card>
          )}

          {result.detected_text?.length > 0 && (
            <Card title="Text Detected in Image" icon={<Type size={18} color="#34d399" />}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {result.detected_text.map((t, i) => (
                  <span key={i} style={{
                    padding: '6px 14px', borderRadius: 8,
                    background: 'rgba(52,211,153,0.1)',
                    border: '1px solid rgba(52,211,153,0.25)',
                    color: '#6ee7b7', fontSize: '0.88rem', fontWeight: 500,
                  }}>
                    {t}
                  </span>
                ))}
              </div>
            </Card>
          )}

          {result.faces?.length > 0 && (
            <Card title={`Face Detection — ${result.faces.length} face(s) found`} icon={<SmilePlus size={18} color="#f472b6" />}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {result.faces.map((face, i) => (
                  <div key={i} style={{
                    padding: '12px 16px', borderRadius: 10,
                    background: 'rgba(244,114,182,0.08)',
                    border: '1px solid rgba(244,114,182,0.2)',
                    minWidth: 160,
                  }}>
                    <p style={{ color: '#f9a8d4', fontWeight: 700, marginBottom: 6, fontSize: '0.85rem' }}>
                      Person {i + 1}
                    </p>
                    <p style={{ color: '#94a3b8', fontSize: '0.82rem', marginBottom: 3 }}>
                      Age: <span style={{ color: '#e2e8f0' }}>{face.age_range?.Low}–{face.age_range?.High} yrs</span>
                    </p>
                    <p style={{ color: '#94a3b8', fontSize: '0.82rem', marginBottom: 3 }}>
                      Emotion: <span style={{ color: '#f9a8d4', fontWeight: 600 }}>{face.emotion}</span>
                      <span style={{ color: '#64748b', fontSize: '0.75rem' }}> ({face.emotion_confidence}%)</span>
                    </p>
                    <p style={{ color: '#94a3b8', fontSize: '0.82rem' }}>
                      Smile: <span style={{ color: '#e2e8f0' }}>{face.smile ? 'Yes 😊' : 'No'}</span>
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {result.labels?.length === 0 && result.detected_text?.length === 0 && result.faces?.length === 0 && (
            <Card>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#94a3b8' }}>
                <CheckCircle2 size={20} color="#6366f1" />
                No objects, text, or faces were detected in this image.
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}

function LabelTag({ name, confidence }) {
  const hue = confidence > 90 ? '#22c55e' : confidence > 75 ? '#3b82f6' : '#f59e0b';
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 6,
      padding: '6px 12px', borderRadius: 9999,
      background: 'rgba(99,102,241,0.1)',
      border: '1px solid rgba(99,102,241,0.2)',
    }}>
      <span style={{ color: '#c7d2fe', fontSize: '0.88rem', fontWeight: 500 }}>{name}</span>
      <span style={{
        fontSize: '0.72rem', fontWeight: 700,
        color: hue, background: `${hue}20`,
        padding: '1px 6px', borderRadius: 9999,
      }}>
        {confidence}%
      </span>
    </div>
  );
}
