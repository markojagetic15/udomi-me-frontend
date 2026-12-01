import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { MessageCircle, ShieldCheck } from 'lucide-react';
import { useGlobalContext } from '_app';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  RadioCard,
  RadioGroup,
  Switch,
  Textarea,
  toast,
} from '_shared';
import { isPetProfile, Listing } from '_entities/listing';
import { AdoptionApplication, useStartConversation } from '_entities/messaging';

type Draft = Omit<AdoptionApplication, 'housing' | 'hours_alone'> & {
  housing: AdoptionApplication['housing'] | '';
  hours_alone: string;
};

const EMPTY: Draft = {
  housing: '',
  has_yard: false,
  renting: false,
  landlord_ok: false,
  has_children: false,
  other_pets: '',
  experience: '',
  hours_alone: '',
};

const SwitchRow = ({
  id,
  label,
  checked,
  onChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) => (
  <div className='flex items-center justify-between gap-4'>
    <Label htmlFor={id} className='font-normal'>
      {label}
    </Label>
    <Switch id={id} checked={checked} onCheckedChange={onChange} />
  </div>
);

// Opens (or continues) the in-app thread with the listing owner. Adoption
// enquiries start with a short questionnaire (required by the backend).
export const ContactOwnerButton = ({
  listing,
  ownerName,
  className,
}: {
  listing: Listing;
  ownerName: string;
  className?: string;
}) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { isLoggedIn } = useGlobalContext();
  const [open, setOpen] = React.useState(false);
  const [body, setBody] = React.useState('');
  const [app, setApp] = React.useState<Draft>(EMPTY);
  const { startConversation, isPending } = useStartConversation({
    onSuccess: (id) => navigate(`/messages/${id}`),
  });
  const isAdoption = isPetProfile(listing.listing_type);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) =>
    setApp((a) => ({ ...a, [k]: v }));

  const hours = Number(app.hours_alone);
  const hoursValid =
    app.hours_alone !== '' &&
    Number.isInteger(hours) &&
    hours >= 0 &&
    hours <= 24;
  const appValid = !isAdoption || (app.housing !== '' && hoursValid);

  const openDialog = () => {
    if (!isLoggedIn) {
      toast(t('contact.loginFirst'));
      navigate(`/login?next=${encodeURIComponent(`/animal/${listing.id}`)}`);
      return;
    }
    setBody(
      t(`contact.template.${listing.listing_type}`, { title: listing.title })
    );
    setOpen(true);
  };

  const submit = () => {
    if (!body.trim() || !appValid) return;
    startConversation({
      listing_id: listing.id,
      body: body.trim(),
      ...(isAdoption && {
        application: {
          housing: app.housing as AdoptionApplication['housing'],
          has_yard: app.has_yard,
          renting: app.renting,
          ...(app.renting && { landlord_ok: app.landlord_ok }),
          has_children: app.has_children,
          other_pets: app.other_pets?.trim() || undefined,
          experience: app.experience?.trim() || undefined,
          hours_alone: hours,
        },
      }),
    });
  };

  return (
    <>
      <Button size='lg' className={className} onClick={openDialog}>
        <MessageCircle /> {t('contact.button', { name: ownerName })}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className={isAdoption ? 'max-w-xl' : undefined}>
          <DialogHeader>
            <DialogTitle>
              {isAdoption
                ? t('application.title', { title: listing.title })
                : t('contact.title', { name: ownerName })}
            </DialogTitle>
            <DialogDescription>
              {isAdoption
                ? t('application.description', { name: ownerName })
                : t('contact.description')}
            </DialogDescription>
          </DialogHeader>

          {isAdoption && (
            <div className='grid gap-4'>
              <div className='grid gap-2'>
                <Label>{t('application.housing')} *</Label>
                <RadioGroup
                  value={app.housing}
                  onValueChange={(v) =>
                    set('housing', v as AdoptionApplication['housing'])
                  }
                  className='grid-cols-2'
                >
                  {(['house', 'flat'] as const).map((h) => (
                    <RadioCard
                      key={h}
                      value={h}
                      aria-label={t(`application.housingType.${h}`)}
                    >
                      {t(`application.housingType.${h}`)}
                    </RadioCard>
                  ))}
                </RadioGroup>
              </div>
              <SwitchRow
                id='app-yard'
                label={t('application.hasYard')}
                checked={app.has_yard}
                onChange={(v) => set('has_yard', v)}
              />
              <SwitchRow
                id='app-renting'
                label={t('application.renting')}
                checked={app.renting}
                onChange={(v) => set('renting', v)}
              />
              {app.renting && (
                <SwitchRow
                  id='app-landlord'
                  label={t('application.landlordOk')}
                  checked={!!app.landlord_ok}
                  onChange={(v) => set('landlord_ok', v)}
                />
              )}
              <SwitchRow
                id='app-children'
                label={t('application.hasChildren')}
                checked={app.has_children}
                onChange={(v) => set('has_children', v)}
              />
              <div className='grid gap-2'>
                <Label htmlFor='app-hours'>
                  {t('application.hoursAlone')} *
                </Label>
                <Input
                  id='app-hours'
                  type='number'
                  inputMode='numeric'
                  min={0}
                  max={24}
                  value={app.hours_alone}
                  onChange={(e) => set('hours_alone', e.target.value)}
                  className='w-28'
                />
              </div>
              <div className='grid gap-2'>
                <Label htmlFor='app-pets'>{t('application.otherPets')}</Label>
                <Input
                  id='app-pets'
                  value={app.other_pets}
                  maxLength={300}
                  placeholder={t('application.otherPetsPlaceholder')}
                  onChange={(e) => set('other_pets', e.target.value)}
                />
              </div>
              <div className='grid gap-2'>
                <Label htmlFor='app-exp'>{t('application.experience')}</Label>
                <Textarea
                  id='app-exp'
                  value={app.experience}
                  maxLength={500}
                  rows={2}
                  placeholder={t('application.experiencePlaceholder')}
                  onChange={(e) => set('experience', e.target.value)}
                />
              </div>
            </div>
          )}

          <div className='grid gap-2'>
            {isAdoption && (
              <Label htmlFor='contact-body'>{t('application.message')}</Label>
            )}
            <Textarea
              id='contact-body'
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={isAdoption ? 3 : 5}
              maxLength={2000}
              autoFocus={!isAdoption}
            />
          </div>

          {isAdoption && (
            <p className='flex items-start gap-2 text-xs text-muted-foreground'>
              <ShieldCheck className='mt-0.5 h-4 w-4 shrink-0 text-primary' />
              <span>
                {t('safety.contactHint')}{' '}
                <Link
                  to='/safe-adoption'
                  target='_blank'
                  className='font-medium text-primary underline-offset-4 hover:underline'
                >
                  {t('safety.readMore')}
                </Link>
              </span>
            </p>
          )}

          <DialogFooter>
            <Button variant='outline' onClick={() => setOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button
              loading={isPending}
              disabled={!body.trim() || !appValid}
              onClick={submit}
            >
              {isAdoption ? t('application.send') : t('contact.send')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};
