import { useTranslation } from 'react-i18next';

export function ContactPage() {
  const { t } = useTranslation();

  const links = [
    { icon: '◆', label: 'GitHub', href: '#' },
    { icon: '◆', label: 'Email', href: '#' },
    { icon: '◆', label: 'Twitter', href: '#' },
  ];

  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <div className="flex flex-col items-center">
        {/* Title */}
        <h1 className="mb-2 text-5xl font-bold tracking-wide md:text-6xl">
          <span className="bg-linear-to-r from-gold-200 via-gold-400 to-gold-200 bg-clip-text text-transparent">
            {t('contact.title')}
          </span>
        </h1>

        <p className="mb-10 text-lg text-gold-400/70">{t('contact.description')}</p>

        {/* Contact links */}
        <div className="flex flex-col items-center gap-4">
          {links.map((link, index) => (
            <div
              key={link.label}
              className="group flex items-center gap-4 rounded-lg border border-gold-500/20 bg-dark-800/40 px-8 py-4 backdrop-blur-sm transition-all hover:border-gold-500/40 hover:bg-dark-700/40"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <span className="text-gold-500 transition-transform group-hover:scale-125">
                {link.icon}
              </span>
              <span className="text-lg text-gold-200">{link.label}</span>
              <span className="ml-4 text-gold-500/50 transition-transform group-hover:translate-x-1">
                →
              </span>
            </div>
          ))}
        </div>

        {/* Decorative element */}
        <div className="mt-12 flex items-center gap-2">
          <div className="h-px w-12 bg-linear-to-r from-transparent to-gold-500/50" />
          <span className="text-gold-500/50">●</span>
          <div className="h-px w-12 bg-linear-to-l from-transparent to-gold-500/50" />
        </div>
      </div>
    </div>
  );
}
