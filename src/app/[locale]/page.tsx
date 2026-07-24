import { useTranslations, useLocale } from 'next-intl';
import { Link } from '@/i18n/routing';
import type { Metadata } from 'next';
import Image from 'next/image';
import ScrollFadeWrapper from '@/components/ScrollFadeWrapper';
import ScrollytellingOrigin from '@/components/ScrollytellingOrigin';

export const metadata: Metadata = {
  title: 'Let It Beans Coffee — Specialty Single-Origin Beans',
  description: 'Specialty single-origin coffee beans roasted to order. From the highlands of Thailand to your brew.',
};

const origins = [
  {
    name: 'Manipruek Red Honey',
    subtitle: 'Nan Province, Thailand — 1500 masl',
    btnColor: 'coral',
    tasteNotes: 'Fruity · Floral · Sour',
    process: 'Honey Process',
    roast: 'Light (1/5)',
    imageUrl: '/01.png',
  },
  {
    name: 'Pataboki',
    subtitle: 'Mae Hong Son, Thailand — 1200 masl',
    btnColor: 'lavender',
    tasteNotes: 'Sour · Nutty · Cocoa · Roasted',
    process: 'Washed Process',
    roast: 'Medium (3/5)',
    imageUrl: '/02.png',
  },
  {
    name: 'Phukhaa',
    subtitle: 'Nan Province, Thailand — 1100 masl',
    btnColor: 'terracotta-light',
    tasteNotes: 'Cocoa · Sweet · Fruity',
    process: 'Natural Process',
    roast: 'Medium (3/5)',
    imageUrl: '/03.png',
  },
  {
    name: 'Dulapur',
    subtitle: 'Mae Hong Son, Thailand — 1200 masl',
    btnColor: 'ink',
    tasteNotes: 'Cocoa · Nutty · Sherry · Herbal',
    process: 'Washed Process',
    roast: 'Dark (5/5)',
    imageUrl: '/04.png',
  },
];

const brewingMethods = [
  {
    name: 'Drip / Pour-over',
    nameTh: 'กาแฟดริป',
    icon: '☕',
    desc: 'Clean, clear cup with layered aroma and bright acidity.',
    descTh: 'กาแฟใส สะอาด โดดเด่นเรื่องมิติของกลิ่นและรสชาติ',
    imageUrl: 'https://images.unsplash.com/photo-1587955245893-389f2215c6eb?q=80&w=987&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  },
  {
    name: 'Syphon',
    nameTh: 'ไซฟอน',
    icon: '🔬',
    desc: 'Smooth, balanced cup — a spectacle to watch brew.',
    descTh: 'รสชาติกลมกล่อม ดูสวยงามขณะชง',
    imageUrl: 'https://images.unsplash.com/photo-1552640958-291d4a2e2ab2?q=80&w=2066&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  },
  {
    name: 'Espresso',
    nameTh: 'เอสเพรสโซ',
    icon: '⚡',
    desc: 'Intense, concentrated shot with velvety crema.',
    descTh: 'กาแฟช็อตเข้มข้น มีชั้นครีม่าด้านบน',
    imageUrl: 'https://images.unsplash.com/photo-1583165278997-0250ea5d72e2?q=80&w=987&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  },
  {
    name: 'Moka Pot',
    nameTh: 'โมก้าพอท',
    icon: '🫖',
    desc: 'Bold, espresso-like body without the machine.',
    descTh: 'รสชาติเข้มข้นคล้ายเอสเพรสโซ่ ไม่ต้องใช้เครื่องขนาดใหญ่',
    imageUrl: 'https://images.unsplash.com/photo-1581701663554-291c6c9e56d2?q=80&w=1036&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  },
];

export default function HomePage() {
  const t = useTranslations('HomePage');
  const locale = useLocale();

  return (
    <div style={{ backgroundColor: 'var(--color-cream)', color: 'var(--color-ink)' }}>

      {/* ── Hero ─────────────────────────────────────────── */}

      <section
        style={{ backgroundColor: 'var(--color-espresso)' }}
        className="relative overflow-hidden h-screen flex items-center"
      >
        {/* Background texture with Parallax */}
        <div
          className="absolute inset-0 opacity-50 lg:bg-fixed bg-center bg-cover"
          style={{
            backgroundImage: `url("https://images.unsplash.com/photo-1497935586351-b67a49e012bf?q=80&w=1440&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D")`,
          }}
        />
        <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-12 mt-16">
          <ScrollFadeWrapper>
            <span
              className="text-xs font-mono uppercase tracking-widest px-3 py-1 rounded-full"
              style={{ backgroundColor: 'rgba(193,119,74,0.2)', color: 'var(--color-terracotta-light)' }}
            >
              SPECIALTY COFFEE · SINGLE ORIGIN
            </span>
            <h1
              className="font-heading text-6xl md:text-8xl lg:text-[9rem] font-thin tracking-tight uppercase leading-[0.9]"
              style={{ color: '#fff', textShadow: '0 8px 30px rgba(0,0,0,0.6)' }}
            >
              LET <br />IT <br />BEANS
            </h1>
          </ScrollFadeWrapper>
        </div>
      </section>

      {/* ── Origin Showcase ──────────────────────────────── */}
      <section className="relative h-[500vh] overflow-x-clip">
        <div className="sticky top-0 h-screen flex items-center max-w-6xl mx-auto px-6">
          <ScrollytellingOrigin
            textContent={
              <>
                <p
                  className="text-xs font-mono uppercase tracking-widest mb-3"
                  style={{ color: 'var(--color-terracotta)' }}
                >
                  01 · SIGNATURE ORIGINS
                </p>
                <h2
                  className="font-heading text-4xl md:text-5xl font-bold mb-4"
                  style={{ color: 'var(--color-ink)' }}
                >
                  {t('originsTitle')}
                </h2>
                <p style={{ color: 'var(--color-muted)' }}>{t('originsSubtitle')}</p>
              </>
            }
            products={origins}
            purchaseLink="/products"
          />
        </div>
      </section>

      {/* ── Feature Banner ───────────────────────────────── */}
      <section
        className="relative overflow-hidden min-h-[50vh] flex items-center justify-center lg:bg-fixed bg-center bg-cover"
        style={{
          backgroundImage: `url("https://images.unsplash.com/photo-1607681034540-2c46cc71896d?q=80&w=2070&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D")`,
        }}
      >
      </section>

      {/* ── Brewing Guide ────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-6 py-24">
        <div className="mb-12">
          <p
            className="text-xs font-mono uppercase tracking-widest mb-3"
            style={{ color: 'var(--color-terracotta)' }}
          >
            02 · BREWING GUIDE
          </p>
          <h2 className="font-heading text-4xl font-bold mb-4">{t('brewingTitle')}</h2>
          <p style={{ color: 'var(--color-muted)' }}>{t('brewingSubtitle')}</p>
        </div>

        <div className="flex flex-col gap-16 md:gap-24">
          {brewingMethods.map((method, idx) => {
            const isEven = idx % 2 === 0;
            return (
              <div
                key={method.name}
                className={`flex flex-col ${isEven ? 'md:flex-row-reverse' : 'md:flex-row'} items-center gap-12`}
              >
                {/* Image Column (First in DOM so it renders on top on mobile) */}
                <div className="w-full md:w-1/2 h-[300px] md:h-[550px] relative overflow-hidden rounded-lg">
                  <Image
                    src={method.imageUrl}
                    alt={method.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>

                {/* Info Column */}
                <div className={`w-full md:w-1/2 flex flex-col gap-4 items-start text-left ${isEven ? 'md:items-end md:text-right' : 'md:items-start md:text-left'}`}>
                  <div>
                    <h3 className="font-heading font-bold text-2xl md:text-3xl" style={{ color: 'var(--color-ink)' }}>
                      {method.name}
                    </h3>
                  </div>
                  <p className="text-base leading-relaxed" style={{ color: 'var(--color-muted)' }}>
                    {locale === 'th' ? method.descTh : method.desc}
                  </p>
                  <Link
                    href="#"
                    className="text-sm font-mono font-text tracking-wider hover:opacity-80 transition-opacity mt-2 self-end md:self-auto"
                    style={{ color: 'var(--color-terracotta)' }}
                  >
                    {locale === 'th' ? 'อ่านเพิ่มเติม →' : 'Read more →'}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── CTA Strip ───────────────────────────────────── */}
      <section
        style={{ backgroundColor: 'var(--color-espresso)' }}
        className="py-20"
      >
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <h2
              className="font-heading text-3xl md:text-4xl font-bold"
              style={{ color: '#fff' }}
            >
              {t('ctaTitle')}
            </h2>
          </div>
          <Link href="/products">
            <button className="btn-primary text-base whitespace-nowrap">
              {t('ctaButton')} →
            </button>
          </Link>
        </div>
      </section>

      {/* ── Contact Section ────────────────────────────── */}
      <section id="contact" className="py-24" style={{ backgroundColor: 'var(--color-cream)' }}>
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2
              className="font-heading text-4xl md:text-5xl font-bold"
              style={{ color: 'var(--color-ink)' }}
            >
              {locale === 'th' ? 'ติดต่อเรา' : 'Contacts'}
            </h2>
          </div>

          <div className="flex flex-col md:flex-row gap-12 lg:gap-20 items-center">
            {/* Image Column */}
            <div className="w-full md:w-1/2">
              <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden shadow-sm">
                <Image
                  src="https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=1200&q=80"
                  alt="Our Team"
                  fill
                  className="object-cover"
                />
              </div>
            </div>

            {/* Info Column */}
            <div className="w-full md:w-1/2 flex flex-col gap-10">
              {/* Address */}
              <div>
                <h3 className="font-heading font-bold text-xl mb-5" style={{ color: 'var(--color-ink)' }}>
                  {locale === 'th' ? 'ที่อยู่ของเรา' : 'Our address'}
                </h3>
                <div className="flex gap-4">
                  <div className="pt-1">
                    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--color-muted)' }}>
                      <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                  </div>
                  <div style={{ color: 'var(--color-ink)' }}>
                    <p className="font-medium text-sm mb-1" style={{ color: 'var(--color-muted)' }}>Thailand</p>
                    <p className="leading-relaxed">
                      Nan, Thailand
                    </p>
                  </div>
                </div>
              </div>

              {/* Contacts */}
              <div>
                <h3 className="font-heading font-bold text-xl mb-5" style={{ color: 'var(--color-ink)' }}>
                  {locale === 'th' ? 'ช่องทางติดต่อ' : 'Our contacts'}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Email */}
                  <div className="flex gap-4">
                    <div className="pt-1">
                      <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--color-muted)' }}>
                        <rect width="20" height="16" x="2" y="4" rx="2" />
                        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium text-sm mb-1" style={{ color: 'var(--color-muted)' }}>{locale === 'th' ? 'อีเมล' : 'Email us'}</p>
                      <a href="mailto:hello@example.so" className="font-medium underline hover:opacity-80 transition-opacity" style={{ color: 'var(--color-ink)' }}>
                        hello@example.so
                      </a>
                    </div>
                  </div>

                  {/* Phone */}
                  <div className="flex gap-4">
                    <div className="pt-1">
                      <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--color-muted)' }}>
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium text-sm mb-1" style={{ color: 'var(--color-muted)' }}>{locale === 'th' ? 'โทรศัพท์' : 'Call us'}</p>
                      <a href="tel:+44222777000" className="font-medium underline hover:opacity-80 transition-opacity" style={{ color: 'var(--color-ink)' }}>
                        +44 222 777-000
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
