'use client'

import { ArrowDown, ArrowRight, ArrowUpRight, Check } from 'lucide-react'
import Image from 'next/image'
import { useRef } from 'react'
import { useLanguage } from '@/contexts/LanguageContext'
import HeroScene from './HeroScene'

const Hero = () => {
  const trackRef = useRef<HTMLElement>(null)
  const { t } = useLanguage()
  const whatsappNumber = '237676043968'
  const whatsappMessage = encodeURIComponent(t('hero.whatsapp.message'))

  const designPoints = [
    t('hero.story.design.point1'),
    t('hero.story.design.point2'),
    t('hero.story.design.point3'),
  ]
  const buildPoints = [
    t('hero.story.build.point1'),
    t('hero.story.build.point2'),
    t('hero.story.build.point3'),
  ]

  return (
    <section
      ref={trackRef}
      id="accueil"
      data-story-track
      className="story-track relative bg-ink"
    >
      <div className="story-viewport relative h-screen overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(196,163,90,0.18),transparent_45%),radial-gradient(ellipse_at_bottom_left,rgba(27,44,68,0.9),transparent_50%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:72px_72px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_40%,black,transparent)]" />
        <HeroScene />

        <div className="story-panels absolute inset-0 z-10">
          <article data-story-panel="0" className="story-panel absolute inset-0 flex items-center">
            <div className="container mx-auto h-full px-4 sm:px-6 lg:px-8">
              <div className="grid h-full grid-cols-12 items-center gap-5 lg:gap-12">
                <div data-story-copy className="col-span-12 space-y-5 text-center md:col-span-7 md:text-left lg:space-y-7">
                  <div data-story-line className="inline-flex items-center gap-3 rounded-full border border-gold/30 bg-white/5 px-5 py-2.5 backdrop-blur-sm">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    </span>
                    <span className="text-sm font-medium tracking-wide text-gold-light">
                      {t('hero.greeting')}
                    </span>
                  </div>

                  <div className="space-y-3">
                    <p data-story-line className="text-xs font-semibold uppercase tracking-[0.28em] text-gold sm:text-sm">
                      {t('hero.kicker')}
                    </p>
                    <h1 data-story-line className="font-display text-4xl font-bold leading-[0.98] tracking-tight text-white sm:text-5xl lg:text-7xl">
                      {t('hero.title')}
                    </h1>
                    <p data-story-line className="text-2xl font-medium leading-tight text-gold sm:text-3xl lg:text-4xl">
                      {t('hero.subtitle')}
                    </p>
                    <p data-story-line className="mx-auto max-w-xl text-base leading-relaxed text-stone-soft sm:text-lg md:mx-0">
                      {t('hero.description')}
                    </p>
                  </div>

                  <div data-story-line className="flex flex-wrap justify-center gap-6 pt-1 md:justify-start lg:gap-8">
                    {[
                      { value: '15+', label: t('hero.stats.projects') },
                      { value: '10+', label: t('hero.stats.clients') },
                      { value: '2+', label: t('hero.stats.experience') },
                    ].map((stat) => (
                      <div key={stat.label} className="text-center md:text-left">
                        <div className="mb-1 text-2xl font-bold text-gold sm:text-3xl">{stat.value}</div>
                        <div className="text-xs font-medium text-stone-soft sm:text-sm">{stat.label}</div>
                      </div>
                    ))}
                  </div>

                  <div data-story-line className="flex flex-col justify-center gap-3 pt-1 sm:flex-row md:justify-start">
                    <a
                      href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center justify-center gap-2 rounded-full bg-gold px-7 py-3.5 text-sm font-semibold text-ink shadow-gold transition-all hover:bg-gold-light sm:text-base"
                    >
                      {t('hero.cta')}
                      <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                    </a>
                    <a
                      href="#projets"
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 px-7 py-3.5 text-sm font-semibold text-white transition-all hover:border-gold/60 hover:text-gold-light sm:text-base"
                    >
                      {t('hero.portfolio')}
                      <ArrowUpRight className="h-5 w-5" />
                    </a>
                  </div>

                  <div className="relative mx-auto mt-4 h-24 w-20 overflow-hidden rounded-xl border border-gold/30 md:hidden">
                    <Image
                      src="/images/profile.jpg"
                      alt="Junior Koloko"
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </div>
                </div>

                <div className="col-span-5 hidden justify-self-end md:block">
                  <div data-story-portrait className="relative w-full max-w-[340px] lg:max-w-[390px]">
                    <div className="absolute -inset-5 rounded-[2.5rem] bg-gold/20 blur-3xl" />
                    <div className="relative aspect-[3/4] max-h-[70vh] overflow-hidden rounded-[2rem] border border-gold/30 bg-ink-mid shadow-2xl">
                      <Image
                        src="/images/profile.jpg"
                        alt="Junior Koloko, développeur web full stack"
                        fill
                        priority
                        sizes="(max-width: 1024px) 40vw, 30vw"
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/10 to-transparent" />
                      <div className="absolute bottom-5 left-5 right-5 rounded-2xl border border-gold/25 bg-ink/75 p-4 backdrop-blur-xl">
                        <h2 className="text-lg font-semibold text-white">Junior Koloko</h2>
                        <p className="text-sm text-gold-light">Full Stack · Douala</p>
                      </div>
                    </div>
                    <div className="absolute -right-3 top-5 rounded-full border border-gold/40 bg-ink px-4 py-2 text-sm font-medium text-gold-light shadow-xl">
                      Douala, Cameroun
                    </div>
                    <div className="absolute -bottom-3 -left-3 rounded-full bg-gold px-4 py-2 text-sm font-semibold text-ink shadow-gold">
                      15+ projets livrés
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 items-center gap-2 text-xs uppercase tracking-[0.2em] text-stone-soft md:flex">
              <ArrowDown className="h-4 w-4 animate-bounce text-gold" />
              <span>{t('hero.scroll')}</span>
            </div>
          </article>

          <article data-story-panel="1" className="story-panel absolute inset-0 flex items-center">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-12 items-center">
                <div data-story-copy className="col-span-12 max-w-xl space-y-6 text-center md:col-span-7 md:text-left">
                  <p data-story-line className="text-xs font-semibold uppercase tracking-[0.28em] text-gold sm:text-sm">
                    {t('hero.story.design.kicker')}
                  </p>
                  <h2 data-story-line className="font-display text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
                    {t('hero.story.design.title')}
                  </h2>
                  <p data-story-line className="text-lg leading-relaxed text-stone-soft">
                    {t('hero.story.design.description')}
                  </p>
                  <ul className="space-y-3 pt-2">
                    {designPoints.map((point) => (
                      <li key={point} data-story-line className="flex items-center justify-center gap-3 text-white/90 md:justify-start">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold/15 text-gold">
                          <Check className="h-4 w-4" />
                        </span>
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </article>

          <article data-story-panel="2" className="story-panel absolute inset-0 flex items-start pt-24 md:items-center md:pt-0">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-12 items-center">
                <div data-story-copy className="col-span-12 col-start-1 max-w-lg space-y-6 text-center md:col-span-5 md:col-start-8 md:text-left">
                  <p data-story-line className="text-xs font-semibold uppercase tracking-[0.28em] text-gold sm:text-sm">
                    {t('hero.story.build.kicker')}
                  </p>
                  <h2 data-story-line className="font-display text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
                    {t('hero.story.build.title')}
                  </h2>
                  <p data-story-line className="text-lg leading-relaxed text-stone-soft">
                    {t('hero.story.build.description')}
                  </p>
                  <ul className="space-y-3 pt-2">
                    {buildPoints.map((point) => (
                      <li key={point} data-story-line className="flex items-center justify-center gap-3 text-white/90 md:justify-start">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gold/15 text-gold">
                          <Check className="h-4 w-4" />
                        </span>
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </article>
        </div>

        <div className="absolute bottom-8 right-6 z-20 hidden flex-col gap-3 md:flex" aria-hidden="true">
          {[0, 1, 2].map((step) => (
            <span
              key={step}
              data-story-indicator={step}
              className="h-2 w-2 rounded-full border border-gold bg-transparent"
            />
          ))}
        </div>
      </div>
    </section>
  )
}

export default Hero
