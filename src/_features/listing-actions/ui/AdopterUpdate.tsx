import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Heart, ImagePlus, X } from 'lucide-react';
import { Listing, useSubmitAdopterUpdate } from '_entities/listing';
import {
  IMAGE_ACCEPT,
  isSupportedImage,
  MAX_UPLOAD_BYTES,
  uploadFile,
} from '_entities/resource';
import { Button, Card, FormField, formatDate, Textarea, toast } from '_shared';

// The new family's update (answer to the two-week follow-up), shown on the
// listing and the stories page.
export const AdopterUpdateView = ({ listing: l }: { listing: Listing }) => {
  const { t } = useTranslation();
  if (!l.adopter_update) return null;
  return (
    <div className='mt-4 rounded-lg border border-sage-200 dark:border-sage-800 bg-sage-50 dark:bg-sage-900/30 p-4 text-sm'>
      <p className='mb-2 flex items-center gap-1.5 font-semibold text-sage-800 dark:text-sage-200'>
        <Heart className='h-4 w-4' /> {t('followup.fromFamily')}
        {l.adopter_update_at && (
          <span className='font-normal text-muted-foreground'>
            · {formatDate(l.adopter_update_at)}
          </span>
        )}
      </p>
      <div className='flex flex-col gap-3 sm:flex-row'>
        {l.adopter_update_image && (
          <a
            href={l.adopter_update_image}
            target='_blank'
            rel='noopener noreferrer'
            className='shrink-0'
          >
            <img
              src={l.adopter_update_image}
              alt={l.title}
              loading='lazy'
              className='h-40 w-full rounded-lg object-cover sm:w-40'
            />
          </a>
        )}
        <p className='whitespace-pre-line text-foreground/85'>
          {l.adopter_update}
        </p>
      </div>
    </div>
  );
};

// For the adopter only (viewer_is_adopter): a few words and a photo.
export const AdopterUpdateForm = ({ listing: l }: { listing: Listing }) => {
  const { t } = useTranslation();
  const [editing, setEditing] = React.useState(!l.adopter_update);
  const [text, setText] = React.useState(l.adopter_update ?? '');
  const [photo, setPhoto] = React.useState(l.adopter_update_image ?? null);
  const [uploading, setUploading] = React.useState(false);
  const fileRef = React.useRef<HTMLInputElement>(null);
  const { submitUpdate, isPending } = useSubmitAdopterUpdate({
    onSuccess: () => setEditing(false),
  });

  const attach = async (file: File | undefined) => {
    if (!file) return;
    if (!isSupportedImage(file) || file.size > MAX_UPLOAD_BYTES) {
      toast.error(t('messages.photoInvalid'));
      return;
    }
    setUploading(true);
    const res = await uploadFile(file);
    setUploading(false);
    if (res) setPhoto(res.url);
    else toast.error(t('messages.photoFailed'));
  };

  if (!editing)
    return (
      <Card id='update' className='scroll-mt-24 p-5 sm:p-6'>
        <p className='text-sm text-muted-foreground'>
          {t('followup.thanksText')}
        </p>
        <Button
          variant='outline'
          size='sm'
          className='mt-3'
          onClick={() => setEditing(true)}
        >
          {t('followup.edit')}
        </Button>
      </Card>
    );

  return (
    <Card id='update' className='scroll-mt-24 p-5 sm:p-6'>
      <h2 className='text-lg font-bold'>
        {t('followup.title', { name: l.title })}
      </h2>
      <p className='mb-4 text-sm text-muted-foreground'>{t('followup.hint')}</p>
      <form
        className='flex flex-col gap-4'
        onSubmit={(e) => {
          e.preventDefault();
          submitUpdate({
            id: l.id,
            text: text.trim(),
            image_url: photo ?? undefined,
          });
        }}
      >
        <FormField label={t('followup.text')} required>
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            maxLength={1000}
            placeholder={t('followup.placeholder')}
          />
        </FormField>
        <div className='flex items-center gap-3'>
          {photo ? (
            <div className='relative'>
              <img
                src={photo}
                alt=''
                className='h-20 w-20 rounded-lg border object-cover'
              />
              <button
                type='button'
                onClick={() => setPhoto(null)}
                aria-label={t('messages.removePhoto')}
                className='absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full border bg-card shadow-sm hover:bg-muted'
              >
                <X className='h-3.5 w-3.5' />
              </button>
            </div>
          ) : (
            <Button
              type='button'
              variant='outline'
              loading={uploading}
              onClick={() => fileRef.current?.click()}
            >
              {!uploading && <ImagePlus />} {t('followup.addPhoto')}
            </Button>
          )}
          <input
            ref={fileRef}
            type='file'
            accept={IMAGE_ACCEPT}
            className='hidden'
            onChange={(e) => {
              attach(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </div>
        <div>
          <Button
            type='submit'
            loading={isPending}
            disabled={text.trim().length < 3 || uploading}
          >
            {t('followup.send')}
          </Button>
        </div>
      </form>
    </Card>
  );
};
