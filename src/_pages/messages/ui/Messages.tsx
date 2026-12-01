import * as React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import dayjs from 'dayjs';
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  Check,
  CheckCheck,
  Heart,
  ImagePlus,
  MailCheck,
  MessageCircle,
  MoreVertical,
  PawPrint,
  SendHorizontal,
  SmilePlus,
  Ban,
  X,
} from 'lucide-react';
import {
  ApplicationCard,
  ChatMessage,
  ConversationSummary,
  Reaction,
  REACTIONS,
  TrustInfo,
} from '_entities/messaging';
import { IMAGE_ACCEPT } from '_entities/resource';
import {
  isVerifiedShelter,
  publicName,
  ShelterBadge,
  UserAvatar,
} from '_entities/user';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Badge,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  cn,
  EmptyState,
  formatDate,
  formatTime,
  fromNow,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Spinner,
  Textarea,
} from '_shared';
import { useMessagesPage } from '../hooks';

const ConversationItem = ({
  c,
  active,
}: {
  c: ConversationSummary;
  active: boolean;
}) => {
  const { t, i18n } = useTranslation();
  const teamView = c.is_support && c.role === 'participant';
  const name = teamView ? t('messages.team') : publicName(c.other);
  return (
    <Link
      to={`/messages/${c.id}`}
      className={cn(
        'flex gap-3 rounded-xl p-3 transition-colors',
        active ? 'bg-secondary' : 'hover:bg-muted'
      )}
    >
      <div className='relative shrink-0'>
        {teamView ? (
          <TeamAvatar className='h-12 w-12' />
        ) : c.listing?.image ? (
          <img
            src={c.listing.image}
            alt=''
            className='h-12 w-12 rounded-xl object-cover'
          />
        ) : (
          <UserAvatar
            name={name}
            url={c.other.avatar_url}
            className='h-12 w-12'
          />
        )}
        {c.unread && (
          <span className='absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-terracotta-500 ring-2 ring-card' />
        )}
      </div>
      <div className='min-w-0 flex-1'>
        <div className='flex items-baseline justify-between gap-2'>
          <p
            className={cn(
              'truncate text-sm',
              c.unread ? 'font-bold' : 'font-semibold'
            )}
          >
            {name}
          </p>
          <span className='shrink-0 text-[11px] text-muted-foreground'>
            {fromNow(c.last_message_at, i18n.language)}
          </span>
        </div>
        <p className='truncate text-xs text-primary'>
          {c.is_support
            ? t('messages.officialThread')
            : (c.listing?.title ?? t('messages.listingRemoved'))}
        </p>
        <p
          className={cn(
            'truncate text-sm',
            c.unread ? 'text-foreground' : 'text-muted-foreground'
          )}
        >
          {c.last_message_preview}
        </p>
      </div>
    </Link>
  );
};

const groupByDay = (messages: ChatMessage[]) => {
  const groups: { day: string; items: ChatMessage[] }[] = [];
  for (const m of messages) {
    const day = dayjs(m.created_at).format('YYYY-MM-DD');
    if (groups[groups.length - 1]?.day !== day) groups.push({ day, items: [] });
    groups[groups.length - 1].items.push(m);
  }
  return groups;
};

// One chat bubble. React via the smiley next to it (always visible on touch
// screens, on hover otherwise) or double-click for ❤️; tapping your own
// reaction under the bubble removes it. `showStatus` = last message of the
// thread and mine: "Seen" once the other side has opened the thread.
const MessageBubble = ({
  m,
  showStatus,
  canReact,
  onReact,
}: {
  m: ChatMessage;
  showStatus: boolean;
  canReact: boolean;
  onReact: (messageId: string, emoji: Reaction | null) => void;
}) => {
  const { t } = useTranslation();
  const [pickerOpen, setPickerOpen] = React.useState(false);
  const myReaction = m.reactions.find((r) => r.mine)?.emoji;
  const pick = (emoji: Reaction) => {
    if (!canReact) return;
    onReact(m.id, myReaction === emoji ? null : emoji);
    setPickerOpen(false);
  };
  const grouped = m.reactions.reduce<
    { emoji: string; count: number; mine: boolean }[]
  >((acc, r) => {
    const g = acc.find((x) => x.emoji === r.emoji);
    if (g) {
      g.count += 1;
      g.mine ||= r.mine;
    } else acc.push({ ...r, count: 1 });
    return acc;
  }, []);

  return (
    <div
      className={cn(
        'group flex flex-col',
        m.mine ? 'items-end' : 'items-start'
      )}
    >
      <div
        className={cn(
          'flex max-w-[85%] items-center gap-1 sm:max-w-[70%]',
          m.mine && 'flex-row-reverse'
        )}
      >
        <div className={cn('relative min-w-0', grouped.length > 0 && 'mb-3')}>
          <div
            onDoubleClick={() => {
              window.getSelection()?.removeAllRanges();
              pick('❤️');
            }}
            className={cn(
              'rounded-2xl px-3.5 py-2 text-sm shadow-sm',
              m.mine
                ? 'rounded-br-md bg-primary text-primary-foreground'
                : 'rounded-bl-md border bg-card'
            )}
          >
            {m.image_url && (
              <a
                href={m.image_url}
                target='_blank'
                rel='noopener noreferrer'
                className='-mx-1.5 -mt-0.5 mb-1 block'
              >
                <img
                  src={m.image_url}
                  alt={t('messages.photo')}
                  loading='lazy'
                  className='max-h-72 w-full rounded-xl object-cover'
                />
              </a>
            )}
            {m.body && (
              <p className='whitespace-pre-wrap break-words'>{m.body}</p>
            )}
            <p
              className={cn(
                'mt-0.5 text-right text-[10px]',
                m.mine ? 'text-primary-foreground/70' : 'text-muted-foreground'
              )}
            >
              {formatTime(m.created_at)}
            </p>
          </div>
          {grouped.length > 0 && (
            <button
              type='button'
              disabled={!myReaction || !canReact}
              onClick={() => onReact(m.id, null)}
              title={myReaction ? t('messages.removeReaction') : undefined}
              aria-label={
                myReaction
                  ? t('messages.removeReaction')
                  : grouped.map((g) => g.emoji).join(' ')
              }
              className={cn(
                'absolute -bottom-3 flex items-center gap-0.5 rounded-full border bg-card px-1.5 py-0.5 text-xs leading-none shadow-sm enabled:hover:bg-muted',
                m.mine ? 'right-2' : 'left-2'
              )}
            >
              {grouped.map((g) => (
                <span key={g.emoji}>
                  {g.emoji}
                  {g.count > 1 && (
                    <span className='ml-0.5 text-muted-foreground'>
                      {g.count}
                    </span>
                  )}
                </span>
              ))}
            </button>
          )}
        </div>
        {canReact && (
          <Popover open={pickerOpen} onOpenChange={setPickerOpen}>
            <PopoverTrigger asChild>
              <Button
                variant='ghost'
                size='icon'
                className='h-7 w-7 shrink-0 text-muted-foreground opacity-0 transition-opacity focus-visible:opacity-100 group-hover:opacity-100 data-[state=open]:opacity-100 [@media(hover:none)]:opacity-60'
                aria-label={t('messages.react')}
              >
                <SmilePlus />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              side='top'
              className='flex w-auto gap-0.5 rounded-full p-1'
            >
              {REACTIONS.map((emoji) => (
                <button
                  key={emoji}
                  type='button'
                  onClick={() => pick(emoji)}
                  aria-label={emoji}
                  aria-pressed={myReaction === emoji}
                  className={cn(
                    'flex h-9 w-9 items-center justify-center rounded-full text-xl transition-transform hover:scale-125 hover:bg-muted',
                    myReaction === emoji && 'bg-secondary'
                  )}
                >
                  {emoji}
                </button>
              ))}
            </PopoverContent>
          </Popover>
        )}
      </div>
      {showStatus && (
        <p className='mt-0.5 flex items-center gap-1 px-1 text-[11px] text-muted-foreground'>
          {m.seen ? (
            <>
              <CheckCheck className='h-3.5 w-3.5 text-primary' />
              {t('messages.seen')}
            </>
          ) : (
            <>
              <Check className='h-3.5 w-3.5' />
              {t('messages.sent')}
            </>
          )}
        </p>
      )}
    </div>
  );
};

// Admin-started threads read as "Udomi me tim" for the user; the admin sees
// the user's name with a team badge.
const TeamAvatar = ({ className }: { className?: string }) => (
  <span
    className={cn(
      'flex shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground',
      className
    )}
  >
    <PawPrint className='h-1/2 w-1/2' />
  </span>
);

const TeamBadge = ({ label }: { label: string }) => (
  <Badge variant='secondary' className='gap-1 text-primary'>
    <BadgeCheck className='!size-3.5' /> {label}
  </Badge>
);

// Facts about the other person, so both sides can judge who they're
// talking to. Hidden in team threads.
const TrustStrip = ({ trust }: { trust: TrustInfo }) => {
  const { t } = useTranslation();
  const chip =
    'inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 whitespace-nowrap';
  return (
    <div
      className='flex flex-wrap gap-1.5 border-b bg-card px-3 py-2 text-[11px] text-muted-foreground sm:px-4'
      data-testid='trust-strip'
    >
      <span className={chip}>
        <CalendarDays className='h-3 w-3' />
        {t('trust.memberSince', { date: formatDate(trust.member_since) })}
      </span>
      <span className={chip}>
        <MailCheck className='h-3 w-3' />
        {trust.google_account
          ? t('trust.google')
          : trust.email_verified
            ? t('trust.emailVerified')
            : t('trust.emailUnverified')}
      </span>
      <span className={chip}>
        <Heart className='h-3 w-3' />
        {t('trust.rehomed', { count: trust.pets_rehomed })}
      </span>
      <span className={chip}>
        <PawPrint className='h-3 w-3' />
        {t('trust.active', { count: trust.active_pets })}
      </span>
      {trust.upheld_reports > 0 && (
        <span className={cn(chip, 'bg-destructive/10 text-destructive')}>
          <AlertTriangle className='h-3 w-3' />
          {t('trust.reports', { count: trust.upheld_reports })}
        </span>
      )}
    </div>
  );
};

export const Messages = () => {
  const { t } = useTranslation();
  const p = useMessagesPage();
  const c = p.conversation;
  const [confirmBlock, setConfirmBlock] = React.useState(false);
  const fileRef = React.useRef<HTMLInputElement>(null);
  const lastMessage = p.messages[p.messages.length - 1];
  const teamView = !!c?.is_support && c.role === 'participant';
  const otherName = c
    ? teamView
      ? t('messages.team')
      : publicName(c.other)
    : '';

  const list = (
    <div
      className={cn(
        'flex min-h-0 flex-col border-r bg-card md:flex',
        p.activeId ? 'hidden' : 'flex'
      )}
    >
      <div className='border-b px-4 py-4'>
        <h1 className='text-xl font-extrabold'>{t('messages.title')}</h1>
      </div>
      <div className='flex-1 overflow-y-auto p-2'>
        {p.conversationsLoading ? (
          <div className='flex justify-center py-10'>
            <Spinner />
          </div>
        ) : p.conversations.length === 0 ? (
          <p className='px-4 py-10 text-center text-sm text-muted-foreground'>
            {t('messages.empty')}
          </p>
        ) : (
          <>
            {p.conversations.map((conv) => (
              <ConversationItem
                key={conv.id}
                c={conv}
                active={conv.id === p.activeId}
              />
            ))}
            {p.hasMoreConversations && (
              <Button
                variant='ghost'
                size='sm'
                className='mt-1 w-full'
                loading={p.loadingMoreConversations}
                onClick={p.loadMoreConversations}
              >
                {t('messages.moreConversations')}
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );

  const thread = !p.activeId ? (
    <div className='hidden items-center justify-center p-8 md:flex'>
      <EmptyState
        icon={<MessageCircle />}
        title={t('messages.pickTitle')}
        description={t('messages.pickText')}
        className='border-0 bg-transparent'
      />
    </div>
  ) : p.conversationError ? (
    <div className='flex items-center justify-center p-8'>
      <EmptyState
        title={t('messages.notFound')}
        action={<Button onClick={p.back}>{t('common.back')}</Button>}
      />
    </div>
  ) : (
    <div className='flex min-h-0 flex-col'>
      <div className='flex items-center gap-3 border-b bg-card px-3 py-3 sm:px-4'>
        <Button
          variant='ghost'
          size='icon'
          className='md:hidden'
          onClick={p.back}
          aria-label={t('common.back')}
        >
          <ArrowLeft />
        </Button>
        {c && (
          <>
            {teamView ? (
              <div className='flex min-w-0 items-center gap-3'>
                <TeamAvatar className='h-10 w-10' />
                <div className='min-w-0'>
                  <p className='flex items-center gap-1.5 truncate font-semibold'>
                    {otherName} <TeamBadge label={t('messages.official')} />
                  </p>
                  <p className='truncate text-xs text-muted-foreground'>
                    {t('messages.officialHint')}
                  </p>
                </div>
              </div>
            ) : (
              <Link
                to={`/users/${c.other.id}`}
                className='flex min-w-0 items-center gap-3'
              >
                <UserAvatar
                  name={otherName}
                  url={c.other.avatar_url}
                  className='h-10 w-10'
                />
                <div className='min-w-0'>
                  <p className='flex items-center gap-1.5 truncate font-semibold'>
                    {otherName}{' '}
                    {isVerifiedShelter(c.other) && <ShelterBadge compact />}
                    {c.is_support && (
                      <TeamBadge label={t('messages.teamBadge')} />
                    )}
                  </p>
                  {c.listing && (
                    <p className='truncate text-xs text-muted-foreground'>
                      {c.listing.title}
                    </p>
                  )}
                </div>
              </Link>
            )}
            {c.listing && (
              <Button
                variant='outline'
                size='sm'
                className='ml-auto hidden sm:inline-flex'
                asChild
              >
                <Link to={`/animal/${c.listing.id}`}>
                  {t('messages.viewListing')}
                </Link>
              </Button>
            )}
            {!c.is_support && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant='ghost'
                    size='icon'
                    className={c.listing ? 'ml-auto sm:ml-0' : 'ml-auto'}
                    aria-label={t('common.more')}
                  >
                    <MoreVertical />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align='end'>
                  {c.blocked === 'me' ? (
                    <DropdownMenuItem onSelect={() => p.setBlocked(false)}>
                      <Ban /> {t('messages.unblock')}
                    </DropdownMenuItem>
                  ) : (
                    <DropdownMenuItem
                      destructive
                      onSelect={() => setConfirmBlock(true)}
                    >
                      <Ban /> {t('messages.block')}
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </>
        )}
      </div>
      {c?.other_trust && !c.is_support && <TrustStrip trust={c.other_trust} />}

      <div
        ref={p.scrollRef}
        onScroll={p.onScroll}
        className='flex-1 overflow-y-auto bg-background px-3 py-4 [overflow-anchor:none] sm:px-6'
      >
        {c?.application && <ApplicationCard application={c.application} />}
        {p.hasOlder && (
          <div className='flex justify-center'>
            <Button
              variant='outline'
              size='sm'
              loading={p.isLoadingOlder}
              onClick={p.loadOlder}
            >
              {t('messages.loadOlder')}
            </Button>
          </div>
        )}
        {p.messagesLoading ? (
          <div className='flex justify-center py-10'>
            <Spinner />
          </div>
        ) : (
          groupByDay(p.messages).map((g) => (
            <div key={g.day} className='flex flex-col gap-1.5'>
              <p className='my-3 self-center rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground'>
                {formatDate(g.day)}
              </p>
              {g.items.map((m) => (
                <MessageBubble
                  key={m.id}
                  m={m}
                  showStatus={m.mine && m.id === lastMessage?.id}
                  canReact={!c?.blocked && !c?.other_banned}
                  onReact={p.react}
                />
              ))}
            </div>
          ))
        )}
        <div ref={p.bottomRef} />
      </div>

      {c?.other_banned ? (
        <p className='border-t bg-muted p-4 text-center text-sm text-muted-foreground'>
          {t('messages.userUnavailable')}
        </p>
      ) : c?.blocked === 'me' ? (
        <div className='flex flex-wrap items-center justify-center gap-3 border-t bg-muted p-4 text-center text-sm text-muted-foreground'>
          {t('messages.youBlocked')}
          <Button
            size='sm'
            variant='outline'
            loading={p.isBlocking}
            onClick={() => p.setBlocked(false)}
          >
            {t('messages.unblock')}
          </Button>
        </div>
      ) : c?.blocked === 'other' ? (
        <p className='border-t bg-muted p-4 text-center text-sm text-muted-foreground'>
          {t('messages.cantReply')}
        </p>
      ) : (
        <form
          className='flex flex-wrap items-end gap-2 border-t bg-card p-3'
          onSubmit={(e) => {
            e.preventDefault();
            p.send();
          }}
        >
          {p.photo && (
            <div className='relative w-full'>
              <img
                src={p.photo}
                alt={t('messages.photo')}
                className='h-20 w-20 rounded-lg border object-cover'
              />
              <button
                type='button'
                onClick={p.removePhoto}
                aria-label={t('messages.removePhoto')}
                className='absolute left-[4.25rem] top-[-0.4rem] flex h-6 w-6 items-center justify-center rounded-full border bg-card shadow-sm hover:bg-muted'
              >
                <X className='h-3.5 w-3.5' />
              </button>
            </div>
          )}
          <input
            ref={fileRef}
            type='file'
            accept={IMAGE_ACCEPT}
            className='hidden'
            onChange={(e) => {
              p.attach(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          <Button
            type='button'
            variant='ghost'
            size='icon'
            className='h-11 w-11 shrink-0'
            loading={p.isUploading}
            disabled={!!p.photo}
            onClick={() => fileRef.current?.click()}
            aria-label={t('messages.addPhoto')}
          >
            {!p.isUploading && <ImagePlus />}
          </Button>
          <Textarea
            value={p.draft}
            onChange={(e) => p.setDraft(e.target.value)}
            onKeyDown={(e: React.KeyboardEvent) => {
              // Enter that confirms an IME composition isn't "send".
              if (
                e.key === 'Enter' &&
                !e.shiftKey &&
                !e.nativeEvent.isComposing
              ) {
                e.preventDefault();
                p.send();
              }
            }}
            rows={1}
            maxLength={2000}
            placeholder={t('messages.placeholder')}
            aria-label={t('messages.placeholder')}
            className='max-h-36 min-h-[44px] flex-1 resize-none'
          />
          <Button
            type='submit'
            size='icon'
            className='h-11 w-11 shrink-0'
            loading={p.isSending}
            disabled={(!p.draft.trim() && !p.photo) || p.isUploading}
            aria-label={t('messages.send')}
          >
            {!p.isSending && <SendHorizontal />}
          </Button>
        </form>
      )}
      <AlertDialog open={confirmBlock} onOpenChange={setConfirmBlock}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t('messages.blockTitle', { name: otherName })}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t('messages.blockText')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
            <AlertDialogAction destructive onClick={() => p.setBlocked(true)}>
              {t('messages.block')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );

  return (
    <div className='container max-w-6xl px-0 sm:px-4 sm:py-6'>
      <div className='grid h-[calc(100dvh-4rem)] overflow-hidden border-x bg-card sm:h-[calc(100dvh-7rem)] sm:rounded-xl sm:border sm:shadow-soft md:grid-cols-[320px_1fr]'>
        {list}
        {thread}
      </div>
    </div>
  );
};
