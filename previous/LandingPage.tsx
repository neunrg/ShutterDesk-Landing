import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { DEFAULT_PRICING } from '../../shared/catalog';
import { BrandMark, Icon, ICONS } from '../components/Brand';
import { ThemeButton } from '../components/ThemeSwitch';
import { IconFrame, Ticks } from '../components/Visuals';
import { tag } from '../components/ui';
import { fetchTrialDays } from '../lib/billing';
import { HEADLINE, HIGHLIGHTS, KINDS, MESSAGES, NAME, questions } from '../lib/landing';

const PILL = 'inline-flex items-center justify-center gap-2 rounded-badge font-medium whitespace-nowrap outline-none transition-opacity focus-visible:shadow-focus hover:opacity-85';
const DARK = `${PILL} bg-inverse text-inverse-foreground`;
const LIGHT = `${PILL} bg-muted text-foreground`;
const WRAP = 'mx-auto w-full max-w-[84rem] px-5 sm:px-8 lg:px-10';
const SECTION = `${WRAP} scroll-mt-16 pt-24 sm:pt-32 lg:pt-40`;
const H2 = 'text-[2rem] leading-[1.12] font-normal tracking-[-0.03em] text-balance text-foreground sm:text-[2.5rem] lg:text-5xl';
const NAV: Array<[string, string]> = [['#highlights', 'What changes'], ['#kinds', 'Who it is for'], ['#trial', 'Free trial'], ['#questions', 'Questions']];

// Heading on the left, what it means on the right.
function Opening({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid items-end gap-x-10 gap-y-4 lg:grid-cols-2">
      <h2 className={`${H2} max-w-xl`}>{title}</h2>
      <p className="max-w-md text-base leading-7 text-pretty text-muted-foreground">{children}</p>
    </div>
  );
}

const TONES = ['bg-palette-blue-soft text-palette-blue-soft-foreground', 'bg-palette-orange-soft text-palette-orange-soft-foreground', 'bg-palette-rose-soft text-palette-rose-soft-foreground', 'bg-palette-purple-soft text-palette-purple-soft-foreground', 'bg-palette-emerald-soft text-palette-emerald-soft-foreground', 'bg-palette-yellow-soft text-palette-yellow-soft-foreground'];

// The problem, in the words it arrives in.
function Messages() {
  return (
    <section aria-labelledby="messages" className="mt-12 rounded-[1.25rem] bg-muted p-4 pt-7 sm:mt-16 sm:rounded-[2rem] sm:p-8 lg:p-12">
      <h2 id="messages" className="px-1 text-xl font-normal tracking-[-0.02em] text-foreground sm:text-2xl">You have had these messages</h2>
      <ul className="mt-5 grid gap-3 sm:mt-7 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 lg:gap-5">
        {MESSAGES.map(({ from, at, text }, index) => (
          <li key={from} className={`flex flex-col rounded-card rounded-bl-none border border-card-border bg-card p-5 lg:p-6 ${index % 3 === 1 ? 'lg:translate-y-6' : ''}`}>
            <p className="flex items-center gap-2.5 text-sm">
              <span aria-hidden="true" className={`grid size-8 shrink-0 place-items-center rounded-badge text-xs font-semibold ${TONES[index]}`}>{from.slice(0, 1)}</span>
              <span className="flex-1 font-medium text-foreground">{from}</span>
              <span className="text-xs text-muted-foreground">{at}</span>
            </p>
            <p className="mt-4 text-lg leading-7 text-pretty text-foreground">{text}</p>
          </li>
        ))}
      </ul>
      <p className="mt-7 px-1 text-base text-muted-foreground sm:mt-9 lg:mt-14">None of them is about photography. All of them cost you work.</p>
    </section>
  );
}

function Trial({ days }: { days: number }) {
  const facts: Array<[string, ReactNode]> = [
    ['What is open', 'Everything, for you and your team'],
    ['Card or payment', 'Not asked for'],
    ['Your records after it', 'Kept, and yours to download'],
    ['Pricing', <span key="soon" className={tag('blue')}>Coming soon</span>],
  ];
  return (
    <section id="trial" className={SECTION}>
      <div className="grid gap-x-16 gap-y-10 rounded-[1.25rem] bg-muted px-6 py-10 sm:rounded-[2rem] sm:px-12 sm:py-14 lg:grid-cols-2 lg:px-16 lg:py-20">
        <div>
          <h2 className={H2}>{days} days free. Try it on a real shoot</h2>
          {/* One mark for each day of the trial. */}
          <span className="mt-8 block max-w-md"><Ticks done={days} total={days} marks={Math.min(45, days)} className="h-10" /></span>
          <Link to="/signup" className={`${DARK} mt-8 h-12 px-6 text-[15px]`}>Start free for {days} days</Link>
        </div>
        <dl className="self-end divide-y divide-control-border border-y border-control-border text-base">
          {facts.map(([label, value]) => (
            <div key={label} className="py-4 sm:flex sm:items-center sm:justify-between sm:gap-6">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="text-foreground max-sm:mt-0.5">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export default function LandingPage() {
  const [menu, setMenu] = useState(false);
  const [days, setDays] = useState(DEFAULT_PRICING.trialDays);
  useEffect(() => {
    fetchTrialDays()
      .then(setDays)
      .catch(() => undefined); // the default stays on screen
  }, []);

  return (
    <div className="min-h-screen overflow-x-clip bg-canvas text-foreground">
      <a href="#main" className={`${DARK} fixed top-3 left-3 z-toast h-10 -translate-y-20 px-5 text-sm focus:translate-y-0`}>
        Skip to content
      </a>
      <header className="sticky top-0 z-sticky border-b border-border bg-canvas">
        <div className={`${WRAP} flex h-16 items-center gap-2`}>
          <a href="#main" className="flex items-center gap-2.5 rounded-control text-base font-semibold tracking-tight whitespace-nowrap">
            <BrandMark /> {NAME}
          </a>
          <nav aria-label="Sections" className="mx-auto hidden gap-7 text-sm font-medium text-muted-foreground lg:flex">
            {NAV.map(([href, label]) => (
              <a key={href} href={href} className="rounded-control transition-colors hover:text-foreground">{label}</a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1 lg:ml-0">
            <ThemeButton className="max-[21rem]:hidden" />
            <Link to="/login" className="rounded-control px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors max-[26.5rem]:hidden hover:text-muted-foreground">Sign in</Link>
            <Link to="/signup" className={`${DARK} h-9 px-4 text-sm`}>
              <span className="sm:hidden">Try free</span>
              <span className="hidden sm:inline">Start free trial</span>
            </Link>
            <button type="button" aria-expanded={menu} aria-controls="menu" aria-label={menu ? 'Close menu' : 'Open menu'} onClick={() => setMenu(!menu)} className="-mr-2 grid size-10 place-items-center rounded-control lg:hidden">
              <Icon path={menu ? ICONS.close : ICONS.menu} className="size-5" />
            </button>
          </div>
        </div>
        <nav id="menu" aria-label="Menu" hidden={!menu} className="border-t border-border lg:hidden">
          <ul className={`${WRAP} divide-y divide-border py-1`}>
            {NAV.map(([href, label]) => (
              <li key={href}>
                <a href={href} onClick={() => setMenu(false)} className="block py-3.5 text-base">{label}</a>
              </li>
            ))}
            <li>
              <Link to="/login" className="block py-3.5 text-base">Sign in</Link>
            </li>
          </ul>
        </nav>
      </header>

      <main id="main">
        <section className={`${WRAP} pt-12 sm:pt-20 lg:pt-24`}>
          <h1 className="max-w-5xl text-[2.25rem] leading-[1.08] font-normal tracking-[-0.035em] text-balance sm:text-6xl lg:text-[4.25rem]">{HEADLINE}</h1>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-7 lg:mt-9">
            <p className="max-w-lg text-base leading-7 text-pretty text-muted-foreground sm:text-lg sm:leading-8">In a busy season a call, a date or a balance slips. {NAME} keeps hold of all of it, so you can go and shoot.</p>
            <div className="w-full sm:w-auto">
              <div className="flex gap-2.5 sm:gap-3">
                <Link to="/signup" className={`${DARK} h-12 flex-1 px-3 text-[15px] sm:flex-none sm:px-6`}>Start free for {days} days</Link>
                <a href="#highlights" className={`${LIGHT} h-12 flex-1 px-3 text-[15px] sm:flex-none sm:px-6`}>What changes</a>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">No card. No payment. Everything open.</p>
            </div>
          </div>
          <Messages />
        </section>

        <section id="highlights" className={SECTION}>
          <Opening title="A season where nothing slips">The work stays the same. The chasing, the guessing and the late-night checking do not.</Opening>
          <ul className="mt-10 grid gap-x-10 border-t border-border sm:grid-cols-2 lg:mt-14 lg:grid-cols-3">
            {HIGHLIGHTS.map(({ icon, title, text }) => (
              <li key={title} className="border-b border-border py-7 lg:py-9">
                <IconFrame icon={icon} size="lg" />
                <h3 className="mt-5 text-xl font-medium tracking-[-0.01em] text-foreground">{title}</h3>
                <p className="mt-1.5 max-w-xs text-base leading-7 text-pretty text-muted-foreground">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="kinds" className={SECTION}>
          <Opening title="For every kind of photography business">One person or a team of twenty. Only the kind of shoot changes, the work around it is the same.</Opening>
          <ul className="mt-10 grid border-t border-border sm:grid-cols-2 sm:gap-x-10 lg:mt-14 lg:grid-cols-4">
            {KINDS.map(([name, text]) => (
              <li key={name} className="border-b border-border py-5">
                <h3 className="text-base font-medium text-foreground">{name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <Trial days={days} />

        <section id="questions" className={SECTION}>
          <div className="grid gap-8 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
            <h2 className={H2}>Before you ask</h2>
            <div className="divide-y divide-border border-y border-border">
              {questions(days).map(([question, answer]) => (
                <details key={question} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-control py-5 text-base font-medium outline-none focus-visible:shadow-focus sm:text-lg [&::-webkit-details-marker]:hidden">
                    <h3 className="text-pretty">{question}</h3>
                    <span className="grid size-8 shrink-0 place-items-center rounded-badge bg-muted text-foreground">
                      <Icon path={ICONS.plus} className="size-4 transition-transform duration-200 group-open:rotate-45" />
                    </span>
                  </summary>
                  <p className="max-w-xl pb-6 text-base leading-7 text-pretty text-muted-foreground">{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className={`${WRAP} py-24 sm:py-32 lg:py-40`}>
          <div className="flex flex-col items-start justify-between gap-8 rounded-[1.25rem] bg-inverse px-6 py-12 text-inverse-foreground sm:rounded-[2rem] sm:px-12 sm:py-16 lg:flex-row lg:items-end lg:px-16 lg:py-20">
            <h2 className="max-w-xl text-[2rem] leading-[1.12] font-normal tracking-[-0.03em] text-balance sm:text-[2.5rem] lg:text-5xl">Your next shoot is a good place to start</h2>
            <Link to="/signup" className={`${PILL} h-12 bg-canvas px-7 text-[15px] text-foreground`}>
              Start free trial <Icon path={ICONS.arrow} className="size-4" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className={`${WRAP} flex flex-wrap items-start justify-between gap-x-16 gap-y-8 py-12`}>
          <div>
            <p className="flex items-center gap-2.5 text-base font-semibold tracking-tight">
              <BrandMark className="size-7" /> {NAME}
            </p>
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">Studio management software for photographers and filmmakers in India.</p>
          </div>
          <ul className="grid grid-cols-2 gap-x-14 gap-y-3 text-sm text-muted-foreground">
            {NAV.map(([href, label]) => (
              <li key={href}><a href={href} className="hover:text-foreground">{label}</a></li>
            ))}
            <li><Link to="/login" className="hover:text-foreground">Sign in</Link></li>
            <li><Link to="/signup" className="hover:text-foreground">Start free trial</Link></li>
          </ul>
        </div>
      </footer>
    </div>
  );
}
