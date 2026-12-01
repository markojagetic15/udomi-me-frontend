import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { BadgeCheck, Clock, XCircle } from 'lucide-react';
import { Button, FormField, Input, Textarea } from '_shared';
import {
  Me,
  ShelterInput,
  useApplyShelter,
  useWithdrawShelter,
} from '_entities/user';

const schema = (t: TFunction) =>
  yup.object({
    shelter_name: yup
      .string()
      .trim()
      .required(t('validation.required'))
      .min(2, t('validation.min', { count: 2 }))
      .max(100, t('validation.max', { count: 100 })),
    shelter_city: yup
      .string()
      .trim()
      .required(t('validation.required'))
      .min(2, t('validation.min', { count: 2 }))
      .max(80, t('validation.max', { count: 80 })),
    shelter_description: yup
      .string()
      .trim()
      .required(t('validation.required'))
      .min(20, t('shelter.descriptionMin'))
      .max(2000, t('validation.max', { count: 2000 })),
    shelter_website: yup
      .string()
      .trim()
      .url(t('validation.urlInvalid'))
      .optional(),
    shelter_phone: yup
      .string()
      .trim()
      .matches(/^.{6,30}$/, {
        message: t('validation.phoneInvalid'),
        excludeEmptyString: true,
      })
      .optional(),
    // Checksum is verified by the server (INVALID_IBAN).
    shelter_iban: yup
      .string()
      .trim()
      .matches(/^[A-Za-z]{2}\d{2}[A-Za-z0-9 ]{11,38}$/, {
        message: t('shelter.ibanInvalid'),
        excludeEmptyString: true,
      })
      .optional(),
    shelter_donation_url: yup
      .string()
      .trim()
      .url(t('validation.urlInvalid'))
      .matches(/^https:/i, {
        message: t('validation.httpsRequired'),
        excludeEmptyString: true,
      })
      .optional(),
  });

const Status = ({ status }: { status: Me['shelter_status'] }) => {
  const { t } = useTranslation();
  if (status === 'verified')
    return (
      <p className='flex items-center gap-2 rounded-lg bg-secondary p-3 text-sm font-medium text-primary'>
        <BadgeCheck className='h-5 w-5' /> {t('shelter.statusVerified')}
      </p>
    );
  if (status === 'pending')
    return (
      <p className='flex items-center gap-2 rounded-lg bg-terracotta-50 dark:bg-terracotta-700/15 p-3 text-sm font-medium text-terracotta-700 dark:text-terracotta-500'>
        <Clock className='h-5 w-5' /> {t('shelter.statusPending')}
      </p>
    );
  if (status === 'rejected')
    return (
      <p className='flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-sm font-medium text-destructive'>
        <XCircle className='h-5 w-5' /> {t('shelter.statusRejected')}
      </p>
    );
  return null;
};

export const ShelterApplicationForm = ({ me }: { me: Me }) => {
  const { t } = useTranslation();
  const { applyShelter, isPending } = useApplyShelter();
  const { withdrawShelter, isPending: withdrawing } = useWithdrawShelter();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ShelterInput>({
    resolver: yupResolver(schema(t)) as never,
    defaultValues: {
      shelter_name: me.shelter_name ?? '',
      shelter_city: me.shelter_city ?? '',
      shelter_description: me.shelter_description ?? '',
      shelter_website: me.shelter_website ?? '',
      shelter_phone: me.shelter_phone ?? '',
      shelter_iban: me.shelter_iban ?? '',
      shelter_donation_url: me.shelter_donation_url ?? '',
    },
  });

  return (
    <form
      onSubmit={handleSubmit((v) =>
        applyShelter({
          ...v,
          shelter_website: v.shelter_website || undefined,
          shelter_phone: v.shelter_phone || undefined,
          shelter_iban: v.shelter_iban || undefined,
          shelter_donation_url: v.shelter_donation_url || undefined,
        })
      )}
      className='flex flex-col gap-4'
    >
      <Status status={me.shelter_status} />
      <div className='grid gap-4 sm:grid-cols-2'>
        <FormField
          label={t('shelter.name')}
          error={errors.shelter_name?.message}
          required
        >
          <Input {...register('shelter_name')} />
        </FormField>
        <FormField
          label={t('shelter.city')}
          error={errors.shelter_city?.message}
          required
        >
          <Input {...register('shelter_city')} />
        </FormField>
        <FormField
          label={t('shelter.website')}
          optional={t('common.optional')}
          error={errors.shelter_website?.message}
        >
          <Input
            {...register('shelter_website')}
            type='url'
            placeholder='https://'
          />
        </FormField>
        <FormField
          label={t('shelter.phone')}
          optional={t('common.optional')}
          error={errors.shelter_phone?.message}
        >
          <Input {...register('shelter_phone')} type='tel' />
        </FormField>
      </div>
      <FormField
        label={t('shelter.description')}
        error={errors.shelter_description?.message}
        required
        hint={t('shelter.descriptionHint')}
      >
        <Textarea
          {...register('shelter_description')}
          rows={4}
          maxLength={2000}
        />
      </FormField>
      <div className='rounded-xl border p-4'>
        <p className='font-semibold'>{t('shelter.donationsTitle')}</p>
        <p className='mb-4 text-sm text-muted-foreground'>
          {t('shelter.donationsHint')}
        </p>
        <div className='grid gap-4 sm:grid-cols-2'>
          <FormField
            label={t('shelter.iban')}
            optional={t('common.optional')}
            error={errors.shelter_iban?.message}
          >
            <Input
              {...register('shelter_iban')}
              placeholder='HR12 3456 7890 1234 5678 9'
              autoComplete='off'
            />
          </FormField>
          <FormField
            label={t('shelter.donationUrl')}
            optional={t('common.optional')}
            error={errors.shelter_donation_url?.message}
            hint={t('shelter.donationUrlHint')}
          >
            <Input
              {...register('shelter_donation_url')}
              type='url'
              placeholder='https://'
            />
          </FormField>
        </div>
      </div>
      <div className='flex flex-wrap gap-2'>
        <Button type='submit' loading={isPending}>
          {me.account_type === 'shelter'
            ? t('shelter.update')
            : t('shelter.apply')}
        </Button>
        {me.account_type === 'shelter' && (
          <Button
            type='button'
            variant='ghost'
            loading={withdrawing}
            onClick={() => withdrawShelter()}
          >
            {t('shelter.withdraw')}
          </Button>
        )}
      </div>
    </form>
  );
};
