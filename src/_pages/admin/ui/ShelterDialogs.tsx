import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Copy, HandCoins, KeyRound, Plus } from 'lucide-react';
import {
  AdminUser,
  CreateShelterInput,
  ShelterInvite,
  useCreateShelter,
  useSetShelterDonations,
  useShelterInvite,
} from '_entities/admin';
import {
  Button,
  Checkbox,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  FormField,
  formatDate,
  Input,
  Label,
  Textarea,
  toast,
} from '_shared';

const EMPTY: CreateShelterInput = {
  email: '',
  shelter_name: '',
  shelter_city: '',
  shelter_description: '',
  shelter_website: '',
  shelter_phone: '',
  language: 'hr',
  send_email: true,
};

// The set-password link, for sending personally (email can land in spam).
const InviteResult = ({ invite }: { invite: ShelterInvite }) => {
  const { t } = useTranslation();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(invite.invite_url);
      toast.success(t('share.copied'));
    } catch {
      toast.error(t('share.copyFailed'));
    }
  };
  return (
    <div className='flex flex-col gap-3'>
      <p className='text-sm'>
        {invite.emailed
          ? t('admin.inviteEmailed')
          : t('admin.inviteNotEmailed')}
      </p>
      <div className='flex gap-2'>
        <Input
          readOnly
          value={invite.invite_url}
          className='font-mono text-xs'
        />
        <Button variant='outline' onClick={copy}>
          <Copy /> {t('share.copyLink')}
        </Button>
      </div>
      <p className='text-xs text-muted-foreground'>
        {t('admin.inviteExpires', { date: formatDate(invite.expires_at) })}
      </p>
    </div>
  );
};

const SendEmailCheckbox = ({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
}) => {
  const { t } = useTranslation();
  return (
    <div className='flex items-center gap-2'>
      <Checkbox
        id='invite-send-email'
        checked={checked}
        onCheckedChange={(v) => onChange(v === true)}
      />
      <Label htmlFor='invite-send-email'>{t('admin.inviteSendEmail')}</Label>
    </div>
  );
};

// Open a verified shelter profile on the shelter's behalf; it then sets its own
// password through the invite link.
export const CreateShelterDialog = () => {
  const { t } = useTranslation();
  const [open, setOpen] = React.useState(false);
  const [form, setForm] = React.useState(EMPTY);
  const [invite, setInvite] = React.useState<ShelterInvite | null>(null);
  const { createShelter, isPending } = useCreateShelter(setInvite);
  const set =
    (k: keyof CreateShelterInput) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));
  const valid =
    /\S+@\S+\.\S+/.test(form.email) &&
    form.shelter_name.trim().length >= 2 &&
    form.shelter_city.trim().length >= 2;

  return (
    <>
      <Button
        onClick={() => {
          setForm(EMPTY);
          setInvite(null);
          setOpen(true);
        }}
      >
        <Plus /> {t('admin.createShelter')}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-xl'>
          <DialogHeader>
            <DialogTitle>{t('admin.createShelter')}</DialogTitle>
            <DialogDescription>
              {t('admin.createShelterHint')}
            </DialogDescription>
          </DialogHeader>
          {invite ? (
            <>
              <InviteResult invite={invite} />
              <DialogFooter>
                <Button onClick={() => setOpen(false)}>
                  {t('common.close')}
                </Button>
              </DialogFooter>
            </>
          ) : (
            <form
              className='flex flex-col gap-4'
              onSubmit={(e) => {
                e.preventDefault();
                createShelter({
                  ...form,
                  shelter_description:
                    form.shelter_description?.trim() || undefined,
                  shelter_website: form.shelter_website?.trim() || undefined,
                  shelter_phone: form.shelter_phone?.trim() || undefined,
                });
              }}
            >
              <div className='grid gap-4 sm:grid-cols-2'>
                <FormField label={t('shelter.name')} required>
                  <Input
                    value={form.shelter_name}
                    onChange={set('shelter_name')}
                    autoFocus
                  />
                </FormField>
                <FormField label={t('shelter.city')} required>
                  <Input
                    value={form.shelter_city}
                    onChange={set('shelter_city')}
                  />
                </FormField>
                <FormField label={t('auth.email')} required>
                  <Input
                    type='email'
                    value={form.email}
                    onChange={set('email')}
                  />
                </FormField>
                <FormField
                  label={t('shelter.phone')}
                  optional={t('common.optional')}
                >
                  <Input
                    type='tel'
                    value={form.shelter_phone}
                    onChange={set('shelter_phone')}
                  />
                </FormField>
              </div>
              <FormField
                label={t('shelter.website')}
                optional={t('common.optional')}
              >
                <Input
                  type='url'
                  placeholder='https://'
                  value={form.shelter_website}
                  onChange={set('shelter_website')}
                />
              </FormField>
              <FormField
                label={t('shelter.description')}
                optional={t('common.optional')}
              >
                <Textarea
                  rows={3}
                  maxLength={2000}
                  value={form.shelter_description}
                  onChange={set('shelter_description')}
                />
              </FormField>
              <div className='flex flex-wrap items-center justify-between gap-3'>
                <SendEmailCheckbox
                  checked={form.send_email}
                  onChange={(v) => setForm((f) => ({ ...f, send_email: v }))}
                />
                <div className='flex gap-1'>
                  {(['hr', 'en'] as const).map((l) => (
                    <Button
                      key={l}
                      type='button'
                      size='sm'
                      variant={form.language === l ? 'secondary' : 'ghost'}
                      onClick={() => setForm((f) => ({ ...f, language: l }))}
                    >
                      {l.toUpperCase()}
                    </Button>
                  ))}
                </div>
              </div>
              <DialogFooter>
                <Button
                  type='button'
                  variant='outline'
                  onClick={() => setOpen(false)}
                >
                  {t('common.cancel')}
                </Button>
                <Button type='submit' loading={isPending} disabled={!valid}>
                  {t('admin.createShelterSubmit')}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

// New set-password link for an existing shelter account.
export const ShelterInviteDialog = ({ user }: { user: AdminUser }) => {
  const { t } = useTranslation();
  const [open, setOpen] = React.useState(false);
  const [sendEmail, setSendEmail] = React.useState(true);
  const [invite, setInvite] = React.useState<ShelterInvite | null>(null);
  const { issueInvite, isPending } = useShelterInvite(setInvite);

  return (
    <>
      <Button
        variant='outline'
        size='sm'
        disabled={user.is_banned}
        onClick={() => {
          setInvite(null);
          setOpen(true);
        }}
      >
        <KeyRound /> {t('admin.shelterInvite')}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('admin.shelterInvite')}</DialogTitle>
            <DialogDescription>
              {user.has_password
                ? t('admin.shelterInviteHasPassword')
                : t('admin.shelterInviteHint')}
            </DialogDescription>
          </DialogHeader>
          {invite ? (
            <InviteResult invite={invite} />
          ) : (
            <SendEmailCheckbox checked={sendEmail} onChange={setSendEmail} />
          )}
          <DialogFooter>
            <Button variant='outline' onClick={() => setOpen(false)}>
              {t(invite ? 'common.close' : 'common.cancel')}
            </Button>
            {!invite && (
              <Button
                loading={isPending}
                onClick={() =>
                  issueInvite({ id: user.id, send_email: sendEmail })
                }
              >
                {t('admin.shelterInviteSubmit')}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

// Set or correct a shelter's donation details (shown on its public profile).
export const ShelterDonationsDialog = ({ user }: { user: AdminUser }) => {
  const { t } = useTranslation();
  const [open, setOpen] = React.useState(false);
  const [iban, setIban] = React.useState('');
  const [url, setUrl] = React.useState('');
  const { saveDonations, isPending } = useSetShelterDonations(() =>
    setOpen(false)
  );

  return (
    <>
      <Button
        variant='outline'
        size='sm'
        onClick={() => {
          setIban(user.shelter_iban ?? '');
          setUrl(user.shelter_donation_url ?? '');
          setOpen(true);
        }}
      >
        <HandCoins /> {t('admin.donations')}
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('admin.donations')}</DialogTitle>
            <DialogDescription>{t('shelter.donationsHint')}</DialogDescription>
          </DialogHeader>
          <form
            className='flex flex-col gap-4'
            onSubmit={(e) => {
              e.preventDefault();
              saveDonations({
                id: user.id,
                shelter_iban: iban.trim() || undefined,
                shelter_donation_url: url.trim() || undefined,
              });
            }}
          >
            <FormField
              label={t('shelter.iban')}
              optional={t('common.optional')}
            >
              <Input
                value={iban}
                onChange={(e) => setIban(e.target.value)}
                placeholder='HR12 3456 7890 1234 5678 9'
                autoComplete='off'
              />
            </FormField>
            <FormField
              label={t('shelter.donationUrl')}
              optional={t('common.optional')}
              hint={t('shelter.donationUrlHint')}
            >
              <Input
                type='url'
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder='https://'
              />
            </FormField>
            <DialogFooter>
              <Button
                type='button'
                variant='outline'
                onClick={() => setOpen(false)}
              >
                {t('common.cancel')}
              </Button>
              <Button type='submit' loading={isPending}>
                {t('common.save')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};
