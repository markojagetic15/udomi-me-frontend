import { useTranslation } from 'react-i18next';
import { Eye, Hourglass, User as UserIcon } from 'lucide-react';
import { categoryEmoji, firstImage } from '_entities/listing';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  formatDateTime,
  Pagination,
  Spinner,
} from '_shared';
import { useApprovalsTab } from '../hooks';
import { ReviewListingButtons } from './parts';

// Posts waiting for an admin before going public (oldest first): a private
// user's first adoption post, or one whose text reads like a sale.
export const ApprovalsTab = ({
  onOpenListing,
  onOpenUser,
}: {
  onOpenListing: (id: string) => void;
  onOpenUser: (id: string) => void;
}) => {
  const { t } = useTranslation();
  const p = useApprovalsTab();
  if (p.isLoading) return <Spinner />;
  if (!p.listings.length)
    return (
      <EmptyState
        icon={<Hourglass />}
        title={t('admin.noApprovals')}
        description={t('admin.noApprovalsText')}
      />
    );
  return (
    <div className='flex flex-col gap-3'>
      {p.listings.map((l) => {
        const img = firstImage(l);
        return (
          <Card
            key={l.id}
            className='flex flex-col gap-4 p-4 sm:flex-row'
            data-testid='approval-item'
          >
            {img ? (
              <img
                src={img}
                alt=''
                className='h-28 w-full shrink-0 rounded-lg object-cover sm:w-36'
              />
            ) : (
              <span className='flex h-28 w-full shrink-0 items-center justify-center rounded-lg bg-muted text-3xl sm:w-36'>
                {categoryEmoji(l.category)}
              </span>
            )}
            <div className='flex min-w-0 flex-1 flex-col gap-2'>
              <div className='flex flex-wrap items-center gap-2'>
                <p className='font-display text-lg font-bold'>{l.title}</p>
                <Badge
                  variant={
                    l.review_reason === 'selling_words'
                      ? 'destructive'
                      : 'secondary'
                  }
                >
                  {t(
                    `admin.reviewReason.${l.review_reason ?? 'first_listing'}`
                  )}
                </Badge>
              </div>
              {l.user && (
                <button
                  type='button'
                  onClick={() => onOpenUser(l.user!.id)}
                  className='flex items-center gap-1.5 self-start text-sm text-muted-foreground hover:underline'
                >
                  <UserIcon className='h-3.5 w-3.5' />
                  {l.user.first_name} {l.user.last_name} ({l.user.email})
                  {!l.user.is_verified && (
                    <Badge variant='outline'>{t('admin.unverified')}</Badge>
                  )}
                </button>
              )}
              <p className='line-clamp-3 whitespace-pre-line text-sm'>
                {l.description}
              </p>
              <div className='mt-auto flex flex-wrap items-center gap-2'>
                <span className='mr-auto text-xs text-muted-foreground'>
                  {formatDateTime(l.created_at)}
                </span>
                <Button
                  size='sm'
                  variant='ghost'
                  onClick={() => onOpenListing(l.id)}
                >
                  <Eye /> {t('admin.details')}
                </Button>
                <ReviewListingButtons listing={l} />
              </div>
            </div>
          </Card>
        );
      })}
      <Pagination
        page={p.page}
        totalPages={p.totalPages}
        onChange={p.setPage}
      />
    </div>
  );
};
