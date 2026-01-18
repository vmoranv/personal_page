import { useTranslation } from 'react-i18next';
import { HUDContainer, CornerBrackets, TechCircle, DataStream } from '../components/ui/HUD';

export function HomePage() {
  const { t } = useTranslation();

  return (
    <HUDContainer className="flex flex-col items-center justify-center">
      {/* Background Elements */}
      <CornerBrackets />
      <DataStream side="left" />
      <DataStream side="right" />

      {/* Central Content */}
      <div className="relative z-10 flex flex-col items-center w-full max-w-4xl px-4">
        {/* Rotating Tech Circle Background - Increased opacity and size for impact */}
        <div className="absolute left-1/2 top-1/2 -z-10 h-200 w-200 -translate-x-1/2 -translate-y-1/2 opacity-30 pointer-events-none">
          <TechCircle className="h-full w-full" />
        </div>

        {/* Main Title Block */}
        <div className="relative mb-16 text-center w-full">
          <div className="mb-4 flex items-center justify-center gap-4 text-xs font-tech-mono tracking-[0.5em] text-gold-500/80">
            <span className="animate-pulse">SYS.INIT</span>
            <span className="h-px w-24 bg-linear-to-r from-transparent via-gold-500/50 to-transparent" />
            <span>V.2.0.4</span>
          </div>
          
          <h1 className="relative font-cod22 text-6xl font-black tracking-tight text-transparent md:text-7xl leading-[0.85] select-none uppercase">
            {/* Main solid text layer - COD22 ultra-heavy style */}
            <span className="relative z-10 bg-linear-to-b from-gold-200 via-gold-400 to-gold-700 bg-clip-text drop-shadow-[0_6px_12px_rgba(0,0,0,0.95)]">
              {t('home.title')}
            </span>

            {/* Tight glitch offset 1 - red channel */}
            <span className="absolute inset-0 text-gold-100 opacity-30" aria-hidden="true" style={{ transform: 'translate(2px, -1px)', clipPath: 'polygon(0 0, 100% 0, 100% 35%, 0 35%)' }}>
              {t('home.title')}
            </span>

            {/* Tight glitch offset 2 - cyan channel */}
            <span className="absolute inset-0 text-amber-glow opacity-25" aria-hidden="true" style={{ transform: 'translate(-2px, 1px)', clipPath: 'polygon(0 70%, 100% 70%, 100% 100%, 0 100%)' }}>
              {t('home.title')}
            </span>
          </h1>

          <div className="mt-6 flex items-center justify-center gap-3">
            {/* COD-style angular brackets */}
            <div className="flex items-center gap-1">
              <div className="h-px w-8 bg-gold-500" />
              <div className="h-2 w-2 rotate-45 border-r border-t border-gold-500" />
            </div>

            <div className="relative">
              <p className="font-tech-mono text-xs tracking-[0.3em] text-gold-400 uppercase md:text-sm px-4 py-1.5 relative z-10 font-bold">
                {t('home.subtitle')}
              </p>
              {/* COD-style corner accents */}
              <div className="absolute top-0 left-0 h-1.5 w-1.5 border-l border-t border-gold-500/70" />
              <div className="absolute top-0 right-0 h-1.5 w-1.5 border-r border-t border-gold-500/70" />
              <div className="absolute bottom-0 left-0 h-1.5 w-1.5 border-l border-b border-gold-500/70" />
              <div className="absolute bottom-0 right-0 h-1.5 w-1.5 border-r border-b border-gold-500/70" />
            </div>

            <div className="flex items-center gap-1">
              <div className="h-2 w-2 rotate-45 border-l border-b border-gold-500" />
              <div className="h-px w-8 bg-gold-500" />
            </div>
          </div>
        </div>

        {/* Status Panel - COD tactical HUD style */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 w-full max-w-3xl mb-12">
           {/* Left Panel - Diagonal cut corners */}
           <div className="relative bg-dark-900/80 backdrop-blur-sm group">
              {/* Diagonal cut top-left corner */}
              <div className="absolute top-0 left-0 w-3 h-3 bg-dark-900" style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }} />

              {/* Border frame */}
              <div className="absolute inset-0 border border-gold-500/30 group-hover:border-gold-500/50 transition-colors" style={{ clipPath: 'polygon(12px 0, 100% 0, 100% 100%, 0 100%, 0 12px)' }} />

              {/* Accent line */}
              <div className="absolute top-0 left-0 w-12 h-px bg-gold-500 group-hover:w-20 transition-all" />
              <div className="absolute top-0 left-0 w-px h-12 bg-gold-500 group-hover:h-20 transition-all" />

              <div className="p-3 pt-4 pl-4" style={{ clipPath: 'polygon(12px 0, 100% 0, 100% 100%, 0 100%, 0 12px)' }}>
                <div className="mb-2 text-[9px] font-tech-mono text-gold-500/60 tracking-[0.2em] flex items-center gap-2">
                  <span className="inline-block w-1 h-1 bg-gold-500 animate-pulse" />
                  SYS DIAGNOSTICS
                </div>
                <div className="flex flex-col gap-0.5 font-tech-secondary text-xs">
                  <div className="flex justify-between items-center py-0.5">
                    <span className="text-gold-400/60">CORE</span>
                    <span className="text-gold-300 font-mono">STABLE</span>
                  </div>
                  <div className="flex justify-between items-center py-0.5">
                    <span className="text-gold-400/60">MEMORY</span>
                    <span className="text-gold-300 font-mono">OPTIMAL</span>
                  </div>
                </div>
              </div>
           </div>

           {/* Center Panel - Double border tactical style */}
           <div className="relative bg-dark-900/90 backdrop-blur-md flex flex-col items-center justify-center p-4">
              {/* Outer border */}
              <div className="absolute inset-0 border-2 border-gold-500/40" />
              {/* Inner border with gap */}
              <div className="absolute inset-1 border border-gold-500/20" />

              {/* Corner brackets */}
              <div className="absolute top-0 left-0 w-4 h-4 border-l-2 border-t-2 border-gold-500" />
              <div className="absolute top-0 right-0 w-4 h-4 border-r-2 border-t-2 border-gold-500" />
              <div className="absolute bottom-0 left-0 w-4 h-4 border-l-2 border-b-2 border-gold-500" />
              <div className="absolute bottom-0 right-0 w-4 h-4 border-r-2 border-b-2 border-gold-500" />

              <div className="text-[9px] font-tech-mono text-gold-500/70 mb-1 tracking-[0.2em]">STATUS</div>
              <div className="text-2xl font-tech font-black text-gold-400 animate-pulse tracking-wider">ONLINE</div>
              <div className="mt-1 text-[8px] text-gold-500/50 font-mono">[ OPERATIONAL ]</div>
           </div>

           {/* Right Panel - Diagonal cut bottom-right corner */}
           <div className="relative bg-dark-900/80 backdrop-blur-sm group">
              {/* Diagonal cut bottom-right corner */}
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-dark-900" style={{ clipPath: 'polygon(100% 0, 100% 100%, 0 100%)' }} />

              {/* Border frame */}
              <div className="absolute inset-0 border border-gold-500/30 group-hover:border-gold-500/50 transition-colors" style={{ clipPath: 'polygon(0 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%)' }} />

              {/* Accent line */}
              <div className="absolute bottom-0 right-0 w-12 h-px bg-gold-500 group-hover:w-20 transition-all" />
              <div className="absolute bottom-0 right-0 w-px h-12 bg-gold-500 group-hover:h-20 transition-all" />

              <div className="p-3 pb-4 pr-4 text-right" style={{ clipPath: 'polygon(0 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%)' }}>
                <div className="mb-2 text-[9px] font-tech-mono text-gold-500/60 tracking-[0.2em] flex items-center justify-end gap-2">
                  MODULES
                  <span className="inline-block w-1 h-1 bg-gold-500 animate-pulse" />
                </div>
                <div className="flex flex-col gap-0.5 items-end font-tech-secondary text-xs">
                  <div className="flex justify-between items-center py-0.5 w-full">
                    <span className="text-gold-400/60">VISUAL</span>
                    <span className="text-gold-300 font-mono">ACTIVE</span>
                  </div>
                  <div className="flex justify-between items-center py-0.5 w-full">
                    <span className="text-gold-400/60">AUDIO</span>
                    <span className="text-gold-700 font-mono">STANDBY</span>
                  </div>
                </div>
              </div>
           </div>
        </div>


      </div>
    </HUDContainer>
  );
}
