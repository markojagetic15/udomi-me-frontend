import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Home } from 'lucide-react';
import { useGlobalContext } from '_app';
import { isVerifiedShelter } from '_entities/user';
import { Button, PageHeader } from '_shared';
import { ListingBrowser } from '_widgets';

// Shelters looking for temporary homes (privremeni smještaj). Only verified
// shelters can post here, so the button shows for them alone.
export const Foster = () => {
  const { t } = useTranslation();
  const { user, isAdmin } = useGlobalContext();
  return (
    <div className='container py-8 sm:py-10'>
      <PageHeader
        title={t('foster.title')}
        description={t('foster.subtitle')}
        actions={
          (isAdmin || isVerifiedShelter(user)) && (
            <Button asChild>
              <Link to='/create-listing?type=foster'>
                <Home /> {t('foster.post')}
              </Link>
            </Button>
          )
        }
      />
      <div className='mb-6 rounded-xl border bg-secondary/40 p-4 text-sm text-muted-foreground'>
        {t('foster.explainer')}
      </div>
      <ListingBrowser type='foster' variant='adoption' />
    </div>
  );
};
