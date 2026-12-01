import * as React from 'react';
import QRCode from 'qrcode';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useTranslation } from 'react-i18next';
import { Camera, Download, ShieldCheck, Trash2 } from 'lucide-react';
import {
  Me,
  useChangePassword,
  useDeleteMe,
  useExportMe,
  useSetup2fa,
  useToggle2fa,
  useUpdateMe,
  UserAvatar,
} from '_entities/user';
import { uploadFile } from '_entities/resource';
import {
  changePasswordSchema,
  PasswordInput,
  PasswordStrength,
} from '_features/auth';
import { ShelterApplicationForm } from '_features/shelter';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  errorMessage,
  FormField,
  Input,
  Label,
  Switch,
  toast,
} from '_shared';

// Same rule as a listing's phone (listing-form schema, backend DTOs).
const PHONE_RE = /^[0-9 ()+\-/]{6,30}$/;

const ProfileCard = ({ me }: { me: Me }) => {
  const { t } = useTranslation();
  const [first, setFirst] = React.useState(me.first_name);
  const [last, setLast] = React.useState(me.last_name);
  const [phone, setPhone] = React.useState(me.phone ?? '');
  const phoneInvalid = !!phone.trim() && !PHONE_RE.test(phone.trim());
  const [uploading, setUploading] = React.useState(false);
  const fileRef = React.useRef<HTMLInputElement>(null);
  const { updateMe, isPending } = useUpdateMe();

  const onAvatar = async (file?: File) => {
    if (!file) return;
    setUploading(true);
    const res = await uploadFile(file);
    setUploading(false);
    if (!res) return toast.error(t('upload.failed', { name: file.name }));
    updateMe({ avatar_url: res.url });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('settings.profile')}</CardTitle>
        <CardDescription>{t('settings.profileHint')}</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          className='flex flex-col gap-5'
          onSubmit={(e) => {
            e.preventDefault();
            if (first.trim() && last.trim() && !phoneInvalid)
              updateMe({
                first_name: first.trim(),
                last_name: last.trim(),
                phone: phone.trim() || null,
              });
          }}
        >
          <div className='flex items-center gap-4'>
            <UserAvatar
              name={`${me.first_name} ${me.last_name}`}
              url={me.avatar_url}
              className='h-16 w-16 text-lg'
            />
            <div className='flex flex-wrap gap-2'>
              <Button
                type='button'
                variant='outline'
                size='sm'
                loading={uploading}
                onClick={() => fileRef.current?.click()}
              >
                <Camera /> {t('settings.changePhoto')}
              </Button>
              {me.avatar_url && (
                <Button
                  type='button'
                  variant='ghost'
                  size='sm'
                  onClick={() => updateMe({ avatar_url: null })}
                >
                  {t('common.remove')}
                </Button>
              )}
            </div>
            <input
              ref={fileRef}
              type='file'
              accept='image/*'
              hidden
              onChange={(e) => onAvatar(e.target.files?.[0])}
            />
          </div>
          <div className='grid gap-4 sm:grid-cols-2'>
            <FormField label={t('auth.firstName')}>
              <Input
                value={first}
                onChange={(e) => setFirst(e.target.value)}
                maxLength={50}
              />
            </FormField>
            <FormField label={t('auth.lastName')}>
              <Input
                value={last}
                onChange={(e) => setLast(e.target.value)}
                maxLength={50}
              />
            </FormField>
          </div>
          <FormField label={t('auth.email')} hint={t('settings.emailHint')}>
            <Input value={me.email} disabled />
          </FormField>
          <FormField
            label={t('listingForm.phone')}
            optional={t('common.optional')}
            hint={t('settings.phoneHint')}
            error={phoneInvalid ? t('validation.phoneInvalid') : undefined}
          >
            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              type='tel'
              inputMode='tel'
              placeholder='+385 91 234 5678'
              maxLength={30}
            />
          </FormField>
          <Button type='submit' className='self-start' loading={isPending}>
            {t('common.save')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

const PreferencesCard = ({ me }: { me: Me }) => {
  const { t } = useTranslation();
  const { updateMe } = useUpdateMe({ silent: true });
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('settings.notifications')}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className='flex items-center justify-between gap-4'>
          <Label htmlFor='email-notif' className='flex flex-col gap-1'>
            <span>{t('settings.emailNotifications')}</span>
            <span className='text-sm font-normal text-muted-foreground'>
              {t('settings.emailNotificationsHint')}
            </span>
          </Label>
          <Switch
            id='email-notif'
            checked={me.email_notifications}
            onCheckedChange={(v) => updateMe({ email_notifications: v })}
          />
        </div>
      </CardContent>
    </Card>
  );
};

const PasswordCard = () => {
  const { t } = useTranslation();
  const [serverError, setServerError] = React.useState('');
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({ resolver: yupResolver(changePasswordSchema(t)) });
  const { changePassword, isPending } = useChangePassword({
    onSuccess: () => {
      reset();
      setServerError('');
      toast.success(t('settings.passwordChanged'));
    },
    onError: (e) => setServerError(errorMessage(e, t)),
  });
  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('settings.password')}</CardTitle>
      </CardHeader>
      <CardContent>
        <form
          onSubmit={handleSubmit(({ currentPassword, newPassword }) =>
            changePassword({ currentPassword, newPassword })
          )}
          className='flex max-w-md flex-col gap-4'
        >
          <FormField
            label={t('settings.currentPassword')}
            error={errors.currentPassword?.message}
          >
            <PasswordInput
              {...register('currentPassword')}
              autoComplete='current-password'
            />
          </FormField>
          <FormField
            label={t('settings.newPassword')}
            error={errors.newPassword?.message}
          >
            <PasswordInput
              {...register('newPassword')}
              autoComplete='new-password'
            />
          </FormField>
          <PasswordStrength value={watch('newPassword') ?? ''} />
          <FormField
            label={t('auth.confirmPassword')}
            error={errors.confirm?.message}
          >
            <PasswordInput
              {...register('confirm')}
              autoComplete='new-password'
            />
          </FormField>
          {serverError && (
            <p className='text-sm font-medium text-destructive'>
              {serverError}
            </p>
          )}
          <Button type='submit' className='self-start' loading={isPending}>
            {t('settings.changePassword')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

// Authenticator-app codes at login. Turning it on: get a secret (QR + text),
// confirm with a code. Turning it off needs a current code too.
const TwoFactorCard = ({ me }: { me: Me }) => {
  const { t } = useTranslation();
  const [code, setCode] = React.useState('');
  const [qr, setQr] = React.useState('');
  const [serverError, setServerError] = React.useState('');
  const onError = (e: unknown) => {
    setCode('');
    setServerError(errorMessage(e, t));
  };
  const {
    setup2fa,
    setup,
    reset,
    isPending: settingUp,
  } = useSetup2fa({
    onError,
  });
  const done = (message: string) => () => {
    setCode('');
    setServerError('');
    reset();
    toast.success(message);
  };
  const enable = useToggle2fa('enable', {
    onSuccess: done(t('settings.twoFactorEnabled')),
    onError,
  });
  const disable = useToggle2fa('disable', {
    onSuccess: done(t('settings.twoFactorDisabled')),
    onError,
  });

  React.useEffect(() => {
    if (!setup) return setQr('');
    QRCode.toDataURL(setup.otpauth_url, { margin: 1, width: 200 }).then(setQr);
  }, [setup]);

  const codeInput = (
    <Input
      value={code}
      onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
      inputMode='numeric'
      autoComplete='one-time-code'
      placeholder='123456'
      className='max-w-[10rem] text-center font-mono tracking-[0.3em]'
    />
  );
  const submit = (toggle: typeof enable.toggle2fa) => (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');
    toggle({ code });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <ShieldCheck className='size-5' /> {t('settings.twoFactor')}
        </CardTitle>
        <CardDescription>
          {me.totp_enabled
            ? t('settings.twoFactorOnHint')
            : t('settings.twoFactorHint')}
        </CardDescription>
      </CardHeader>
      <CardContent className='flex max-w-md flex-col gap-4'>
        {me.totp_enabled ? (
          <form
            onSubmit={submit(disable.toggle2fa)}
            className='flex flex-col gap-3'
          >
            <Label>{t('settings.twoFactorDisableLabel')}</Label>
            {codeInput}
            {serverError && (
              <p className='text-sm font-medium text-destructive'>
                {serverError}
              </p>
            )}
            <Button
              type='submit'
              variant='outline'
              className='self-start'
              loading={disable.isPending}
              disabled={code.length !== 6}
            >
              {t('settings.twoFactorDisable')}
            </Button>
          </form>
        ) : setup ? (
          <form
            onSubmit={submit(enable.toggle2fa)}
            className='flex flex-col gap-3'
          >
            <p className='text-sm'>{t('settings.twoFactorScan')}</p>
            {qr && (
              <img
                src={qr}
                alt=''
                width={200}
                height={200}
                className='rounded-lg border bg-white p-2'
              />
            )}
            <p className='text-sm text-muted-foreground'>
              {t('settings.twoFactorManual')}{' '}
              <code className='break-all rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground'>
                {setup.secret}
              </code>
            </p>
            <Label>{t('settings.twoFactorConfirmLabel')}</Label>
            {codeInput}
            {serverError && (
              <p className='text-sm font-medium text-destructive'>
                {serverError}
              </p>
            )}
            <div className='flex gap-2'>
              <Button
                type='submit'
                loading={enable.isPending}
                disabled={code.length !== 6}
              >
                {t('settings.twoFactorEnable')}
              </Button>
              <Button type='button' variant='ghost' onClick={() => reset()}>
                {t('common.cancel')}
              </Button>
            </div>
          </form>
        ) : (
          <>
            {serverError && (
              <p className='text-sm font-medium text-destructive'>
                {serverError}
              </p>
            )}
            <Button
              className='self-start'
              loading={settingUp}
              onClick={() => {
                setServerError('');
                setup2fa();
              }}
            >
              {t('settings.twoFactorSetup')}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
};

const PrivacyCard = ({ me }: { me: Me }) => {
  const { t } = useTranslation();
  const { exportMe, isPending: exporting } = useExportMe();
  const { deleteMe, isPending: deleting } = useDeleteMe();
  const [open, setOpen] = React.useState(false);
  const [confirm, setConfirm] = React.useState('');
  const word = t('settings.deleteWord');
  return (
    <Card className='border-destructive/30'>
      <CardHeader>
        <CardTitle>{t('settings.privacy')}</CardTitle>
        <CardDescription>{t('settings.privacyHint')}</CardDescription>
      </CardHeader>
      <CardContent className='flex flex-col gap-4'>
        <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
          <div>
            <p className='font-medium'>{t('settings.export')}</p>
            <p className='text-sm text-muted-foreground'>
              {t('settings.exportHint')}
            </p>
          </div>
          <Button
            variant='outline'
            loading={exporting}
            onClick={() => exportMe()}
          >
            <Download /> {t('settings.exportButton')}
          </Button>
        </div>
        <div className='flex flex-col gap-3 rounded-lg bg-destructive/5 p-4 sm:flex-row sm:items-center sm:justify-between'>
          <div>
            <p className='font-medium text-destructive'>
              {t('settings.delete')}
            </p>
            <p className='text-sm text-muted-foreground'>
              {t('settings.deleteHint')}
            </p>
          </div>
          <Button variant='destructive' onClick={() => setOpen(true)}>
            <Trash2 /> {t('settings.deleteButton')}
          </Button>
        </div>
      </CardContent>
      <AlertDialog
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          setConfirm('');
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t('settings.deleteConfirmTitle')}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t('settings.deleteConfirmText', { email: me.email, word })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Input
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder={word}
            aria-label={word}
          />
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              destructive
              disabled={
                confirm.trim().toLowerCase() !== word.toLowerCase() || deleting
              }
              onClick={() => deleteMe()}
            >
              {t('settings.deleteButton')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
};

export const SettingsTab = ({ me }: { me: Me }) => {
  const { t } = useTranslation();
  return (
    <div className='grid gap-5 lg:grid-cols-2'>
      <div className='flex flex-col gap-5'>
        <ProfileCard me={me} />
        <PreferencesCard me={me} />
        <PasswordCard />
        <TwoFactorCard me={me} />
      </div>
      <div className='flex flex-col gap-5'>
        <Card>
          <CardHeader>
            <CardTitle>{t('shelter.title')}</CardTitle>
            <CardDescription>{t('shelter.hint')}</CardDescription>
          </CardHeader>
          <CardContent>
            <ShelterApplicationForm me={me} />
          </CardContent>
        </Card>
        <PrivacyCard me={me} />
      </div>
    </div>
  );
};
