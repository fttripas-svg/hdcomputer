import {
  ArrowRight,
  Clock,
  Code2,
  CreditCard,
  Database,
  Gamepad2,
  Handshake,
  Headphones,
  Laptop,
  Monitor,
  Network,
  Printer,
  ShieldCheck,
  Ship,
  ShoppingCart,
  Smartphone,
  Trophy,
  Tv,
  Users,
  Wrench,
  Zap,
} from 'lucide-react';
import { IMAGES } from '../data/siteData';
import type { AppLanguageCode } from '../lib/clientAccountService';

interface HomeFlyerCopy {
  kicker: string;
  headlineLine1: string;
  headlineLine2: string;
  headlineAccent: string;
  subtitle: string;
  trust1: string;
  trust2: string;
  trust3: string;
  cta: string;
  sectionTitle: string;
  cards: Array<{ title: string; subtitle: string }>;
  footer1: string;
  footer2: string;
  footer3: string;
  footer4: string;
  footerCta: string;
  tagline: string;
}

const HOME_FLYER_COPY: Record<Exclude<AppLanguageCode, 'pt'>, HomeFlyerCopy> = {
  en: {
    kicker: 'Projects & Highlights',
    headlineLine1: 'Technological Innovation',
    headlineLine2: 'for a Connected',
    headlineAccent: 'World',
    subtitle:
      'Complete IT solutions, from consulting to sales, with specialized technical support.',
    trust1: 'Guaranteed Quality',
    trust2: 'Specialized Support',
    trust3: 'Trusted Partnership',
    cta: 'Explore Our Projects',
    sectionTitle: 'Projects & Highlights',
    cards: [
      { title: 'IT Consulting', subtitle: 'Strategy & digital solutions' },
      { title: 'IT Services', subtitle: 'Networks & infrastructure' },
      { title: 'Web Projects', subtitle: 'Websites & applications' },
      { title: 'Workshop & Repair', subtitle: 'Professional maintenance' },
      { title: 'PC Building', subtitle: 'Custom performance' },
      { title: 'Import & Export', subtitle: 'Connecting markets' },
      { title: 'Store', subtitle: 'Technology within reach' },
    ],
    footer1: 'Satisfied Clients',
    footer2: 'Service Excellence',
    footer3: 'Cutting-Edge Tech',
    footer4: 'Always-On Support',
    footerCta: 'Contact Us',
    tagline: 'Technology within your reach',
  },
  fr: {
    kicker: 'Projets & À la une',
    headlineLine1: 'Innovation Technologique',
    headlineLine2: 'pour un Monde',
    headlineAccent: 'Connecté',
    subtitle:
      'Solutions informatiques complètes, du conseil à la vente, avec support technique spécialisé.',
    trust1: 'Qualité Garantie',
    trust2: 'Support Spécialisé',
    trust3: 'Partenariat Fiable',
    cta: 'Découvrir Nos Projets',
    sectionTitle: 'Projets & À la une',
    cards: [
      { title: 'Conseil IT', subtitle: 'Stratégie & solutions' },
      { title: 'Services IT', subtitle: 'Réseaux & infrastructure' },
      { title: 'Projets Web', subtitle: 'Sites & applications' },
      { title: 'Atelier & Réparation', subtitle: 'Maintenance pro' },
      { title: 'Montage de PC', subtitle: 'Performance sur mesure' },
      { title: 'Import & Export', subtitle: 'Connecter les marchés' },
      { title: 'Boutique', subtitle: 'La tech à portée' },
    ],
    footer1: 'Clients Satisfaits',
    footer2: 'Excellence de Service',
    footer3: 'Haute Technologie',
    footer4: 'Support Continu',
    footerCta: 'Contactez-nous',
    tagline: 'La technologie à votre portée',
  },
  sw: {
    kicker: 'Miradi & Vipengele Muhimu',
    headlineLine1: 'Ubunifu wa Teknolojia',
    headlineLine2: 'kwa Dunia',
    headlineAccent: 'Iliyounganishwa',
    subtitle:
      'Suluhisho kamili za TEHAMA, kuanzia ushauri hadi mauzo, na msaada maalum wa kiufundi.',
    trust1: 'Ubora Uliothibitishwa',
    trust2: 'Msaada Maalum',
    trust3: 'Ushirikiano wa Kuaminika',
    cta: 'Tazama Miradi Yetu',
    sectionTitle: 'Miradi & Vipengele Muhimu',
    cards: [
      { title: 'Ushauri wa TEHAMA', subtitle: 'Mkakati & suluhisho' },
      { title: 'Huduma za TEHAMA', subtitle: 'Mitandao & miundombinu' },
      { title: 'Miradi ya Wavuti', subtitle: 'Tovuti & programu' },
      { title: 'Karakana & Ukarabati', subtitle: 'Matengenezo bora' },
      { title: 'Uundaji wa PC', subtitle: 'Utendaji maalum' },
      { title: 'Uagizaji & Usafirishaji', subtitle: 'Kuunganisha masoko' },
      { title: 'Duka', subtitle: 'Teknolojia karibu nawe' },
    ],
    footer1: 'Wateja Walioridhika',
    footer2: 'Ubora wa Huduma',
    footer3: 'Teknolojia ya Kisasa',
    footer4: 'Msaada wa Daima',
    footerCta: 'Wasiliana Nasi',
    tagline: 'Teknolojia mikononi mwako',
  },
  ar: {
    kicker: 'المشاريع والأبرز',
    headlineLine1: 'الابتكار التكنولوجي',
    headlineLine2: 'لعالم',
    headlineAccent: 'متصل',
    subtitle:
      'حلول تقنية متكاملة من الاستشارات إلى البيع، مع دعم فني متخصص.',
    trust1: 'جودة مضمونة',
    trust2: 'دعم متخصص',
    trust3: 'شراكة موثوقة',
    cta: 'استكشف مشاريعنا',
    sectionTitle: 'المشاريع والأبرز',
    cards: [
      { title: 'استشارات تقنية', subtitle: 'استراتيجية وحلول رقمية' },
      { title: 'خدمات الحاسوب', subtitle: 'شبكات وبنية تحتية' },
      { title: 'مشاريع الويب', subtitle: 'مواقع وتطبيقات' },
      { title: 'الورشة والصيانة', subtitle: 'صيانة احترافية' },
      { title: 'تجميع الحواسيب', subtitle: 'أداء مخصص لك' },
      { title: 'الاستيراد والتصدير', subtitle: 'ربط الأسواق العالمية' },
      { title: 'المتجر', subtitle: 'التقنية في متناولك' },
    ],
    footer1: 'عملاء راضون',
    footer2: 'تميز في الخدمة',
    footer3: 'أحدث التقنيات',
    footer4: 'دعم متواصل',
    footerCta: 'تواصل معنا',
    tagline: 'التكنولوجيا في متناول يدك',
  },
};

const HOME_CARD_ICONS = [Database, Network, Code2, Wrench, Monitor, Ship, ShoppingCart];
const HOME_CARD_IMAGES = [
  IMAGES.digitalSolutions,
  IMAGES.hero,
  IMAGES.sigep,
  IMAGES.workshop,
  IMAGES.storeDesktopPc,
  IMAGES.importExport,
  IMAGES.storeSmartTv,
];

interface StoreFlyerCopy {
  tagline: string;
  headlineLine1: string;
  headlineLine2: string;
  subtitlePrefix: string;
  subtitleHighlight1: string;
  subtitleMid: string;
  subtitleHighlight2: string;
  categories: string[];
  trust1: string;
  trust2: string;
  trust3: string;
  trust4: string;
  cta: string;
}

const STORE_FLYER_COPY: Record<Exclude<AppLanguageCode, 'pt'>, StoreFlyerCopy> = {
  en: {
    tagline: 'Technology within your reach',
    headlineLine1: 'Computer, TV,',
    headlineLine2: 'Phone & Parts Store',
    subtitlePrefix: 'Everything you need in one place, with ',
    subtitleHighlight1: 'quality, warranty',
    subtitleMid: ' and the ',
    subtitleHighlight2: 'best price!',
    categories: [
      'Computers & Laptops',
      'TVs & Monitors',
      'Phones & Accessories',
      'Parts & Components',
      'Peripherals & Gear',
      'Printers & Supplies',
      'Consoles & Games',
    ],
    trust1: 'Quality Warranty',
    trust2: 'Specialized Support',
    trust3: 'Multiple Payment Options',
    trust4: 'Fast Delivery',
    cta: 'Visit Our Store',
  },
  fr: {
    tagline: 'La technologie à votre portée',
    headlineLine1: 'Boutique d’Ordinateurs,',
    headlineLine2: 'TV, Téléphones & Pièces',
    subtitlePrefix: 'Tout ce dont vous avez besoin au même endroit, avec ',
    subtitleHighlight1: 'qualité, garantie',
    subtitleMid: ' et le ',
    subtitleHighlight2: 'meilleur prix !',
    categories: [
      'Ordinateurs & Portables',
      'TV & Moniteurs',
      'Téléphones & Accessoires',
      'Pièces & Composants',
      'Périphériques & Gear',
      'Imprimantes & Encres',
      'Consoles & Jeux',
    ],
    trust1: 'Garantie Qualité',
    trust2: 'Support Spécialisé',
    trust3: 'Paiements Variés',
    trust4: 'Livraison Rapide',
    cta: 'Visiter Notre Boutique',
  },
  sw: {
    tagline: 'Teknolojia mikononi mwako',
    headlineLine1: 'Duka la Kompyuta,',
    headlineLine2: 'TV, Simu na Vipuri',
    subtitlePrefix: 'Kila unachohitaji sehemu moja, chenye ',
    subtitleHighlight1: 'ubora, dhamana',
    subtitleMid: ' na ',
    subtitleHighlight2: 'bei bora!',
    categories: [
      'Kompyuta & Laptop',
      'TV & Skrini',
      'Simu & Vifaa',
      'Vipuri & Sehemu',
      'Vifaa vya Pembeni',
      'Printa & Wino',
      'Konsoli & Michezo',
    ],
    trust1: 'Dhamana ya Ubora',
    trust2: 'Msaada Maalum',
    trust3: 'Njia Nyingi za Malipo',
    trust4: 'Uwasilishaji wa Haraka',
    cta: 'Tembelea Duka Letu',
  },
  ar: {
    tagline: 'التكنولوجيا في متناول يدك',
    headlineLine1: 'متجر الحواسيب',
    headlineLine2: 'والشاشات والهواتف والقطع',
    subtitlePrefix: 'كل ما تحتاجه في مكان واحد، مع ',
    subtitleHighlight1: 'الجودة والضمان',
    subtitleMid: ' و',
    subtitleHighlight2: 'أفضل سعر!',
    categories: [
      'حواسيب ومحمولة',
      'تلفازات وشاشات',
      'هواتف وإكسسوارات',
      'قطع ومكونات',
      'ملحقات وأجهزة',
      'طابعات ومستلزمات',
      'أجهزة ألعاب',
    ],
    trust1: 'ضمان الجودة',
    trust2: 'دعم متخصص',
    trust3: 'خيارات دفع متعددة',
    trust4: 'توصيل سريع',
    cta: 'تصفح متجرنا',
  },
};

const STORE_CATEGORY_ICONS = [
  Laptop,
  Tv,
  Smartphone,
  Wrench,
  Monitor,
  Printer,
  Gamepad2,
];

export function LocalizedHomeFlyer({
  language,
  onExplore,
}: {
  language: Exclude<AppLanguageCode, 'pt'>;
  onExplore?: () => void;
}) {
  const copy = HOME_FLYER_COPY[language];
  const isRtl = language === 'ar';

  return (
    <div
      data-no-translate="true"
      dir={isRtl ? 'rtl' : 'ltr'}
      className="relative flex aspect-[16/10] w-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#041126] via-[#07214C] to-[#0B2D66] text-white select-none"
    >
      {/* Top thin white header bar with real logo */}
      <div className="relative z-10 flex items-center justify-between bg-white px-2.5 py-1 shadow-sm">
        <div className="flex items-center gap-1.5">
          <img
            src={IMAGES.logo}
            alt="HD Computer"
            className="h-5 w-auto object-contain sm:h-6"
          />
          <span className="hidden text-[8px] font-semibold text-[#0A2558]/80 sm:inline">
            {copy.tagline}
          </span>
        </div>
        <span className="rounded-full bg-[#041838] px-2 py-0.5 text-[7px] font-bold text-[#F5B922] sm:text-[8px]">
          {copy.footerCta}
        </span>
      </div>

      {/* Main split hero */}
      <div className="relative flex flex-1 items-stretch overflow-hidden">
        {/* Background right photo */}
        <img
          src={IMAGES.workshop}
          alt=""
          className={`absolute inset-y-0 w-[56%] object-cover opacity-90 ${
            isRtl ? 'left-0' : 'right-0'
          }`}
        />
        {/* Diagonal navy sweep overlay */}
        <div
          className="absolute inset-0"
          style={{
            background: isRtl
              ? 'linear-gradient(250deg, #041533 0%, #06214F 54%, rgba(6,33,79,0.2) 72%, rgba(4,17,38,0.45) 100%)'
              : 'linear-gradient(110deg, #041533 0%, #06214F 54%, rgba(6,33,79,0.2) 72%, rgba(4,17,38,0.45) 100%)',
          }}
        />
        {/* Diagonal gold accent line */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-0 bottom-0 w-[3px] bg-[#F5B922] shadow-[0_0_8px_rgba(245,185,34,0.8)] ${
            isRtl ? 'left-[43%] -skew-x-[14deg]' : 'right-[43%] skew-x-[14deg]'
          }`}
        />

        {/* Copy block */}
        <div className="relative z-10 flex w-[60%] flex-col justify-center px-3 py-2 sm:px-4">
          <div className="flex items-center gap-1.5">
            <span className="text-[7px] font-bold uppercase tracking-wider text-[#F5B922] sm:text-[8.5px]">
              {copy.kicker}
            </span>
            <span className="h-[1px] w-8 bg-[#F5B922]/80" />
          </div>
          <p className="mt-1 font-display text-[13px] font-black leading-[1.08] text-white sm:text-[15px] xl:text-[17px]">
            {copy.headlineLine1}
            <br />
            {copy.headlineLine2}{' '}
            <span className="text-[#F5B922]">{copy.headlineAccent}</span>
          </p>
          <p className="mt-1 line-clamp-2 text-[7.5px] leading-snug text-slate-200 sm:text-[8.5px]">
            {copy.subtitle}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[6.5px] font-semibold text-white/95 sm:text-[7.5px]">
            <span className="inline-flex items-center gap-0.5">
              <ShieldCheck className="h-2.5 w-2.5 text-[#F5B922]" />
              {copy.trust1}
            </span>
            <span className="inline-flex items-center gap-0.5">
              <Zap className="h-2.5 w-2.5 text-[#F5B922]" />
              {copy.trust2}
            </span>
            <span className="hidden items-center gap-0.5 sm:inline-flex">
              <Handshake className="h-2.5 w-2.5 text-[#F5B922]" />
              {copy.trust3}
            </span>
          </div>
          <div className="mt-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onExplore?.();
              }}
              className="inline-flex items-center gap-1 rounded-full bg-[#F5B922] px-2.5 py-1 text-[7.5px] font-extrabold text-[#041838] shadow-sm cursor-pointer sm:text-[8.5px]"
            >
              <span>{copy.cta}</span>
              <ArrowRight className={`h-2.5 w-2.5 ${isRtl ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Middle 7 mini cards strip */}
      <div className="relative z-10 bg-[#F8FAFC] px-2 py-1.5 text-[#041838]">
        <div className="mb-1 flex items-center justify-center gap-2">
          <span className="h-[1px] flex-1 bg-[#F5B922]" />
          <span className="font-display text-[8px] font-black tracking-tight sm:text-[9px]">
            {copy.sectionTitle}
          </span>
          <span className="h-[1px] flex-1 bg-[#F5B922]" />
        </div>
        <div className="grid grid-cols-7 gap-1">
          {copy.cards.map((card, i) => {
            const Icon = HOME_CARD_ICONS[i];
            return (
              <div
                key={card.title}
                className="overflow-hidden rounded-[4px] bg-[#061D42] text-center text-white"
              >
                <div className="relative h-5 w-full overflow-hidden sm:h-6">
                  <img
                    src={HOME_CARD_IMAGES[i]}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="relative -mt-2 flex flex-col items-center px-0.5 pb-1">
                  <span className="flex h-3 w-3 items-center justify-center rounded-full bg-[#F5B922] text-[#041838]">
                    <Icon className="h-2 w-2" />
                  </span>
                  <span className="mt-0.5 line-clamp-1 text-[5px] font-bold leading-none sm:text-[5.5px]">
                    {card.title}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom trust strip */}
      <div className="relative z-10 flex items-center justify-between bg-[#041838] px-2.5 py-1 text-[6px] font-semibold text-white sm:text-[7px]">
        <div className="flex items-center gap-2 overflow-hidden">
          <span className="inline-flex items-center gap-0.5 whitespace-nowrap">
            <Users className="h-2.5 w-2.5 text-[#F5B922]" />
            {copy.footer1}
          </span>
          <span className="inline-flex items-center gap-0.5 whitespace-nowrap">
            <Trophy className="h-2.5 w-2.5 text-[#F5B922]" />
            {copy.footer2}
          </span>
          <span className="hidden items-center gap-0.5 whitespace-nowrap sm:inline-flex">
            <ShieldCheck className="h-2.5 w-2.5 text-[#F5B922]" />
            {copy.footer3}
          </span>
          <span className="hidden items-center gap-0.5 whitespace-nowrap sm:inline-flex">
            <Headphones className="h-2.5 w-2.5 text-[#F5B922]" />
            {copy.footer4}
          </span>
        </div>
        <span className="shrink-0 rounded-full bg-[#F5B922] px-2 py-0.5 text-[6px] font-extrabold text-[#041838] sm:text-[7px]">
          {copy.footerCta}
        </span>
      </div>
    </div>
  );
}

export function LocalizedStoreFlyer({
  language,
  onAction,
}: {
  language: Exclude<AppLanguageCode, 'pt'>;
  onAction: () => void;
}) {
  const copy = STORE_FLYER_COPY[language];
  const isRtl = language === 'ar';

  return (
    <div
      data-no-translate="true"
      dir={isRtl ? 'rtl' : 'ltr'}
      className="relative flex w-full flex-col overflow-hidden bg-gradient-to-br from-[#04122B] via-[#072252] to-[#0C357B] text-white"
    >
      {/* Top white curved brand ribbon */}
      <div className="relative z-10 flex items-center justify-between bg-white px-4 py-2 shadow-sm sm:px-6">
        <div className="flex items-center gap-3">
          <img
            src={IMAGES.logo}
            alt="HD Computer"
            className="h-10 w-auto object-contain sm:h-12"
          />
          <span className="hidden border-s border-slate-200 ps-3 text-xs font-semibold text-[#06214F] sm:inline">
            {copy.tagline}
          </span>
        </div>
        <span className="rounded-full bg-[#041838] px-3 py-1 text-[11px] font-bold text-[#F5B922]">
          HD Computer
        </span>
      </div>

      {/* Main visual hero */}
      <div className="relative grid grid-cols-1 items-center gap-4 px-4 py-6 sm:px-8 sm:py-8 lg:grid-cols-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 80% 40%, #38BDF8 0%, transparent 45%), radial-gradient(circle at 15% 60%, #F5B922 0%, transparent 40%)',
          }}
        />

        {/* Text column */}
        <div className="relative z-10 lg:col-span-6">
          <div className="inline-flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F5B922] text-[#041838] shadow-md">
              <ShoppingCart className="h-6 w-6 stroke-[2.2]" />
            </span>
            <h2 className="font-display text-2xl font-black leading-[1.08] tracking-tight text-white sm:text-4xl">
              {copy.headlineLine1}
              <br />
              <span className="text-[#F5B922]">{copy.headlineLine2}</span>
            </h2>
          </div>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-200 sm:text-base">
            {copy.subtitlePrefix}
            <strong className="font-bold text-[#F5B922]">{copy.subtitleHighlight1}</strong>
            {copy.subtitleMid}
            <strong className="font-bold text-[#F5B922]">{copy.subtitleHighlight2}</strong>
          </p>
        </div>

        {/* Clean product collage without baked-in Portuguese text */}
        <div className="relative z-10 grid grid-cols-3 gap-2 sm:gap-3 lg:col-span-6">
          <div className="col-span-2 overflow-hidden rounded-xl border border-[#F5B922]/50 bg-[#041838] shadow-xl">
            <img
              src={IMAGES.storeDesktopPc}
              alt=""
              className="h-36 w-full object-cover sm:h-48"
            />
          </div>
          <div className="grid grid-rows-2 gap-2 sm:gap-3">
            <div className="overflow-hidden rounded-xl border border-[#F5B922]/40 bg-[#041838] shadow-lg">
              <img src={IMAGES.storeLaptopPro} alt="" className="h-full w-full object-cover" />
            </div>
            <div className="overflow-hidden rounded-xl border border-[#F5B922]/40 bg-[#041838] shadow-lg">
              <img src={IMAGES.storeSmartphone} alt="" className="h-full w-full object-cover" />
            </div>
          </div>
        </div>
      </div>

      {/* 7 Category Tiles */}
      <div className="relative z-10 grid grid-cols-2 gap-2 px-4 pb-5 sm:grid-cols-4 lg:grid-cols-7 sm:px-8">
        {copy.categories.map((cat, idx) => {
          const Icon = STORE_CATEGORY_ICONS[idx];
          return (
            <div
              key={cat}
              className="flex flex-col items-center justify-center rounded-xl border border-[#F5B922]/70 bg-[#041A40]/95 px-2 py-3 text-center shadow-md"
            >
              <Icon className="h-5 w-5 text-[#F5B922]" aria-hidden="true" />
              <span className="mt-1.5 text-[11px] font-bold leading-tight text-white">
                {cat}
              </span>
            </div>
          );
        })}
      </div>

      {/* Bottom white trust bar + gold CTA */}
      <div className="relative z-10 flex flex-col items-center justify-between gap-3 border-t-4 border-[#F5B922] bg-white px-4 py-3 text-[#041838] sm:flex-row sm:px-8">
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-bold sm:justify-start">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-[#0A3882]" />
            {copy.trust1}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Headphones className="h-4 w-4 text-[#0A3882]" />
            {copy.trust2}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CreditCard className="h-4 w-4 text-[#0A3882]" />
            {copy.trust3}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-[#0A3882]" />
            {copy.trust4}
          </span>
        </div>

        <button
          type="button"
          onClick={onAction}
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-gradient-to-b from-[#FFD84D] via-[#F5B922] to-[#E59D0A] px-6 py-2.5 text-sm font-extrabold text-[#041838] shadow-md transition-transform hover:scale-105 cursor-pointer"
        >
          <span>{copy.cta}</span>
          <ArrowRight className={`h-4 w-4 ${isRtl ? 'rotate-180' : ''}`} />
        </button>
      </div>
    </div>
  );
}
