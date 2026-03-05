import { BuildingTray } from '../components/city-builder/BuildingTray';
import { PeoplePanel } from '../components/city-builder/PeoplePanel';
import { useCityBuilderScene } from '../components/city-builder/useCityBuilderScene';

export function CityBuilder() {
  const { mountRef, placeLabel, startPlacingBuilding, startPlacingPerson } =
    useCityBuilderScene();

  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden', position: 'relative' }}>
      <style>{`
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { overflow: hidden; background: #dce9f5; font-family: 'Segoe UI', sans-serif; }

        .city-building-btn {
          transition: border-color 0.15s ease, background 0.15s ease, transform 0.15s ease;
        }
        .city-building-btn:hover {
          border-color: #6ee7b7 !important;
          background: #f0fdf4 !important;
          transform: translateX(-4px);
        }
        .city-fab--green:hover { background: #059669 !important; }
        .city-fab--purple:hover { background: #7c3aed !important; }
        .city-hair-card:hover:not(.active) {
          border-color: #c4b5fd !important;
          background: #faf5ff !important;
          color: #6d28d9 !important;
        }
      `}</style>

      {/* Three.js canvas mount */}
      <div ref={mountRef} style={{ width: '100%', height: '100%' }} />

      {/* Building tray (bottom-right) */}
      <BuildingTray onSelectBuilding={startPlacingBuilding} />

      {/* People panel (bottom-left FAB + sheet) */}
      <PeoplePanel onPlacePerson={startPlacingPerson} />

      {/* Placement label */}
      {placeLabel && (
        <div style={{
          position: 'fixed',
          bottom: 108,
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(0,0,0,0.65)',
          backdropFilter: 'blur(8px)',
          color: 'white',
          fontSize: 13,
          fontWeight: 600,
          padding: '8px 20px',
          borderRadius: 20,
          pointerEvents: 'none',
          whiteSpace: 'nowrap',
          fontFamily: "'Segoe UI', sans-serif",
          zIndex: 30,
        }}>
          {placeLabel}
        </div>
      )}
    </div>
  );
}
