import { useTranslation } from 'react-i18next';

export function AboutPage() {
  const { t } = useTranslation();

  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <div className="relative max-w-2xl px-8">
        {/* Decorative corner brackets */}
        <div className="absolute -left-4 -top-4 h-8 w-8 border-l-2 border-t-2 border-gold-500/50" />
        <div className="absolute -right-4 -top-4 h-8 w-8 border-r-2 border-t-2 border-gold-500/50" />
        <div className="absolute -bottom-4 -left-4 h-8 w-8 border-b-2 border-l-2 border-gold-500/50" />
        <div className="absolute -bottom-4 -right-4 h-8 w-8 border-b-2 border-r-2 border-gold-500/50" />

        {/* Content */}
        <div className="flex flex-col items-center text-center">
          <h1 className="mb-6 text-5xl font-bold tracking-wide md:text-6xl">
            <span className="bg-gradient-to-r from-gold-200 via-gold-400 to-gold-200 bg-clip-text text-transparent">
              {t('about.title')}
            </span>
          </h1>

          <div className="mb-6 h-px w-24 bg-gradient-to-r from-transparent via-gold-500 to-transparent" />

          <p className="text-xl text-gold-300/90">
            {t('about.description')}
          </p>

          {/* Skills/tags placeholder */}
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {['React', 'Three.js', 'TypeScript', 'WebGL'].map((skill) => (
              <span
                key={skill}
                className="rounded-full border border-gold-500/30 bg-dark-800/50 px-4 py-1.5 text-sm text-gold-400"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
