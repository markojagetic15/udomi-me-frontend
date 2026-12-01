import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Listing } from '_entities/listing';
import { ListingForm } from '_features/listing-form';
import { PageHeader, PageLoader } from '_shared';
import { ErrorPage } from '_pages/error';
import { useEditListingForm, useEditListingPage } from '../hooks';

const EditForm = ({ listing: loaded }: { listing: Listing }) => {
  const { t } = useTranslation();
  // The values the form started from: what "emptied" is measured against.
  const [listing] = useState(loaded);
  const { form, submit, isPending, cancel } = useEditListingForm(listing);
  return (
    <div className='container max-w-3xl py-8 sm:py-10'>
      <PageHeader
        title={t('listingForm.editTitle')}
        description={listing.title}
      />
      <ListingForm
        form={form}
        submit={submit}
        mode='edit'
        isPending={isPending}
        onCancel={cancel}
      />
    </div>
  );
};

export const EditListing = () => {
  const { listing, isLoading, notAllowed, notFound } = useEditListingPage();
  if (isLoading) return <PageLoader />;
  if (notFound || !listing) return <ErrorPage code={404} />;
  if (notAllowed) return <ErrorPage code={403} />;
  return <EditForm key={listing.id} listing={listing} />;
};
