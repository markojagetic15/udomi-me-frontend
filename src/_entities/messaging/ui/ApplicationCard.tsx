import { useTranslation } from 'react-i18next';
import { ClipboardList } from 'lucide-react';
import { formatDate } from '_shared';
import { ConversationSummary } from '../model';

// The adoption questionnaire, pinned at the top of the thread.
export const ApplicationCard = ({
  application: a,
}: {
  application: NonNullable<ConversationSummary['application']>;
}) => {
  const { t } = useTranslation();
  const yesNo = (v: boolean | undefined) =>
    v ? t('common.yes') : t('common.no');
  const rows: [string, string][] = [
    [t('application.housing'), t(`application.housingType.${a.housing}`)],
    [t('application.hasYard'), yesNo(a.has_yard)],
    [t('application.renting'), yesNo(a.renting)],
    ...(a.renting
      ? ([[t('application.landlordOk'), yesNo(a.landlord_ok)]] as [
          string,
          string,
        ][])
      : []),
    [t('application.hasChildren'), yesNo(a.has_children)],
    [
      t('application.hoursAlone'),
      t('application.hours', { count: a.hours_alone }),
    ],
    [t('application.otherPets'), a.other_pets || '-'],
    [t('application.experience'), a.experience || '-'],
  ];
  return (
    <div className='mx-auto mb-2 w-full max-w-xl rounded-xl border bg-card p-4 text-sm shadow-sm'>
      <p className='mb-3 flex items-center gap-2 font-semibold'>
        <ClipboardList className='h-4 w-4 text-primary' />
        {t('application.cardTitle')}
        <span className='ml-auto text-xs font-normal text-muted-foreground'>
          {formatDate(a.submitted_at)}
        </span>
      </p>
      <dl className='grid gap-x-4 gap-y-1.5 sm:grid-cols-[auto_1fr]'>
        {rows.map(([k, v]) => (
          <div key={k} className='contents'>
            <dt className='text-muted-foreground'>{k}</dt>
            <dd className='whitespace-pre-wrap break-words font-medium'>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
};
