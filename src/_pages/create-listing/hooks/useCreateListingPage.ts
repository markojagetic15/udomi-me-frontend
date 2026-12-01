import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useGlobalContext } from '_app';
import { useCreateListing, ListingType } from '_entities/listing';
import { isVerifiedShelter } from '_entities/user';
import { AdminPoster, useListingForm } from '_features/listing-form';

export const useCreateListingPage = () => {
  const navigate = useNavigate();
  const { user, isAdmin } = useGlobalContext();
  const [searchParams] = useSearchParams();
  const t = searchParams.get('type');
  // The foster option exists for admins and verified shelters only.
  const initialType: ListingType =
    t === 'lost' ||
    t === 'found' ||
    (t === 'foster' && (isAdmin || isVerifiedShelter(user)))
      ? t
      : 'adoption';
  // Admin: post as a shelter (?shelter=<id> preselects it from the admin panel).
  const [poster, setPoster] = useState<AdminPoster>({
    shelterId: searchParams.get('shelter') ?? '',
    sourceUrl: '',
  });
  const { createListing, isPending } = useCreateListing({
    onSuccess: (l) => navigate(`/animal/${l.id}`),
  });
  const { form, submit, listingType } = useListingForm({
    initialType,
    // Not for admins: they usually post for a shelter, not as themselves.
    contact:
      user && !isAdmin
        ? {
            phone_number: user.phone ?? user.shelter_phone ?? '',
            email: user.email,
          }
        : undefined,
    onValid: (input) =>
      createListing(
        isAdmin
          ? {
              ...input,
              on_behalf_of: poster.shelterId || undefined,
              source_url: poster.sourceUrl.trim() || undefined,
            }
          : input
      ),
  });
  return {
    form,
    submit,
    listingType,
    isPending,
    isAdmin,
    poster,
    setPoster,
    cancel: () => navigate(-1),
  };
};
