import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Printer } from 'lucide-react';
import { categoryEmoji } from '_entities/listing';
import { Button, formatAge, formatDate, PageLoader } from '_shared';
import { ErrorPage } from '_pages/error';
import { usePoster } from '../hooks';

const TEAR_OFFS = 8;

// Sized in mm so the screen preview matches the printed A4 page. Only
// #print-area is printed (global.css); @page is set while this page is open.
export const LostPoster = () => {
  const { t } = useTranslation();
  const p = usePoster();
  if (p.isLoading) return <PageLoader />;
  if (p.unavailable || !p.listing) return <ErrorPage code={404} />;
  const l = p.listing;
  const type = l.listing_type as 'lost' | 'found';
  const age = formatAge(l.date_of_birth, t);
  const place = l.address || l.city;
  const facts = [
    `${categoryEmoji(l.category)} ${t(`category.${l.category}`)}`,
    l.breed,
    l.gender !== 'unknown' ? t(`gender.${l.gender}`) : null,
    age,
    l.size ? `${l.size} kg` : null,
  ].filter(Boolean);

  return (
    <div className='container flex flex-col items-center gap-6 py-8'>
      <style>{'@page { size: A4 portrait; margin: 10mm; }'}</style>
      <div className='flex w-full max-w-[190mm] flex-wrap items-center justify-between gap-3 print:hidden'>
        <Button variant='ghost' asChild>
          <Link to={`/animal/${l.id}`}>
            <ArrowLeft /> {t('poster.back')}
          </Link>
        </Button>
        <Button onClick={p.print}>
          <Printer /> {t('poster.print')}
        </Button>
        <p className='w-full text-sm text-muted-foreground'>
          {t('poster.hint')}
        </p>
      </div>

      <div className='w-full overflow-x-auto'>
        <article
          id='print-area'
          className='mx-auto flex h-[277mm] w-[190mm] flex-col border bg-white text-black shadow-soft print:border-0 print:shadow-none'
        >
          <header
            className={
              type === 'lost'
                ? 'bg-[#c2410c] py-[5mm] text-center text-white'
                : 'bg-[#15803d] py-[5mm] text-center text-white'
            }
            style={{
              printColorAdjust: 'exact',
              WebkitPrintColorAdjust: 'exact',
            }}
          >
            <h1 className='text-[22mm] font-black uppercase leading-none tracking-wide'>
              {t(`poster.heading.${type}.${l.gender ?? 'unknown'}`)}
            </h1>
          </header>

          <div className='flex min-h-0 flex-1 flex-col gap-[4mm] px-[8mm] pt-[5mm]'>
            {p.image && (
              <img
                src={p.image}
                alt={l.title}
                className='h-[95mm] w-full rounded-[3mm] object-cover'
              />
            )}
            <div>
              <h2 className='text-[11mm] font-extrabold leading-tight'>
                {l.title}
              </h2>
              <p className='mt-[1mm] text-[5mm]'>{facts.join(' · ')}</p>
              {(l.event_date || place) && (
                <p className='mt-[1mm] text-[5mm] font-semibold'>
                  {t(`poster.when.${type}`, {
                    details: [l.event_date && formatDate(l.event_date), place]
                      .filter(Boolean)
                      .join(' · '),
                  })}
                </p>
              )}
            </div>
            <p className='line-clamp-5 whitespace-pre-line text-[4.2mm] leading-snug'>
              {l.description}
            </p>

            <div className='mt-auto flex items-center gap-[5mm] rounded-[3mm] border-[0.6mm] border-black p-[4mm]'>
              <div className='min-w-0 flex-1'>
                <p className='text-[5mm] font-bold'>
                  {t(`poster.call.${type}`)}
                </p>
                {l.phone_number ? (
                  <p className='text-[11mm] font-black leading-tight'>
                    {l.phone_number}
                  </p>
                ) : (
                  <p className='text-[5mm]'>{t('poster.noPhone')}</p>
                )}
                <p className='mt-[1mm] text-[3.6mm]'>
                  {t('poster.scan')}{' '}
                  <span className='font-semibold'>{p.shortUrl}</span>
                </p>
              </div>
              {p.qr && (
                <img src={p.qr} alt='' className='h-[34mm] w-[34mm] shrink-0' />
              )}
            </div>
          </div>

          {/* Tear-off strips with the number, for passers-by. */}
          {l.phone_number ? (
            <div className='mt-[4mm] grid h-[34mm] grid-cols-8 border-t-[0.4mm] border-dashed border-black'>
              {Array.from({ length: TEAR_OFFS }, (_, i) => (
                <div
                  key={i}
                  className='flex items-center justify-center border-r-[0.4mm] border-dashed border-black last:border-r-0'
                >
                  <p className='-rotate-90 whitespace-nowrap text-[3.4mm] font-bold leading-tight'>
                    {l.phone_number}
                    <br />
                    <span className='font-normal'>{l.title.slice(0, 18)}</span>
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className='h-[6mm]' />
          )}
        </article>
      </div>
    </div>
  );
};
