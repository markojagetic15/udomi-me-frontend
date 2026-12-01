import { useAxios } from '_app';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { errorMessage, toast } from '_shared';
import {
  AdoptionApplication,
  ChatMessage,
  MessageReaction,
  Reaction,
} from '../model';

// Latest messages of an open thread, polled every 5s while visible. Fetching
// also marks the thread read server-side, so refresh the unread badges.
export const useGetMessages = (id: string | undefined) => {
  const { axios } = useAxios();
  const queryClient = useQueryClient();
  const getMessages = useQuery({
    queryKey: ['messages', id],
    queryFn: async (): Promise<ChatMessage[]> => {
      const res: ChatMessage[] = await axios.get(
        `/conversations/${id}/messages`
      );
      queryClient.invalidateQueries({ queryKey: ['conversations', 'unread'] });
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unread'] });
      return res;
    },
    enabled: !!id,
    refetchInterval: 5_000,
    refetchIntervalInBackground: false,
  });
  return { getMessages };
};

export const useSendMessage = (id: string | undefined) => {
  const { axios } = useAxios();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (dto: {
      body: string;
      image_url?: string;
    }): Promise<ChatMessage> =>
      axios.post(`/conversations/${id}/messages`, dto),
    onSuccess: (message) => {
      queryClient.setQueryData<ChatMessage[]>(['messages', id], (old) => [
        ...(old ?? []),
        message,
      ]);
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
    onError: (e) => toast.error(errorMessage(e, t)),
  });
  return { sendMessage: mutation.mutate, isPending: mutation.isPending };
};

// Block or unblock the other person in this thread.
export const useBlockUser = (id: string | undefined) => {
  const { axios } = useAxios();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (block: boolean): Promise<{ blocked: boolean }> =>
      block
        ? axios.post(`/conversations/${id}/block`)
        : axios.delete(`/conversations/${id}/block`),
    onSuccess: ({ blocked }) => {
      queryClient.invalidateQueries({ queryKey: ['conversation', id] });
      toast.success(
        t(blocked ? 'messages.blockedToast' : 'messages.unblockedToast')
      );
    },
    onError: (e) => toast.error(errorMessage(e, t)),
  });
  return { setBlocked: mutation.mutate, isPending: mutation.isPending };
};

// Sets or (with null) clears my reaction. Applied to the cache right away so
// the bubble updates before the next poll; rolled back if the server refuses.
export const useReactToMessage = (id: string | undefined) => {
  const { axios } = useAxios();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const key = ['messages', id];
  const setReactions = (
    messageId: string,
    fn: (r: MessageReaction[]) => MessageReaction[]
  ) =>
    queryClient.setQueryData<ChatMessage[]>(key, (old) =>
      old?.map((m) =>
        m.id === messageId ? { ...m, reactions: fn(m.reactions) } : m
      )
    );
  const mutation = useMutation({
    mutationFn: (v: {
      messageId: string;
      emoji: Reaction | null;
    }): Promise<MessageReaction[]> =>
      axios.put(`/conversations/${id}/messages/${v.messageId}/reaction`, {
        emoji: v.emoji,
      }),
    onMutate: async ({ messageId, emoji }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<ChatMessage[]>(key);
      setReactions(messageId, (r) => [
        ...r.filter((x) => !x.mine),
        ...(emoji ? [{ emoji, mine: true }] : []),
      ]);
      return { previous };
    },
    onSuccess: (reactions, { messageId }) =>
      setReactions(messageId, () => reactions),
    onError: (e, _v, ctx) => {
      queryClient.setQueryData(key, ctx?.previous);
      toast.error(errorMessage(e, t));
    },
  });
  return { react: mutation.mutate };
};

export const useStartConversation = ({
  onSuccess,
}: { onSuccess?: (id: string) => void } = {}) => {
  const { axios } = useAxios();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (dto: {
      listing_id: string;
      body: string;
      application?: AdoptionApplication;
    }): Promise<{ id: string }> => axios.post('/conversations', dto),
    onSuccess: ({ id }) => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      onSuccess?.(id);
    },
    onError: (e) => toast.error(errorMessage(e, t)),
  });
  return { startConversation: mutation.mutate, isPending: mutation.isPending };
};
