import { useAxios } from '_app';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { PublicUser } from '../../user';
import { useTranslation } from 'react-i18next';
import { errorMessage, toast } from '_shared';
import { Listing, ListingInput, ListingUpdate, ReportReason } from '../model';

// Every write to a listing refreshes browse results, the owner's list and the
// single-listing cache.
const useInvalidateListings = () => {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['listings'] }),
      queryClient.invalidateQueries({ queryKey: ['my-listings'] }),
      queryClient.invalidateQueries({ queryKey: ['favorites'] }),
      queryClient.invalidateQueries({ queryKey: ['user'] }),
    ]);
};

type Opts<T = void> = { onSuccess?: (data: T) => void };

export const useCreateListing = ({ onSuccess }: Opts<Listing> = {}) => {
  const { axios } = useAxios();
  const { t } = useTranslation();
  const invalidate = useInvalidateListings();
  const mutation = useMutation({
    mutationFn: (dto: ListingInput): Promise<{ listing: Listing }> =>
      axios.post('/listings', dto),
    onSuccess: async ({ listing }) => {
      await invalidate();
      if (listing.review_status === 'pending')
        toast.success(t('toast.listingPending'), { duration: 8000 });
      else toast.success(t('toast.listingCreated'));
      onSuccess?.(listing);
    },
    onError: (e) => toast.error(errorMessage(e, t)),
  });
  return { createListing: mutation.mutate, isPending: mutation.isPending };
};

export const useUpdateListing = ({ onSuccess }: Opts<Listing> = {}) => {
  const { axios } = useAxios();
  const { t } = useTranslation();
  const invalidate = useInvalidateListings();
  const mutation = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: ListingUpdate;
    }): Promise<{ listing: Listing }> => axios.put(`/listings/${id}`, data),
    onSuccess: async ({ listing }) => {
      await invalidate();
      if (listing.review_status === 'pending')
        toast.success(t('toast.listingPendingAgain'), { duration: 8000 });
      else toast.success(t('toast.listingUpdated'));
      onSuccess?.(listing);
    },
    onError: (e) => toast.error(errorMessage(e, t)),
  });
  return { updateListing: mutation.mutate, isPending: mutation.isPending };
};

export const useDeleteListing = ({ onSuccess }: Opts = {}) => {
  const { axios } = useAxios();
  const { t } = useTranslation();
  const invalidate = useInvalidateListings();
  const mutation = useMutation({
    mutationFn: (id: string) => axios.delete(`/listings/${id}`),
    onSuccess: async () => {
      await invalidate();
      toast.success(t('toast.listingDeleted'));
      onSuccess?.();
    },
    onError: (e) => toast.error(errorMessage(e, t)),
  });
  return { deleteListing: mutation.mutate, isPending: mutation.isPending };
};

export const useSetListingActive = () => {
  const { axios } = useAxios();
  const { t } = useTranslation();
  const invalidate = useInvalidateListings();
  const mutation = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      axios.post(`/listings/${id}/${active ? 'activate' : 'deactivate'}`),
    onSuccess: async (_, { active }) => {
      await invalidate();
      toast.success(
        active ? t('toast.listingActivated') : t('toast.listingPaused')
      );
    },
    onError: (e) => toast.error(errorMessage(e, t)),
  });
  return { setListingActive: mutation.mutate, isPending: mutation.isPending };
};

export const useMarkAsAdopted = ({ onSuccess }: Opts = {}) => {
  const { axios } = useAxios();
  const { t } = useTranslation();
  const invalidate = useInvalidateListings();
  const mutation = useMutation({
    mutationFn: ({
      id,
      adoption_story,
      adopter_id,
    }: {
      id: string;
      adoption_story?: string;
      adopter_id?: string;
    }) => axios.post(`/listings/${id}/adopt`, { adoption_story, adopter_id }),
    onSuccess: async () => {
      await invalidate();
      toast.success(t('toast.markedAdopted'));
      onSuccess?.();
    },
    onError: (e) => toast.error(errorMessage(e, t)),
  });
  return { markAsAdopted: mutation.mutate, isPending: mutation.isPending };
};

export const useUpdateStory = ({ onSuccess }: Opts = {}) => {
  const { axios } = useAxios();
  const { t } = useTranslation();
  const invalidate = useInvalidateListings();
  const mutation = useMutation({
    mutationFn: ({
      id,
      adoption_story,
    }: {
      id: string;
      adoption_story?: string;
    }) => axios.put(`/listings/${id}/story`, { adoption_story }),
    onSuccess: async () => {
      await invalidate();
      toast.success(t('toast.saved'));
      onSuccess?.();
    },
    onError: (e) => toast.error(errorMessage(e, t)),
  });
  return { updateStory: mutation.mutate, isPending: mutation.isPending };
};

// People who messaged the owner about this pet, to name as the adopter.
export const useAdopterCandidates = (id: string, enabled: boolean) => {
  const { axios } = useAxios();
  const query = useQuery({
    queryKey: ['listings', id, 'adopters'],
    queryFn: async (): Promise<{ candidates: PublicUser[] }> =>
      axios.get(`/listings/${id}/adopters`),
    enabled,
  });
  return { candidates: query.data?.candidates ?? [] };
};

// The adopter's answer to the two-week follow-up.
export const useSubmitAdopterUpdate = ({ onSuccess }: Opts = {}) => {
  const { axios } = useAxios();
  const { t } = useTranslation();
  const invalidate = useInvalidateListings();
  const mutation = useMutation({
    mutationFn: ({
      id,
      ...dto
    }: {
      id: string;
      text: string;
      image_url?: string;
    }) => axios.put(`/listings/${id}/adopter-update`, dto),
    onSuccess: async () => {
      await invalidate();
      toast.success(t('followup.thanks'));
      onSuccess?.();
    },
    onError: (e) => toast.error(errorMessage(e, t)),
  });
  return { submitUpdate: mutation.mutate, isPending: mutation.isPending };
};

export const useReportListing = ({ onSuccess }: Opts = {}) => {
  const { axios } = useAxios();
  const { t } = useTranslation();
  const mutation = useMutation({
    mutationFn: ({
      id,
      reason,
      details,
    }: {
      id: string;
      reason: ReportReason;
      details?: string;
    }) => axios.post(`/listings/${id}/report`, { reason, details }),
    onSuccess: () => {
      toast.success(t('report.sent'));
      onSuccess?.();
    },
    onError: (e) => toast.error(errorMessage(e, t)),
  });
  return { reportListing: mutation.mutate, isPending: mutation.isPending };
};
