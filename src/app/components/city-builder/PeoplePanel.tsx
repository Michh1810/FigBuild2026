import { useState } from 'react';
import type { Gender, HeightOption, PersonConfig } from './types';

interface PeoplePanelProps {
  onPlacePerson: (cfg: PersonConfig) => void;
}

const SKIN_TONES = ['#FDDBB4', '#EBB98A', '#C68642', '#8D5524', '#4A2912'];

const HAIR_SVGS: Record<Gender, string[]> = {
  male: [
    `<svg width="48" height="56" viewBox="0 0 32 40" fill="none"><ellipse cx="16" cy="26" rx="10" ry="11" fill="#e2e8f0"/><rect x="6" y="13" width="20" height="6" rx="3" fill="#64748b"/></svg>`,
    `<svg width="48" height="56" viewBox="0 0 32 40" fill="none"><ellipse cx="16" cy="26" rx="10" ry="11" fill="#e2e8f0"/><polygon points="8,16 10.5,7 13,16" fill="#64748b"/><polygon points="13,16 16,6 19,16" fill="#64748b"/><polygon points="19,16 21.5,8 24,16" fill="#64748b"/></svg>`,
    `<svg width="48" height="56" viewBox="0 0 32 40" fill="none"><ellipse cx="16" cy="26" rx="10" ry="11" fill="#e2e8f0"/><path d="M6 18 C8 12 26 12 26 17 L26 19 L6 19 Z" fill="#64748b"/><path d="M7 16 C10 10 18 10 20 14" stroke="#64748b" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>`,
  ],
  female: [
    `<svg width="48" height="56" viewBox="0 0 32 40" fill="none"><rect x="5" y="24" width="5" height="14" rx="2.5" fill="#64748b"/><rect x="22" y="24" width="5" height="14" rx="2.5" fill="#64748b"/><ellipse cx="16" cy="23" rx="10" ry="11" fill="#e2e8f0"/><rect x="6" y="11" width="20" height="8" rx="4" fill="#64748b"/></svg>`,
    `<svg width="48" height="56" viewBox="0 0 32 40" fill="none"><ellipse cx="16" cy="26" rx="10" ry="11" fill="#e2e8f0"/><rect x="6" y="15" width="20" height="7" rx="3.5" fill="#64748b"/><circle cx="16" cy="9" r="6" fill="#64748b"/></svg>`,
    `<svg width="48" height="56" viewBox="0 0 32 40" fill="none"><ellipse cx="14" cy="26" rx="10" ry="11" fill="#e2e8f0"/><rect x="4" y="15" width="18" height="7" rx="3" fill="#64748b"/><path d="M22 19 Q31 25 26 37" stroke="#64748b" stroke-width="5" stroke-linecap="round" fill="none"/></svg>`,
  ],
};

const HAIR_NAMES: Record<Gender, string[]> = {
  male:   ['Buzz Cut', 'Spiky', 'Side Part'],
  female: ['Long',     'Bun',   'Ponytail'],
};

const HEIGHT_OPTIONS: { value: HeightOption; label: string }[] = [
  { value: 'short',  label: 'Short' },
  { value: 'medium', label: 'Medium' },
  { value: 'tall',   label: 'Tall' },
];

export function PeoplePanel({ onPlacePerson }: PeoplePanelProps) {
  const [open, setOpen] = useState(false);
  const [cfg, setCfg] = useState<PersonConfig>({
    gender: 'male',
    hair: 0,
    height: 'medium',
    skin: SKIN_TONES[0],
  });

  const setGender = (gender: Gender) =>
    setCfg((c) => ({ ...c, gender, hair: 0 }));

  const handlePlace = () => {
    onPlacePerson({ ...cfg });
    setOpen(false);
  };

  return (
    <>
      {/* FAB */}
      <button
        className="city-fab city-fab--purple"
        onClick={() => setOpen((o) => !o)}
        title="Add Person"
        style={{
          position: 'fixed', bottom: 32, left: 32,
          width: 58, height: 58, borderRadius: '50%',
          background: '#8b5cf6', border: 'none', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 6px 24px rgba(139,92,246,0.45)',
          zIndex: 10,
          transition: 'background 0.2s, transform 0.25s cubic-bezier(0.34,1.56,0.64,1)',
          transform: open ? 'rotate(45deg)' : 'none',
        }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
          stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="7" r="4" />
          <path d="M5.5 21a8.38 8.38 0 0 1 13 0" />
          <line x1="19" y1="11" x2="19" y2="17" />
          <line x1="16" y1="14" x2="22" y2="14" />
        </svg>
      </button>

      {/* Panel */}
      <div style={{
        position: 'fixed', bottom: 0, left: '50%',
        transform: open ? 'translateX(-50%) translateY(0)' : 'translateX(-50%) translateY(calc(100% + 20px))',
        background: 'white', borderRadius: '24px 24px 0 0',
        padding: '0 24px 28px', width: 400, maxWidth: '95vw',
        transition: 'transform 0.32s cubic-bezier(0.34,1.2,0.64,1)',
        boxShadow: '0 -8px 48px rgba(0,0,0,0.14)',
        zIndex: 20,
        fontFamily: "'Segoe UI', sans-serif",
      }}>
        {/* Handle */}
        <div style={{
          width: 36, height: 4, background: '#e2e8f0', borderRadius: 2,
          margin: '14px auto 20px',
        }} />

        {/* Title */}
        <div style={{
          fontSize: 16, fontWeight: 700, color: '#1e293b',
          marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <div style={{
            width: 32, height: 32, background: '#ede9fe', borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16,
          }}>
            🧍
          </div>
          Add a Person
        </div>

        {/* Gender */}
        <SectionLabel>Gender</SectionLabel>
        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
          {(['male', 'female'] as Gender[]).map((g) => (
            <ToggleOpt
              key={g}
              active={cfg.gender === g}
              onClick={() => setGender(g)}
            >
              {g === 'male' ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <circle cx="10" cy="14" r="6" /><line x1="14.5" y1="9.5" x2="20" y2="4" /><polyline points="16 4 20 4 20 8" />
                </svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <circle cx="12" cy="10" r="6" /><line x1="12" y1="16" x2="12" y2="22" /><line x1="9" y1="20" x2="15" y2="20" />
                </svg>
              )}
              {g.charAt(0).toUpperCase() + g.slice(1)}
            </ToggleOpt>
          ))}
        </div>

        {/* Hair */}
        <SectionLabel>Hair Style</SectionLabel>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 20 }}>
          {HAIR_NAMES[cfg.gender].map((name, i) => (
            <button
              key={name}
              onClick={() => setCfg((c) => ({ ...c, hair: i }))}
              className={`city-hair-card${cfg.hair === i ? ' active' : ''}`}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                padding: '10px 8px 8px', border: `2px solid ${cfg.hair === i ? '#8b5cf6' : '#e2e8f0'}`,
                borderRadius: 14, background: cfg.hair === i ? '#ede9fe' : 'white',
                cursor: 'pointer', fontSize: 11, fontWeight: 600,
                color: cfg.hair === i ? '#6d28d9' : '#64748b',
                fontFamily: 'inherit',
              }}
            >
              <span dangerouslySetInnerHTML={{ __html: HAIR_SVGS[cfg.gender][i] }} />
              {name}
            </button>
          ))}
        </div>

        <div style={{ height: 1, background: '#f1f5f9', margin: '4px 0 20px' }} />

        {/* Height */}
        <SectionLabel>Height</SectionLabel>
        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
          {HEIGHT_OPTIONS.map(({ value, label }) => (
            <ToggleOpt
              key={value}
              active={cfg.height === value}
              onClick={() => setCfg((c) => ({ ...c, height: value }))}
            >
              {label}
            </ToggleOpt>
          ))}
        </div>

        {/* Skin tone */}
        <SectionLabel>Skin Tone</SectionLabel>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 20 }}>
          {SKIN_TONES.map((color) => (
            <button
              key={color}
              onClick={() => setCfg((c) => ({ ...c, skin: color }))}
              title={color}
              style={{
                width: 34, height: 34, borderRadius: '50%',
                background: color, border: 'none', cursor: 'pointer',
                outline: cfg.skin === color ? '2px solid #8b5cf6' : '2px solid transparent',
                outlineOffset: 2,
                transform: cfg.skin === color ? 'scale(1.1)' : 'scale(1)',
                transition: 'transform 0.15s ease, outline-color 0.15s ease',
                boxSizing: 'border-box',
              }}
            />
          ))}
        </div>

        {/* Place button */}
        <button
          onClick={handlePlace}
          style={{
            width: '100%', padding: 14,
            background: '#8b5cf6', border: 'none', borderRadius: 14,
            color: 'white', fontSize: 14, fontWeight: 700,
            cursor: 'pointer', fontFamily: 'inherit',
            boxShadow: '0 4px 16px rgba(139,92,246,0.35)',
            marginTop: 4,
          }}
        >
          Place Person
        </button>
      </div>

      {/* Backdrop */}
      {open && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 19 }}
          onClick={() => setOpen(false)}
        />
      )}
    </>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      fontSize: 11, fontWeight: 700, letterSpacing: '0.08em',
      textTransform: 'uppercase', color: '#94a3b8', marginBottom: 10,
    }}>
      {children}
    </div>
  );
}

function ToggleOpt({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        flex: 1, padding: '9px 12px',
        border: `2px solid ${active ? '#8b5cf6' : '#e2e8f0'}`,
        borderRadius: 12,
        background: active ? '#ede9fe' : 'white',
        fontSize: 13, fontWeight: 600,
        color: active ? '#6d28d9' : '#64748b',
        cursor: 'pointer', fontFamily: 'inherit',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
      }}
    >
      {children}
    </button>
  );
}
