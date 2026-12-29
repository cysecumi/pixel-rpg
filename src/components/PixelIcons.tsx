import type { IngredientId, RelicId } from '../game/types';

export function IngredientIcon({ id, size = 28 }: { id: IngredientId; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="shrink-0"
    >
      {id === 'sunberry' && (
        <>
          <rect x="6" y="1" width="4" height="2" fill="#2d6e3a" />
          <rect x="4" y="2" width="3" height="2" fill="#469e52" />
          <rect x="9" y="2" width="3" height="2" fill="#469e52" />
          <rect x="4" y="4" width="8" height="9" fill="#7d2018" />
          <rect x="3" y="5" width="10" height="6" fill="#7d2018" />
          <rect x="5" y="4" width="6" height="8" fill="#d9483b" />
          <rect x="4" y="5" width="8" height="5" fill="#d9483b" />
          <rect x="5" y="5" width="3" height="3" fill="#ff9e82" />
          <rect x="6" y="5" width="1" height="1" fill="#fff2eb" />
          <rect x="9" y="8" width="1" height="1" fill="#ffd866" />
          <rect x="6" y="10" width="1" height="1" fill="#ffd866" />
        </>
      )}
      {id === 'moonleaf' && (
        <>
          <rect x="6" y="1" width="5" height="2" fill="#194d34" />
          <rect x="4" y="3" width="8" height="9" fill="#194d34" />
          <rect x="3" y="5" width="10" height="6" fill="#194d34" />
          <rect x="6" y="2" width="4" height="2" fill="#329666" />
          <rect x="5" y="4" width="6" height="7" fill="#329666" />
          <rect x="4" y="5" width="8" height="5" fill="#329666" />
          <rect x="5" y="4" width="3" height="5" fill="#7ce3ab" />
          <rect x="7" y="4" width="1" height="7" fill="#194d34" />
          <rect x="7" y="11" width="2" height="3" fill="#205e3f" />
        </>
      )}
      {id === 'wild_honey' && (
        <>
          <rect x="5" y="2" width="6" height="2" fill="#633b09" />
          <rect x="4" y="4" width="8" height="9" fill="#7d4d0c" />
          <rect x="3" y="5" width="10" height="6" fill="#7d4d0c" />
          <rect x="5" y="4" width="6" height="8" fill="#e59a24" />
          <rect x="4" y="5" width="8" height="6" fill="#e59a24" />
          <rect x="5" y="5" width="4" height="3" fill="#ffd866" />
          <rect x="6" y="5" width="2" height="1" fill="#fff6cc" />
          <rect x="6" y="2" width="4" height="1" fill="#f0c878" />
          <rect x="5" y="9" width="2" height="2" fill="#bd7411" />
          <rect x="9" y="8" width="2" height="2" fill="#bd7411" />
        </>
      )}
      {id === 'river_crystal' && (
        <>
          <rect x="6" y="1" width="4" height="2" fill="#174469" />
          <rect x="4" y="3" width="8" height="9" fill="#174469" />
          <rect x="3" y="6" width="10" height="4" fill="#174469" />
          <rect x="6" y="12" width="4" height="2" fill="#174469" />
          <rect x="6" y="2" width="4" height="11" fill="#398bc4" />
          <rect x="4" y="5" width="8" height="6" fill="#398bc4" />
          <rect x="5" y="4" width="3" height="6" fill="#8cd8ff" />
          <rect x="6" y="3" width="2" height="3" fill="#e0f7ff" />
          <rect x="9" y="8" width="2" height="3" fill="#236596" />
        </>
      )}
      {id === 'ember_spice' && (
        <>
          <rect x="7" y="1" width="3" height="3" fill="#6e2d08" />
          <rect x="5" y="3" width="7" height="9" fill="#6e2d08" />
          <rect x="3" y="6" width="10" height="5" fill="#6e2d08" />
          <rect x="7" y="2" width="2" height="2" fill="#ffb36b" />
          <rect x="5" y="4" width="6" height="8" fill="#d96926" />
          <rect x="4" y="6" width="8" height="5" fill="#d96926" />
          <rect x="5" y="5" width="3" height="4" fill="#ffb36b" />
          <rect x="6" y="6" width="2" height="2" fill="#ffe699" />
          <rect x="8" y="9" width="2" height="2" fill="#a8430f" />
        </>
      )}
      {id === 'star_blossom' && (
        <>
          <rect x="6" y="1" width="4" height="4" fill="#41236b" />
          <rect x="6" y="11" width="4" height="4" fill="#41236b" />
          <rect x="1" y="6" width="4" height="4" fill="#41236b" />
          <rect x="11" y="6" width="4" height="4" fill="#41236b" />
          <rect x="4" y="4" width="8" height="8" fill="#41236b" />
          <rect x="6" y="2" width="4" height="12" fill="#8958c9" />
          <rect x="2" y="6" width="12" height="4" fill="#8958c9" />
          <rect x="5" y="5" width="6" height="6" fill="#b485f0" />
          <rect x="6" y="6" width="4" height="4" fill="#ffd866" />
          <rect x="7" y="7" width="2" height="2" fill="#fffbe0" />
        </>
      )}
    </svg>
  );
}

export function RelicIcon({ id, size = 24 }: { id: RelicId; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
      {id === 'brass_hourglass' ? (
        <>
          <rect x="3" y="1" width="10" height="2" fill="#6b4312" />
          <rect x="3" y="13" width="10" height="2" fill="#6b4312" />
          <rect x="4" y="2" width="8" height="1" fill="#f5c049" />
          <rect x="4" y="13" width="8" height="1" fill="#f5c049" />
          <rect x="4" y="3" width="8" height="3" fill="#c7eef5" />
          <rect x="6" y="6" width="4" height="4" fill="#c7eef5" />
          <rect x="4" y="10" width="8" height="3" fill="#c7eef5" />
          <rect x="5" y="4" width="6" height="2" fill="#e59a24" />
          <rect x="7" y="6" width="2" height="4" fill="#f5c049" />
          <rect x="5" y="11" width="6" height="2" fill="#e59a24" />
        </>
      ) : (
        <>
          <rect x="6" y="1" width="4" height="3" fill="#5c3919" />
          <rect x="7" y="4" width="2" height="6" fill="#8f5c2d" />
          <rect x="4" y="8" width="8" height="6" fill="#3a404a" />
          <rect x="5" y="9" width="6" height="4" fill="#d9e4f0" />
          <rect x="6" y="10" width="4" height="2" fill="#ffd866" />
        </>
      )}
    </svg>
  );
}

export function StarIcon({ filled, size = 16 }: { filled: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="7" y="1" width="2" height="3" fill="#3d2a1f" />
      <rect x="2" y="5" width="12" height="3" fill="#3d2a1f" />
      <rect x="4" y="8" width="8" height="3" fill="#3d2a1f" />
      <rect x="3" y="11" width="4" height="3" fill="#3d2a1f" />
      <rect x="9" y="11" width="4" height="3" fill="#3d2a1f" />
      <rect x="7" y="2" width="2" height="10" fill={filled ? '#f5b731' : '#b8ad98'} />
      <rect x="3" y="6" width="10" height="2" fill={filled ? '#f5b731' : '#b8ad98'} />
      <rect x="5" y="8" width="6" height="3" fill={filled ? '#f5b731' : '#b8ad98'} />
      <rect x="4" y="11" width="3" height="2" fill={filled ? '#f5b731' : '#b8ad98'} />
      <rect x="9" y="11" width="3" height="2" fill={filled ? '#f5b731' : '#b8ad98'} />
      {filled && <rect x="6" y="4" width="2" height="2" fill="#fff4bf" />}
    </svg>
  );
}

export function CoinIcon({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="5" y="1" width="6" height="14" fill="#4f2f08" />
      <rect x="3" y="2" width="10" height="12" fill="#4f2f08" />
      <rect x="2" y="4" width="12" height="8" fill="#4f2f08" />
      <rect x="5" y="2" width="6" height="12" fill="#d99416" />
      <rect x="3" y="4" width="10" height="8" fill="#d99416" />
      <rect x="4" y="3" width="8" height="10" fill="#f5c049" />
      <rect x="5" y="3" width="4" height="3" fill="#ffe899" />
      <rect x="5" y="4" width="2" height="2" fill="#fff9db" />
      <rect x="7" y="5" width="2" height="6" fill="#9c620a" />
      <rect x="6" y="6" width="1" height="1" fill="#9c620a" />
      <rect x="8" y="10" width="2" height="1" fill="#9c620a" />
    </svg>
  );
}
