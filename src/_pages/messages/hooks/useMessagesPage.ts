import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MAX_UPLOAD_BYTES, uploadFile } from '_entities/resource';
import { toast } from '_shared';
import { useNavigate, useParams } from 'react-router-dom';
import {
  useGetConversation,
  useGetConversations,
  useBlockUser,
  useGetMessages,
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
  const { sendMessage, isPending: isSending } = useSendMessage(id);
  const { react } = useReactToMessage(id);
  const { setBlocked, isPending: isBlocking } = useBlockUser(id);
  const { t } = useTranslation();
  const [draft, setDraft] = useState('');
  // A photo already uploaded, waiting to be sent with (or without) text.
  const [photo, setPhoto] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const messages = getMessages.data ?? [];
  const lastId = messages[messages.length - 1]?.id;

  // Keep the newest message in view whenever one arrives.
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' });
  }, [lastId, id]);

  useEffect(() => {
    setDraft('');
    setPhoto(null);
  }, [id]);

  const attach = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > MAX_UPLOAD_BYTES) {
      toast.error(t('messages.photoInvalid'));
      return;
    }
    setIsUploading(true);
    const res = await uploadFile(file);
    setIsUploading(false);
    if (res) setPhoto(res.url);
    else toast.error(t('messages.photoFailed'));
  };

  const send = () => {
    const body = draft.trim();
    if ((!body && !photo) || isSending || isUploading) return;
    sendMessage(
      { body, image_url: photo ?? undefined },
      {
        onSuccess: () => {
          setDraft('');
          setPhoto(null);
        },
      }
    );
  };

  return {
    activeId: id,
    conversations: getConversations.data?.conversations ?? [],
    conversationsLoading: getConversations.isLoading,
    conversation: getConversation.data,
    conversationError: getConversation.isError,
    messages,
    messagesLoading: getMessages.isLoading,
    draft,
    setDraft,
    send,
    isSending,
    photo,
    attach,
    removePhoto: () => setPhoto(null),
    isUploading,
    setBlocked,
    isBlocking,
    react: (messageId: string, emoji: Reaction | null) =>
      react({ messageId, emoji }),
    bottomRef,
    back: () => navigate('/messages'),
  };
};
