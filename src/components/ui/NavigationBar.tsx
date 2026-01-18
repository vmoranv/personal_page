import { useTranslation } from 'react-i18next';
import { useNavigation } from '../../hooks/useNavigation';

export function NavigationBar() {
  const { t } = useTranslation();
  const { currentPage, pages, navigateTo } = useNavigation();

  return (
    <nav className="fixed top-4 left-1/2 z-40 -translate-x-1/2">
      <div className="flex items-center gap-1 rounded-full border border-gold-500/30 bg-dark-800/80 p-1 backdrop-blur-sm">
        {pages.map((page) => (
          <button
            key={page.id}
            onClick={() => navigateTo(page.id)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
              currentPage === page.id
                ? 'bg-gold-500 text-dark-900'
                : 'text-gold-300 hover:bg-dark-700 hover:text-gold-200'
            }`}
          >
            {t(`nav.${page.id}`)}
          </button>
        ))}
      </div>
    </nav>
  );
}
