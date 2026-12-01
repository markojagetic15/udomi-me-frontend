import { useTranslation } from 'react-i18next';

// Screen-reader name of the ✕ button in dialogs and sheets.
export const CloseLabel = () => {
  const { t } = useTranslation();
  return <span className='sr-only'>{t('common.close')}</span>;
};
