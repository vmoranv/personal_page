import { useTranslation } from 'react-i18next';

export function ProjectsPage() {
  const { t } = useTranslation();

  // Placeholder projects - these would come from settings.json or CMS
  const projects = [
    { id: 1, name: 'Holographic Core', status: 'active' },
    { id: 2, name: 'Gesture UI', status: 'active' },
    { id: 3, name: 'Neural Network', status: 'pending' },
  ];

  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
      <div className="flex flex-col items-center">
        {/* Title */}
        <h1 className="mb-2 text-5xl font-bold tracking-wide md:text-6xl">
          <span className="bg-linear-to-r from-gold-200 via-gold-400 to-gold-200 bg-clip-text text-transparent">
            {t('projects.title')}
          </span>
        </h1>

        <p className="mb-10 text-lg text-gold-400/70">{t('projects.description')}</p>

        {/* Project cards grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {projects.map((project, index) => (
            <div
              key={project.id}
              className="group relative overflow-hidden rounded-lg border border-gold-500/20 bg-dark-800/40 p-6 backdrop-blur-sm"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Glow effect */}
              <div className="absolute inset-0 bg-linear-to-br from-gold-500/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />

              {/* Status indicator */}
              <div className="mb-3 flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${
                    project.status === 'active' ? 'bg-gold-500 animate-pulse' : 'bg-gold-700'
                  }`}
                />
                <span className="text-xs uppercase tracking-wider text-gold-500/60">
                  {project.status}
                </span>
              </div>

              {/* Project name */}
              <h3 className="text-lg font-medium text-gold-200">{project.name}</h3>

              {/* Decorative line */}
              <div className="mt-4 h-px w-full bg-linear-to-r from-gold-500/30 to-transparent" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
