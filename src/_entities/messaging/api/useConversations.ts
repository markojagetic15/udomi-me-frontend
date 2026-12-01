import { useAxios } from '_app';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { ConversationSummary } from '../model';

type ConversationsPage = {
  conversations: ConversationSummary[];
  meta: { totalPages: number };
};

// Newest first, 30 at a time.
export const useGetConversations = () => {
  const { axios } = useAxios();
  const getConversations = useInfiniteQuery({
    queryKey: ['conversations', 'list'],
    queryFn: async ({ pageParam }): Promise<ConversationsPage> =>
      axios.get(`/conversations?page=${pageParam}&limit=30`),
    initialPageParam: 1,
    getNextPageParam: (last, pages) =>
      pages.length < last.meta.totalPages ? pages.length + 1 : undefined,
    refetchInterval: 20_000,
  });
  return { getConversations };
};

export const useGetConversation = (id: string | undefined) => {
  const { axios } = useAxios();
  const getConversation = useQuery({
    queryKey: ['conversation', id],
    queryFn: async (): Promise<ConversationSummary> =>
      axios.get(`/conversations/${id}`),
    enabled: !!id,
  });
  return { getConversation };
};

// Polled by the header badge.
export const useUnreadMessagesCount = (enabled: boolean) => {
  const { axios } = useAxios();
  const getUnreadMessages = useQuery({
    queryKey: ['conversations', 'unread'],
    queryFn: async (): Promise<{ count: number }> =>
      axios.get('/conversations/unread-count'),
    enabled,
    refetchInterval: 30_000,
    refetchIntervalInBackground: false,
  });
  return { unreadMessages: getUnreadMessages.data?.count ?? 0 };
};
