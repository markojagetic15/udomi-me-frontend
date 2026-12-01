import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { FileSignature, Printer } from 'lucide-react';
import { Button, Card } from '_shared';

// Safety guidance, linked from every pet page and the adoption questionnaire.
// Hardcoded per language like the legal pages.

const Hr = () => (
  <>
    <section>
      <h2>Ako udomljavate</h2>
      <ul>
        <li>Upoznajte životinju uživo prije bilo kakvog dogovora.</li>
        <li>
          <b>Nikad ne plaćajte unaprijed</b> - ni "kaparu", ni prijevoz, ni
          "kurira". Životinja koju treba poslati nakon uplate najčešća je
          prevara.
        </li>
        <li>
          Pas mora biti čipiran prije promjene vlasnika. Tražite broj čipa i
          putovnicu ili iskaznicu, a promjenu vlasnika prijavite veterinaru radi
          upisa u Upisnik kućnih ljubimaca.
        </li>
        <li>
          Budite iskreni u upitniku za udomljavanje - dobar spoj je važniji od
          brzog dogovora.
        </li>
      </ul>
    </section>
    <section>
      <h2>Ako dajete na udomljavanje</h2>
      <ul>
        <li>
          Pročitajte upitnik i profil osobe (koliko je dugo član, je li već
          udomljavala) prije nego dogovorite susret.
        </li>
        <li>
          Ako možete, posjetite novi dom ili životinju odvedite osobno umjesto
          da je predate na parkiralištu.
        </li>
        <li>Ne žurite. Ako vam nešto ne odgovara, slobodno recite ne.</li>
        <li>
          Potpišite ugovor o udomljavanju i dogovorite da vam se udomitelj javi
          nakon nekoliko tjedana.
        </li>
        <li>
          Dogovorite da se životinja, ako je udomitelj ne može zadržati, vraća
          vama, a ne daje dalje ili prodaje.
        </li>
      </ul>
    </section>
    <section>
      <h2>Znakovi upozorenja</h2>
      <ul>
        <li>Traži se novac unaprijed ili naknada za "prijevoz".</li>
        <li>Osoba izbjegava susret ili videopoziv.</li>
        <li>Netko želi više životinja odjednom ili ih stalno traži.</li>
        <li>Pritisak i žurba ("danas ili nikad").</li>
        <li>Priča se ne slaže s fotografijama ili opisom.</li>
      </ul>
      <p>
        Ako vam nešto izgleda sumnjivo, prijavite ljubimca gumbom <b>Prijavi</b>{' '}
        na njegovoj stranici. Prijave pregledavamo i blokiramo račune koji krše
        pravila.
      </p>
    </section>
  </>
);

const En = () => (
  <>
    <section>
      <h2>If you are adopting</h2>
      <ul>
        <li>Meet the animal in person before agreeing to anything.</li>
        <li>
          <b>Never pay in advance</b> - no deposit, no transport fee, no
          "courier". A pet that will be shipped after you pay is the most common
          scam.
        </li>
        <li>
          Dogs must be microchipped before changing owner. Ask for the chip
          number and the pet passport, and have a vet record the change of owner
          in the Croatian pet register.
        </li>
        <li>
          Be honest in the adoption questionnaire - a good match matters more
          than a quick deal.
        </li>
      </ul>
    </section>
    <section>
      <h2>If you are rehoming</h2>
      <ul>
        <li>
          Read the questionnaire and the person's profile (how long they have
          been a member, whether they have adopted before) before meeting.
        </li>
        <li>
          If you can, visit the new home or bring the animal yourself instead of
          handing it over in a car park.
        </li>
        <li>Don't rush. If something feels wrong, it's fine to say no.</li>
        <li>
          Sign an adoption contract and agree that the adopter checks in after a
          few weeks.
        </li>
        <li>
          Agree that if the adopter can't keep the animal, it comes back to you
          rather than being passed on or sold.
        </li>
      </ul>
    </section>
    <section>
      <h2>Warning signs</h2>
      <ul>
        <li>Money is asked for up front, or for "transport".</li>
        <li>The person avoids meeting or a video call.</li>
        <li>
          Someone wants several animals at once, or keeps asking for more.
        </li>
        <li>Pressure and urgency ("today or never").</li>
        <li>The story doesn't match the photos or the description.</li>
      </ul>
      <p>
        If something looks wrong, report the pet with the <b>Report</b> button
        on its page. We review reports and block accounts that break the rules.
      </p>
    </section>
  </>
);

const PROSE =
  'flex flex-col gap-6 text-[15px] leading-relaxed text-foreground/85 [&_h2]:mb-2 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-foreground [&_li]:ml-5 [&_li]:list-disc [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-1.5';

export const SafeAdoption = () => {
  const { t, i18n } = useTranslation();
  return (
    <div className='container max-w-3xl py-8 sm:py-12'>
      <h1 className='text-3xl font-extrabold sm:text-4xl'>
        {t('safety.title')}
      </h1>
      <p className='mt-2 text-muted-foreground'>{t('safety.intro')}</p>
      <Card className='mt-8 p-6 sm:p-8'>
        <div className={PROSE}>{i18n.language === 'en' ? <En /> : <Hr />}</div>
      </Card>
      <Card className='mt-6 flex flex-col gap-4 p-6 sm:flex-row sm:items-center'>
        <span className='flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary'>
          <FileSignature className='h-6 w-6' />
        </span>
        <div className='flex-1'>
          <h2 className='font-display text-lg font-bold'>
            {t('safety.contractTitle')}
          </h2>
          <p className='text-sm text-muted-foreground'>
            {t('safety.contractText')}
          </p>
        </div>
        <Button asChild>
          <Link to='/safe-adoption/contract'>{t('safety.openContract')}</Link>
        </Button>
      </Card>
    </div>
  );
};

const Line = ({ label }: { label: string }) => (
  <div className='flex items-end gap-2'>
    <span className='shrink-0'>{label}:</span>
    <span className='h-5 flex-1 border-b border-dotted border-foreground/50' />
  </div>
);

const CONTRACT = {
  hr: {
    title: 'Ugovor o udomljavanju',
    giver: 'Davatelj',
    adopter: 'Udomitelj',
    person: ['Ime i prezime', 'Adresa', 'Telefon', 'Br. osobne iskaznice'],
    animal: 'Životinja',
    animalFields: [
      'Ime',
      'Vrsta i pasmina',
      'Spol i dob',
      'Broj mikročipa',
      'Cijepljenja',
      'Sterilizacija / kastracija',
    ],
    terms: 'Udomitelj se obvezuje',
    duties: [
      'životinji osigurati primjerenu hranu, vodu, smještaj, veterinarsku skrb i kretanje, u skladu sa Zakonom o zaštiti životinja;',
      'bez odgode kod veterinara prijaviti promjenu vlasnika (ako je životinja čipirana);',
      'životinju ne prodavati, ne davati dalje i ne koristiti za uzgoj;',
      'ako životinju više ne može zadržati, vratiti je davatelju ili s njim dogovoriti novi dom;',
      'javiti se davatelju s novostima o životinji nakon otprilike mjesec dana te dopustiti dogovoreni posjet.',
    ],
    fee: 'Udomljavanje je besplatno / naknada za troškove iznosi ______ € (zaokružiti).',
    notes: 'Dodatne napomene',
    place: 'Mjesto i datum',
    sign: 'Potpis',
    disclaimer:
      'Predložak je informativan i nije pravni savjet. Udomi me nije strana ovog ugovora. Svaka strana zadržava po jedan primjerak.',
  },
  en: {
    title: 'Adoption contract',
    giver: 'Rehomer',
    adopter: 'Adopter',
    person: ['Full name', 'Address', 'Phone', 'ID card no.'],
    animal: 'Animal',
    animalFields: [
      'Name',
      'Species and breed',
      'Sex and age',
      'Microchip number',
      'Vaccinations',
      'Spayed / neutered',
    ],
    terms: 'The adopter agrees to',
    duties: [
      'provide suitable food, water, shelter, veterinary care and exercise, as required by the Animal Protection Act;',
      'have a vet record the change of owner without delay (if the animal is microchipped);',
      'not sell the animal, pass it on, or use it for breeding;',
      'if they can no longer keep the animal, return it to the rehomer or agree a new home with them;',
      'send the rehomer an update after about a month and allow an agreed visit.',
    ],
    fee: 'The adoption is free / the cost contribution is ______ € (circle one).',
    notes: 'Additional notes',
    place: 'Place and date',
    sign: 'Signature',
    disclaimer:
      'This template is for information only and is not legal advice. Udomi me is not a party to this contract. Each party keeps one copy.',
  },
};

// Printable template; #print-area is the only thing printed (global.css).
export const AdoptionContract = () => {
  const { t, i18n } = useTranslation();
  const c = CONTRACT[i18n.language === 'en' ? 'en' : 'hr'];
  return (
    <div className='container max-w-3xl py-8 sm:py-12'>
      <div className='mb-6 flex flex-wrap items-center gap-3 print:hidden'>
        <Button variant='outline' asChild>
          <Link to='/safe-adoption'>{t('common.back')}</Link>
        </Button>
        <Button onClick={() => window.print()}>
          <Printer /> {t('safety.print')}
        </Button>
      </div>
      <Card
        id='print-area'
        className='flex flex-col gap-6 p-6 text-sm sm:p-10 print:border-0 print:p-0 print:shadow-none'
      >
        <h1 className='text-center font-display text-2xl font-extrabold'>
          {c.title}
        </h1>
        <div className='grid gap-6 sm:grid-cols-2 print:grid-cols-2'>
          {[c.giver, c.adopter].map((who) => (
            <div key={who} className='flex flex-col gap-3'>
              <h2 className='font-bold'>{who}</h2>
              {c.person.map((f) => (
                <Line key={f} label={f} />
              ))}
            </div>
          ))}
        </div>
        <div className='flex flex-col gap-3'>
          <h2 className='font-bold'>{c.animal}</h2>
          <div className='grid gap-3 sm:grid-cols-2 print:grid-cols-2'>
            {c.animalFields.map((f) => (
              <Line key={f} label={f} />
            ))}
          </div>
        </div>
        <div>
          <h2 className='mb-2 font-bold'>{c.terms}:</h2>
          <ol className='ml-5 flex list-decimal flex-col gap-1.5'>
            {c.duties.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ol>
        </div>
        <p>{c.fee}</p>
        <div className='flex flex-col gap-3'>
          <h2 className='font-bold'>{c.notes}</h2>
          <span className='h-5 border-b border-dotted border-foreground/50' />
          <span className='h-5 border-b border-dotted border-foreground/50' />
        </div>
        <Line label={c.place} />
        <div className='grid grid-cols-2 gap-10 pt-6'>
          {[c.giver, c.adopter].map((who) => (
            <div key={who} className='flex flex-col gap-1 text-center'>
              <span className='h-10 border-b border-foreground/60' />
              <span>
                {c.sign} ({who.toLowerCase()})
              </span>
            </div>
          ))}
        </div>
        <p className='text-xs text-muted-foreground'>{c.disclaimer}</p>
      </Card>
    </div>
  );
};
