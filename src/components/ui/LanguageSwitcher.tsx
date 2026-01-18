import { changeLanguage, getCurrentLanguage } from '../../i18n';

export function LanguageSwitcher() {
  const currentLang = getCurrentLanguage();

  const toggleLanguage = () => {
    const newLang = currentLang === 'en' ? 'zh' : 'en';
    changeLanguage(newLang);
  };

  return (
    <button
      onClick={toggleLanguage}
      className="fixed top-4 left-4 z-50 flex items-center gap-2 rounded-lg border border-gold-500/30 bg-dark-800/80 px-3 py-2 text-sm text-gold-300 backdrop-blur-sm transition-all hover:border-gold-500/50 hover:bg-dark-700/80"
    >
      <span className="text-lg">{currentLang === 'en' ? '🇺🇸' : '🇨🇳'}</span>
      <span>{currentLang === 'en' ? 'EN' : '中文'}</span>
    </button>
  );
}
