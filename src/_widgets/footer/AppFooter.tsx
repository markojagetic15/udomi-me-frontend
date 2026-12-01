import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Coffee, Monitor, Moon, Sun } from 'lucide-react';
import { useGlobalContext } from '_app';
import { Button, Logo, cn, useTheme, type Theme } from '_shared';

// "Buy me a coffee" donations (e.g. https://revolut.me/<username>). The button
// is hidden while this is empty.
const DONATE_URL = 'https://revolut.me/markogpyy';

const FooterLink = ({
  to,
  children,
}: {
  to: string;
  children: React.ReactNode;
}) => (
  <Link
    to={to}
    className='text-sm text-muted-foreground transition-colors hover:text-foreground'
  >
    {children}
  </Link>
);

const THEMES: { value: Theme; icon: typeof Sun; label: string }[] = [
  { value: 'light', icon: Sun, label: 'footer.themeLight' },
  { value: 'dark', icon: Moon, label: 'footer.themeDark' },
  { value: 'system', icon: Monitor, label: 'footer.themeSystem' },
];

const ThemeSwitcher = () => {
  const { t } = useTranslation();
  const { theme, setTheme } = useTheme();
  return (
    <div
      role='radiogroup'
      aria-label={t('footer.theme')}
      className='inline-flex items-center gap-0.5 self-start rounded-full border bg-background p-0.5'
    >
      {THEMES.map(({ value, icon: Icon, label }) => (
        <button
          key={value}
          type='button'
          role='radio'
          aria-checked={theme === value}
          aria-label={t(label)}
          title={t(label)}
          onClick={() => {
            setTheme(value);
          }}
          className={cn(
            'flex h-7 w-7 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            theme === value
              ? 'bg-secondary text-foreground'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <Icon className='h-4 w-4' />
        </button>
      ))}
    </div>
  );
};

export const AppFooter = () => {
  const { t } = useTranslation();
  const { isLoggedIn } = useGlobalContext();
  return (
    <footer className='mt-16 border-t bg-card'>
      <div className='container grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4'>
        <div className='flex flex-col gap-3'>
          <Logo />
          <p className='max-w-xs text-sm text-muted-foreground'>
            {t('footer.tagline')}
          </p>
          {DONATE_URL && (
            <div className='mt-2 flex flex-col items-start gap-2'>
              <p className='max-w-xs text-xs text-muted-foreground'>
                {t('footer.coffeeHint')}
              </p>
              <Button variant='outline' size='sm' asChild>
                <a href={DONATE_URL} target='_blank' rel='noopener noreferrer'>
                  <Coffee /> {t('footer.coffee')}
                </a>
              </Button>
            </div>
          )}
        </div>
        <div className='flex flex-col gap-2.5'>
          <h3 className='font-display font-bold'>{t('footer.explore')}</h3>
          <FooterLink to='/browse'>{t('nav.adopt')}</FooterLink>
          <FooterLink to='/foster'>{t('nav.foster')}</FooterLink>
          <FooterLink to='/lost-found'>{t('nav.lostFound')}</FooterLink>
          <FooterLink to='/stories'>{t('nav.stories')}</FooterLink>
          <FooterLink to='/safe-adoption'>{t('safety.navTitle')}</FooterLink>
          <FooterLink to='/browse?shelter_only=1'>
            {t('footer.shelters')}
          </FooterLink>
        </div>
        <div className='flex flex-col gap-2.5'>
          <h3 className='font-display font-bold'>{t('footer.account')}</h3>
          <FooterLink to='/create-listing'>{t('nav.createListing')}</FooterLink>
          {isLoggedIn ? (
            <>
              <FooterLink to='/profile'>{t('nav.myListings')}</FooterLink>
              <FooterLink to='/messages'>{t('nav.messages')}</FooterLink>
            </>
          ) : (
            <>
              <FooterLink to='/login'>{t('nav.login')}</FooterLink>
              <FooterLink to='/register'>{t('nav.register')}</FooterLink>
            </>
          )}
        </div>
        <div className='flex flex-col gap-2.5'>
          <h3 className='font-display font-bold'>{t('footer.legal')}</h3>
          <FooterLink to='/privacy'>{t('footer.privacy')}</FooterLink>
          <FooterLink to='/terms'>{t('footer.terms')}</FooterLink>
        </div>
      </div>
      <div className='border-t'>
        <div className='container flex flex-col gap-3 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between'>
          <p>
            © {new Date().getFullYear()} Udomi me. {t('footer.rights')}
          </p>
          <div className='flex items-center gap-4'>
            <p>{t('footer.madeWith')}</p>
            <ThemeSwitcher />
          </div>
        </div>
      </div>
    </footer>
  );
};
