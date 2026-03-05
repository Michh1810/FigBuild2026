import { useState } from 'react';
import type { BuildingType } from './types';

interface BuildingTrayProps {
  onSelectBuilding: (type: BuildingType) => void;
}

const BUILDINGS: { type: BuildingType; icon: string; label: string; bg: string }[] = [
  { type: 'office', icon: '🏢', label: 'Office', bg: '#dbeafe' },
  { type: 'school', icon: '🏫', label: 'School', bg: '#fef3c7' },
  { type: 'home',   icon: '🏠', label: 'Home',   bg: '#fce7f3' },
];

export function BuildingTray({ onSelectBuilding }: BuildingTrayProps) {
  const [open, setOpen] = useState(false);

  return (
    <div style={{
      position: 'fixed', bottom: 32, right: 32,
      display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 12,
      zIndex: 10,
    }}>
      {/* Building buttons tray */}
      <div style={{
        display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end',
        transformOrigin: 'bottom right',
        transition: 'transform 0.28s cubic-bezier(0.34,1.56,0.64,1), opacity 0.2s ease',
        transform: open ? 'scale(1) translateY(0)' : 'scale(0.7) translateY(20px)',
        opacity: open ? 1 : 0,
        pointerEvents: open ? 'all' : 'none',
      }}>
        {BUILDINGS.map(({ type, icon, label, bg }) => (
          <button
            key={type}
            className="city-building-btn"
            onClick={() => { onSelectBuilding(type); setOpen(false); }}
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              background: 'white', border: '2px solid #e2e8f0', borderRadius: 14,
              padding: '10px 18px 10px 12px', cursor: 'pointer',
              fontSize: 14, fontWeight: 600, color: '#334155',
              boxShadow: '0 4px 16px rgba(0,0,0,0.1)', whiteSpace: 'nowrap',
              fontFamily: 'inherit',
            }}
          >
            <div style={{
              width: 36, height: 36, borderRadius: 8,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 20, background: bg,
            }}>
              {icon}
            </div>
            {label}
          </button>
        ))}
      </div>

      {/* FAB */}
      <button
        className="city-fab city-fab--green"
        onClick={() => setOpen((o) => !o)}
        style={{
          width: 58, height: 58, borderRadius: '50%',
          background: '#10b981', border: 'none', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 6px 24px rgba(16,185,129,0.45)',
        }}
      >
        <svg
          width="24" height="24" viewBox="0 0 24 24"
          fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round"
          style={{
            transition: 'transform 0.25s cubic-bezier(0.34,1.56,0.64,1)',
            transform: open ? 'rotate(45deg)' : 'none',
          }}
        >
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      </button>
    </div>
  );
}
