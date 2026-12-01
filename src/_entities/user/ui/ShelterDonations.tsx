import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Copy, ExternalLink, HandCoins } from 'lucide-react';
import { Button, Card, toast } from '_shared';
import { hasDonations, PublicUser } from '../model';

const groupIban = (iban: string) => iban.replace(/(.{4})/g, '$1 ').trim();

// A verified shelter's own donation details (IBAN + link), set by the
// shelter. Money goes straight to the shelter; Udomi me isn't involved.
export const ShelterDonations = ({
  user,
  name,
}: {
  user: PublicUser;
  name: string;
}) => {
  const { t } = useTranslation();
  const [copied, setCopied] = React.useState(false);
  if (!hasDonations(user)) return null;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(user.shelter_iban ?? '');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(t('donate.copyFailed'));
    }
  };
  return (
    <Card id='doniraj' className='scroll-mt-24 p-5 sm:p-6'>
      <h2 className='flex items-center gap-2 text-lg font-bold'>
        <HandCoins className='h-5 w-5 text-primary' />
        {t('donate.title', { name })}
      </h2>
      <p className='mt-1 text-sm text-muted-foreground'>{t('donate.hint')}</p>
      <div className='mt-4 flex flex-col gap-3'>
        {user.shelter_iban && (
          <div className='rounded-lg bg-muted p-3'>
            <p className='text-xs text-muted-foreground'>
              {t('donate.recipient')}
            </p>
            <p className='font-semibold'>{user.shelter_name}</p>
            <p className='mt-2 text-xs text-muted-foreground'>IBAN</p>
            <div className='flex flex-wrap items-center gap-2'>
              <p className='break-all font-mono text-sm font-semibold sm:text-base'>
                {groupIban(user.shelter_iban)}
              </p>
              <Button
                size='sm'
                variant='outline'
                onClick={copy}
                aria-label={t('donate.copy')}
              >
                {copied ? <Check /> : <Copy />}
                {copied ? t('donate.copied') : t('donate.copy')}
              </Button>
            </div>
          </div>
        )}
        {user.shelter_donation_url && (
          <Button asChild className='self-start'>
            <a
              href={user.shelter_donation_url}
              target='_blank'
              rel='noopener noreferrer nofollow'
            >
              <ExternalLink /> {t('donate.online')}
            </a>
          </Button>
        )}
      </div>
    </Card>
  );
};
