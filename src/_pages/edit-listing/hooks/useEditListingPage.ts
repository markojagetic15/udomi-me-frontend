import { useNavigate, useParams } from 'react-router-dom';
import { useGlobalContext } from '_app';
import { Listing, useGetListing, useUpdateListing } from '_entities/listing';
import { formToUpdate, useListingForm } from '_features/listing-form';

export const useEditListingPage = () => {
  const { id } = useParams<{ id: string }>();
  const { user, isAdmin } = useGlobalContext();
  const { getListing } = useGetListing(id);
  const listing = getListing.data?.listing;

  return {
    listing,
    // Wait for a fresh copy: saving sends the whole form back, so starting
    // from a cached listing would undo newer changes.
    isLoading: !getListing.isFetchedAfterMount && !getListing.isError,
    notAllowed:
      !!listing &&
      listing.user?.id !== user?.id &&
      !(isAdmin && listing.user?.account_type === 'shelter'),
    notFound: getListing.isError && !listing,
  };
};

// Mounted only once the listing is there, so every field (the location
// picker's own included) starts from the saved values.
export const useEditListingForm = (listing: Listing) => {
  const navigate = useNavigate();
  const back = () => navigate(`/animal/${listing.id}`);
  const { updateListing, isPending } = useUpdateListing({ onSuccess: back });
  const { form, submit } = useListingForm({
    listing,
    onValid: (_input, values) =>
      updateListing({ id: listing.id, data: formToUpdate(values, listing) }),
  });
  return { form, submit, isPending, cancel: back };
};
