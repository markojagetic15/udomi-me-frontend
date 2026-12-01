import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  isSupportedImage,
  MAX_UPLOAD_BYTES,
  uploadFile,
} from '_entities/resource';
import { toast } from '_shared';
import { useNavigate, useParams } from 'react-router-dom';
import {
  MESSAGE_PAGE,
  useGetConversation,
  useGetConversations,
  useBlockUser,
  useGetMessages,
  useLoadOlderMessages,
  useReactToMessage,
  useSendMessage,
  Reaction,
} from '_entities/messaging';

export const useMessagesPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getConversations } = useGetConversations();
  const { getConversation } = useGetConversation(id);
  const { getMessages } = useGetMessages(id);
  const { sendMessage, isPending: isSending } = useSendMessage();
  const { loadOlder, isPending: isLoadingOlder } = useLoadOlderMessages();
  const { react } = useReactToMessage();
  const { setBlocked, isPending: isBlocking } = useBlockUser();
  const { t } = useTranslation();
  const [draft, setDraft] = useState('');
  // A photo already uploaded, waiting to be sent with (or without) text.
  const [photo, setPhoto] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  // First message of a thread whose history is fully loaded.
  const [startId, setStartId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const atBottom = useRef(true);
  // Distance from the bottom to restore after older messages are prepended.
  const keepFromBottom = useRef<number | null>(null);
  // The open thread, for answers that arrive after the user switched.
  const activeId = useRef(id);
  activeId.current = id;
  const messages = getMessages.data ?? [];
  const firstId = messages[0]?.id;
  const last = messages[messages.length - 1];

  useEffect(() => {
    setDraft('');
    setPhoto(null);
    atBottom.current = true;
    keepFromBottom.current = null;
  }, [id]);

  // Keep the newest message in view, unless the user scrolled up to read
  // history and someone else wrote.
  useEffect(() => {
    if (atBottom.current || last?.mine)
      bottomRef.current?.scrollIntoView({ block: 'end' });
    // The conversation too: its trust strip arrives later and shrinks the pane.
  }, [last?.id, id, getConversation.data?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (el && keepFromBottom.current !== null)
      el.scrollTop = el.scrollHeight - keepFromBottom.current;
    keepFromBottom.current = null;
  }, [firstId]);

  const attach = async (file: File | undefined) => {
    if (!file) return;
    if (!isSupportedImage(file) || file.size > MAX_UPLOAD_BYTES) {
      toast.error(t('messages.photoInvalid'));
      return;
    }
    const thread = id;
    setIsUploading(true);
    const res = await uploadFile(file);
    setIsUploading(false);
    // Never move a photo into another conversation.
    if (activeId.current !== thread) return;
    if (res) setPhoto(res.url);
    else toast.error(t('messages.photoFailed'));
  };

  const send = () => {
    const body = draft.trim();
    if (!id || (!body && !photo) || isSending || isUploading) return;
    const sentPhoto = photo;
    sendMessage(
      { conversationId: id, body, image_url: photo ?? undefined },
      {
        onSuccess: () => {
          if (activeId.current !== id) return;
          // Keep whatever was typed while this one was on its way.
          setDraft((d) => (d.trim() === body ? '' : d));
          setPhoto((p) => (p === sentPhoto ? null : p));
        },
      }
    );
  };

  return {
    activeId: id,
    conversations: [
      // Pages shift as new messages reorder threads, so drop repeats.
      ...new Map(
        (getConversations.data?.pages ?? [])
          .flatMap((p) => p.conversations)
          .map((c) => [c.id, c])
      ).values(),
    ],
    conversationsLoading: getConversations.isLoading,
    hasMoreConversations: getConversations.hasNextPage,
    loadingMoreConversations: getConversations.isFetchingNextPage,
    loadMoreConversations: () => getConversations.fetchNextPage(),
    conversation: getConversation.data,
    conversationError: getConversation.isError && !getConversation.data,
    messages,
    messagesLoading: getMessages.isLoading,
    hasOlder: messages.length >= MESSAGE_PAGE && firstId !== startId,
    isLoadingOlder,
    loadOlder: () => {
      if (!id || !firstId) return;
      loadOlder(
        {
          conversationId: id,
          before: firstId,
          beforeApply: () => {
            const el = scrollRef.current;
            if (el && activeId.current === id)
              keepFromBottom.current = el.scrollHeight - el.scrollTop;
          },
        },
        {
          onSuccess: (older) => {
            if (older.length < MESSAGE_PAGE)
              setStartId(older[0]?.id ?? firstId);
          },
        }
      );
    },
    scrollRef,
    onScroll: () => {
      const el = scrollRef.current;
      if (el)
        atBottom.current =
          el.scrollHeight - el.scrollTop - el.clientHeight < 120;
    },
    draft,
    setDraft,
    send,
    isSending,
    photo,
    attach,
    removePhoto: () => setPhoto(null),
    isUploading,
    setBlocked: (block: boolean) =>
      id && setBlocked({ conversationId: id, block }),
    isBlocking,
    react: (messageId: string, emoji: Reaction | null) =>
      id && react({ conversationId: id, messageId, emoji }),
    bottomRef,
    back: () => navigate('/messages'),
  };
};
