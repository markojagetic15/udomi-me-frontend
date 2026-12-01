import { useMemo } from 'react';
import { Resolver, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useTranslation } from 'react-i18next';
import { Listing, ListingType } from '_entities/listing';
import {
  emptyListingForm,
  formToInput,
  listingSchema,
  listingToForm,
  ListingFormValues,
} from '../model';

// Shared by create and edit. `onValid` receives the API payload.
export const useListingForm = ({
  listing,
  initialType,
  contact,
  onValid,
}: {
  listing?: Listing;
  initialType?: ListingType;
  // New listings: prefill phone/email from the poster's profile.
  contact?: Pick<ListingFormValues, 'phone_number' | 'email'>;
  // Receives the create payload and the raw values (edit builds its own).
  onValid: (
    input: ReturnType<typeof formToInput>,
    values: ListingFormValues
  ) => void;
}) => {
  const { t } = useTranslation();
  const schema = useMemo(() => listingSchema(t), [t]);
  const form = useForm<ListingFormValues>({
    resolver: yupResolver(schema) as unknown as Resolver<ListingFormValues>,
    defaultValues: listing
      ? listingToForm(listing)
      : { ...emptyListingForm(initialType), ...contact },
    mode: 'onTouched',
  });

  const submit = form.handleSubmit(
    (values) => onValid(formToInput(values), values),
    () => {
      // Bring the first invalid field into view on mobile.
      requestAnimationFrame(() =>
        document
          .querySelector('[aria-invalid="true"]')
          ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      );
    }
  );

  return { form, submit, listingType: form.watch('listing_type') };
};
