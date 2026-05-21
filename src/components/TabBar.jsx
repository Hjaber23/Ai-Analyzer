import { ImageIcon, FileText } from 'lucide-react';

const tabs = [
  { id: 'image', label: 'Image Analysis', icon: ImageIcon },
  { id: 'text',  label: 'Text Analysis',  icon: FileText  },
];

export default function TabBar({ activeTab, onTabChange }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'center',
      padding: '0 20px 32px',
      gap: 12,
    }}>
      {tabs.map(({ id, label, icon: Icon }) => {
        const active = activeTab === id;
        return (
          <button
            key={id}
            onClick={() => onTabChange(id)}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '11px 28px',
              borderRadius: 12,
              border: active ? '1.5px solid rgba(99,102,241,0.6)' : '1.5px solid rgba(255,255,255,0.06)',
              background: active
                ? 'linear-gradient(135deg, rgba(79,70,229,0.35), rgba(124,58,237,0.25))'
                : 'rgba(255,255,255,0.03)',
              color: active ? '#e0e7ff' : '#475569',
              fontFamily: 'inherit',
              fontSize: '0.9rem',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              boxShadow: active ? '0 0 20px rgba(99,102,241,0.2)' : 'none',
              backdropFilter: 'blur(8px)',
            }}
          >
            <Icon size={17} />
            {label}
          </button>
        );
      })}
    </div>
  );
}
