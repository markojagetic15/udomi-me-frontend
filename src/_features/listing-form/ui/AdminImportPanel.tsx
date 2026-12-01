import * as React from 'react';
import { UseFormReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Sparkles } from 'lucide-react';
import {
  ImportedListing,
  useAdminUsers,
  useImportListing,
} from '_entities/admin';
import { Category, CATEGORIES } from '_entities/listing';
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  FormField,
  geocodeAddress,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
  toast,
} from '_shared';
import { ListingFormValues } from '../model';

export type AdminPoster = { shelterId: string; sourceUrl: string };

const SELF = 'self';

// Copies Claude's reading of a post into the form. Only fields the post
// actually stated overwrite what's there; the admin reviews before publishing.
const applyImport = async (
  form: UseFormReturn<ListingFormValues>,
  f: ImportedListing,
  fallbackCity: string | null
) => {
  const set = form.setValue;
  const opts = { shouldDirty: true, shouldValidate: false };
  set('listing_type', f.listing_type, opts);
  if (f.title) set('title', f.title.slice(0, 60), opts);
  if (f.description) set('description', f.description.slice(0, 2000), opts);
  if (CATEGORIES.some((c) => c.key === f.category))
    set('category', f.category as Category, opts);
  set('gender', f.gender, opts);
  if (/^\d{4}-\d{2}-\d{2}$/.test(f.date_of_birth))
    set('date_of_birth', new Date(`${f.date_of_birth}T00:00:00`), opts);
  if (f.breed) set('breed', f.breed, opts);
  if (f.weight_kg > 0) set('size', String(f.weight_kg), opts);
  (
    [
      'is_vaccinated',
      'is_sterilized',
      'is_microchipped',
      'good_with_kids',
      'good_with_dogs',
      'good_with_cats',
      'is_urgent',
    ] as const
  ).forEach((k) => set(k, f[k], opts));
  if (f.medical_notes) set('medical_notes', f.medical_notes, opts);
  if (f.phone_number) set('phone_number', f.phone_number, opts);
  if (f.email) set('email', f.email, opts);

  const city = f.city || fallbackCity;
  if (city) {
    const coords = await geocodeAddress(`${city}, Croatia`).catch(() => null);
    set(
      'location',
      { address: '', city, lat: coords?.lat ?? null, lng: coords?.lng ?? null },
      opts
    );
  }
};

// Admin only, above the create form: post as a verified shelter and fill the
// form from the shelter's Facebook/Instagram/website post.
export const AdminImportPanel = ({
  form,
  poster,
  onPosterChange,
}: {
  form: UseFormReturn<ListingFormValues>;
  poster: AdminPoster;
  onPosterChange: (p: AdminPoster) => void;
}) => {
  const { t } = useTranslation();
  const [search, setSearch] = React.useState('');
  const [text, setText] = React.useState('');
  const { getUsers } = useAdminUsers(search, 'shelters', 1);
  const shelters = (getUsers.data?.users ?? []).filter(
    (u) => u.shelter_status === 'verified' && !u.is_banned
  );
  const selected = shelters.find((s) => s.id === poster.shelterId);
  const { importListing, isPending } = useImportListing(async (fields) => {
    await applyImport(form, fields, selected?.shelter_city ?? null);
    toast.success(t('adminImport.filled'));
  });

  return (
    <Card className='mb-5 border-primary/40'>
      <CardHeader>
        <CardTitle>{t('adminImport.title')}</CardTitle>
        <CardDescription>{t('adminImport.hint')}</CardDescription>
      </CardHeader>
      <CardContent className='flex flex-col gap-5'>
        <div className='grid gap-4 sm:grid-cols-2'>
          <FormField label={t('adminImport.postAs')}>
            {(ctl) => (
              <Select
                value={poster.shelterId || SELF}
                onValueChange={(v) =>
                  onPosterChange({
                    ...poster,
                    shelterId: v === SELF ? '' : v,
                  })
                }
              >
                <SelectTrigger {...ctl}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <div className='p-1'>
                    <Input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      onKeyDown={(e) => e.stopPropagation()}
                      placeholder={t('adminImport.searchShelter')}
                      className='h-8'
                    />
                  </div>
                  <SelectItem value={SELF}>{t('adminImport.self')}</SelectItem>
                  {shelters.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.shelter_name}
                      {s.shelter_city && ` · ${s.shelter_city}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </FormField>
          <FormField
            label={t('adminImport.sourceUrl')}
            optional={t('common.optional')}
          >
            <Input
              type='url'
              placeholder='https://facebook.com/...'
              value={poster.sourceUrl}
              onChange={(e) =>
                onPosterChange({ ...poster, sourceUrl: e.target.value })
              }
            />
          </FormField>
        </div>
        <FormField
          label={t('adminImport.postText')}
          hint={t('adminImport.postTextHint')}
        >
          <Textarea
            rows={6}
            maxLength={8000}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </FormField>
        <div>
          <Button
            type='button'
            variant='secondary'
            loading={isPending}
            disabled={text.trim().length < 10}
            onClick={() =>
              importListing({
                text: text.trim(),
                image_urls: form.getValues('images').map((i) => i.url),
              })
            }
          >
            <Sparkles /> {t('adminImport.fill')}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
