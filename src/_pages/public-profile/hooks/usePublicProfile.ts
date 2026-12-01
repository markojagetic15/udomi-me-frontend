import { useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { useGlobalContext } from '_app';
import { useGetPublicProfile, useGetUserListings } from '_entities/user';

export const usePublicProfile = () => {
  const { id = '' } = useParams<{ id: string }>();
  const { user } = useGlobalContext();
  const [page, setPage] = useState(1);
  const { getPublicProfile } = useGetPublicProfile(id);
  const { getUserListings } = useGetUserListings(id, page);
  const { hash } = useLocation();
  const loaded = !!getPublicProfile.data;

  // "Support the shelter" links land on #doniraj once the profile renders.
  useEffect(() => {
    if (loaded && hash === '#doniraj')
      document
        .getElementById('doniraj')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [loaded, hash]);

  return {
    profile: getPublicProfile.data,
    isLoading: getPublicProfile.isLoading,
    isError: getPublicProfile.isError,
    listings: getUserListings.data?.listings ?? [],
    listingsLoading: getUserListings.isLoading,
    totalPages: getUserListings.data?.meta.totalPages ?? 0,
    page,
    setPage,
    isMe: user?.id === id,
  };
};
