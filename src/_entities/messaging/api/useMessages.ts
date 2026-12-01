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

// GET /messages returns at most this many (the latest, or those before one).
export const MESSAGE_PAGE = 100;

// The cache holds any older history the user loaded plus the latest page. A
// poll replaces everything from its first message on. If that message isn't
// cached (a whole page of new ones since last time), keeping the history would
// leave a hole, so it's dropped and can be loaded again.
const mergeLatest = (
  cached: ChatMessage[] | undefined,
  latest: ChatMessage[]
) => {
  if (!cached || latest.length < MESSAGE_PAGE) return latest;
  const i = cached.findIndex((m) => m.id === latest[0].id);
  return i > 0 ? [...cached.slice(0, i), ...latest] : latest;
};

// An open thread, polled every 5s while visible. Fetching also marks the
// thread read server-side, so refresh the unread badges.
export const useGetMessages = (id: string | undefined) => {
  const { axios } = useAxios();
  const queryClient = useQueryClient();
  const getMessages = useQuery({
    queryKey: ['messages', id],
    queryFn: async (): Promise<ChatMessage[]> => {
      const latest: ChatMessage[] = await axios.get(
        `/conversations/${id}/messages`
      );
      const cached = queryClient.getQueryData<ChatMessage[]>(['messages', id]);
      // Something new: the list's preview and unread dot changed too.
      const changed =
        latest[latest.length - 1]?.id !== cached?.[cached.length - 1]?.id;
      queryClient.invalidateQueries({
        queryKey: changed ? ['conversations'] : ['conversations', 'unread'],
      });
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unread'] });
      return mergeLatest(cached, latest);
    },
    enabled: !!id,
    refetchInterval: 5_000,
    refetchIntervalInBackground: false,
  });
  return { getMessages };
};

// The page of history before the oldest message shown. The conversation is
// part of the variables (here and below): the user may switch threads before
// the answer arrives.
export const useLoadOlderMessages = () => {
  const { axios } = useAxios();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (v: {
      conversationId: string;
      before: string;
      beforeApply?: () => void;
    }): Promise<ChatMessage[]> =>
      axios.get(
        `/conversations/${v.conversationId}/messages?before=${v.before}`
      ),
    onSuccess: (older, { conversationId, before, beforeApply }) => {
      beforeApply?.();
      queryClient.setQueryData<ChatMessage[]>(
        ['messages', conversationId],
        (cached) =>
          cached?.[0]?.id === before ? [...older, ...cached] : cached
      );
    },
    onError: (e) => toast.error(errorMessage(e, t)),
  });
  return { loadOlder: mutation.mutate, isPending: mutation.isPending };
};

export const useSendMessage = () => {
  const { axios } = useAxios();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: ({
      conversationId,
      ...dto
    }: {
      conversationId: string;
      body: string;
      image_url?: string;
    }): Promise<ChatMessage> =>
      axios.post(`/conversations/${conversationId}/messages`, dto),
    onSuccess: async (message, { conversationId }) => {
      const queryKey = ['messages', conversationId];
      if (queryClient.getQueryData(queryKey)) {
        // A poll that started before the send would drop the message again.
        await queryClient.cancelQueries({ queryKey });
        queryClient.setQueryData<ChatMessage[]>(queryKey, (old) =>
          old && !old.some((m) => m.id === message.id) ? [...old, message] : old
        );
      } else queryClient.invalidateQueries({ queryKey });
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
    onError: (e, { conversationId }) => {
      // E.g. blocked or banned since the thread was opened.
      queryClient.invalidateQueries({
        queryKey: ['conversation', conversationId],
      });
      toast.error(errorMessage(e, t));
    },
  });
  return { sendMessage: mutation.mutate, isPending: mutation.isPending };
};

// Block or unblock the other person in a thread.
export const useBlockUser = () => {
  const { axios } = useAxios();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (v: {
      conversationId: string;
      block: boolean;
    }): Promise<{ blocked: boolean }> =>
      v.block
        ? axios.post(`/conversations/${v.conversationId}/block`)
        : axios.delete(`/conversations/${v.conversationId}/block`),
    onSuccess: ({ blocked }, { conversationId }) => {
      queryClient.invalidateQueries({
        queryKey: ['conversation', conversationId],
      });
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
export const useReactToMessage = () => {
  const { axios } = useAxios();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const setReactions = (
    conversationId: string,
    messageId: string,
    fn: (r: MessageReaction[]) => MessageReaction[]
  ) =>
    queryClient.setQueryData<ChatMessage[]>(
      ['messages', conversationId],
      (old) =>
        old?.map((m) =>
          m.id === messageId ? { ...m, reactions: fn(m.reactions) } : m
        )
    );
  const mutation = useMutation({
    mutationFn: (v: {
      conversationId: string;
      messageId: string;
      emoji: Reaction | null;
    }): Promise<MessageReaction[]> =>
      axios.put(
        `/conversations/${v.conversationId}/messages/${v.messageId}/reaction`,
        { emoji: v.emoji }
      ),
    onMutate: async ({ conversationId, messageId, emoji }) => {
      const queryKey = ['messages', conversationId];
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<ChatMessage[]>(queryKey);
      setReactions(conversationId, messageId, (r) => [
        ...r.filter((x) => !x.mine),
        ...(emoji ? [{ emoji, mine: true }] : []),
      ]);
      return { previous };
    },
    onSuccess: (reactions, { conversationId, messageId }) =>
      setReactions(conversationId, messageId, () => reactions),
    onError: (e, { conversationId }, ctx) => {
      queryClient.setQueryData(['messages', conversationId], ctx?.previous);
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
