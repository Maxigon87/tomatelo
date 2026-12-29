export function PixelVesselSprite({ vessel = 'Vaso', variant = 'drink' }) {
  // Mini sprite pixel art 16x16 según el recipiente y variante ('drink' | 'shower' | 'bonk')
  const isShower = variant === 'shower';
  const isBonk = variant === 'bonk';

  const containerPosClass = isShower
    ? 'left-1/2 -translate-x-1/2 -top-9'
    : '-right-5 top-3';

  const svgAnimClass = isShower
    ? 'vessel-shower-anim'
    : isBonk
    ? 'vessel-bonk-anim'
    : 'vessel-tilt-anim';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute z-30 w-10 h-10 flex items-center justify-center ${containerPosClass}`}
    >
      {variant === 'drink' && (
        <>
          <span className="drink-drop-1 absolute left-0 top-4 w-2 h-2 bg-[#8AEBFF] border border-[#083344] inline-block" />
          <span className="drink-drop-2 absolute left-1 top-5 w-1.5 h-1.5 bg-[#22D3EE] border border-[#083344] inline-block" />
          <span className="pet-particle-float absolute -top-3 -left-2 font-pixel text-[8px] text-[#8AEBFF] drop-shadow-[0_1px_0_#0A0E13] whitespace-nowrap">
            ¡GLUP!
          </span>
        </>
      )}

      {isShower && (
        <>
          <span className="shower-drop-anim absolute top-7 left-2 w-1.5 h-2.5 bg-[#8AEBFF] border border-[#083344] inline-block" />
          <span
            className="shower-drop-anim absolute top-7 left-5 w-1.5 h-2.5 bg-[#22D3EE] border border-[#083344] inline-block"
            style={{ animationDelay: '160ms' }}
          />
          <span
            className="shower-drop-anim absolute top-7 left-7 w-1.5 h-2 bg-[#E0F7FA] border border-[#083344] inline-block"
            style={{ animationDelay: '280ms' }}
          />
          <span className="pet-particle-float absolute -top-4 left-1/2 -translate-x-1/2 font-pixel text-[10px] text-[#FACC15] drop-shadow-[0_1px_0_#0A0E13] whitespace-nowrap">
            ¡SPLASH!
          </span>
        </>
      )}

      {isBonk && (
        <span className="pet-particle-float absolute -top-4 -left-3 font-pixel text-[10px] text-[#FB7185] drop-shadow-[0_1px_0_#0A0E13] whitespace-nowrap">
          BONK!
        </span>
      )}

      <svg
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        className={`w-8 h-8 pixel-art ${svgAnimClass}`}
      >
        {vessel === 'Botella' ? (
          <>
            {/* Tapita */}
            <rect x="6" y="1" width="4" height="2" fill="#083344" />
            <rect x="6" y="1" width="4" height="1" fill="#0284C7" />
            {/* Cuello */}
            <rect x="6" y="3" width="4" height="2" fill="#083344" />
            <rect x="7" y="3" width="2" height="2" fill="#E0F7FA" />
            {/* Cuerpo de botella */}
            <rect x="4" y="5" width="8" height="10" fill="#083344" />
            <rect x="5" y="6" width="6" height="8" fill="#CFFAFE" />
            {/* Agua interior + etiqueta */}
            <rect x="5" y="8" width="6" height="6" fill="#22D3EE" />
            <rect x="5" y="9" width="6" height="2" fill="#0284C7" />
            {/* Brillo cristal */}
            <rect x="5" y="6" width="1" height="7" fill="#FFFFFF" />
          </>
        ) : vessel === 'Termo' ? (
          <>
            {/* Pico vertedor y tapa oscura */}
            <rect x="6" y="1" width="4" height="1" fill="#38BDF8" />
            <rect x="5" y="2" width="6" height="3" fill="#0A0E13" />
            <rect x="6" y="2" width="4" height="2" fill="#334155" />
            {/* Cuerpo térmico metálico + manija lateral */}
            <rect x="4" y="5" width="8" height="10" fill="#0A0E13" />
            <rect x="12" y="6" width="2" height="6" fill="#0A0E13" />
            <rect x="12" y="7" width="1" height="4" fill="#64748B" />
            <rect x="5" y="5" width="6" height="9" fill="#0EA5E9" />
            <rect x="5" y="5" width="2" height="9" fill="#7DD3FC" />
            <rect x="9" y="5" width="2" height="9" fill="#0369A1" />
            {/* Franja inferior acero */}
            <rect x="5" y="12" width="6" height="2" fill="#CBD5E1" />
          </>
        ) : (
          <>
            {/* Vaso de cristal con agua fresca (Vaso u Otro) */}
            <rect x="3" y="3" width="10" height="12" fill="#083344" />
            <rect x="4" y="4" width="8" height="10" fill="#E0F7FA" />
            {/* Nivel de agua cian */}
            <rect x="4" y="6" width="8" height="8" fill="#22D3EE" />
            <rect x="4" y="6" width="8" height="1" fill="#8AEBFF" />
            <rect x="9" y="7" width="3" height="7" fill="#06B6D4" />
            {/* Reflejo vertical */}
            <rect x="5" y="5" width="1" height="8" fill="#FFFFFF" />
            {vessel === 'Otro' && (
              <>
                {/* Sorbete pixelado alegre para "+ Otro" */}
                <rect x="9" y="1" width="2" height="5" fill="#FB7185" />
                <rect x="10" y="1" width="3" height="2" fill="#FB7185" />
              </>
            )}
          </>
        )}
      </svg>
    </div>
  );
}
