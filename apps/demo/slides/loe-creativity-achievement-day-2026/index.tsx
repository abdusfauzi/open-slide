import {
  type DesignSystem,
  type Page,
  type SlideMeta,
  type SlideTransition,
  useSlidePageNumber,
} from '@open-slide/core';
import type { CSSProperties, ReactNode } from 'react';
import careCentre from './assets/care-centre.webp';
import closingMessage from './assets/closing-message-loe.webp';
import elminaEast from './assets/elmina-east.webp';
import founder from './assets/founder.webp';
import kelantanHome from './assets/kelantan-home.webp';
import kubangKerian from './assets/kubang-kerian.webp';
import lOELogoWhiteTextRight from './assets/LOE Logo - white text - right.png';
import learningFramework from './assets/learning-framework.webp';
import mark from './assets/loe-mark.png';
import pasirPuteh from './assets/pasir-puteh-preschool.webp';
import setiaPermai from './assets/setia-permai-preschool.webp';
import shahAlamHome from './assets/shah-alam-home.webp';
import shahAlamPreschool from './assets/shah-alam-preschool.webp';
import readingTitle from './assets/Screenshot_20261129_001353_LOE Reading Books - Adventure.jpg';
import readingMap from './assets/Screenshot_20261129_001417_LOE Reading Books - Adventure.jpg';
import wanhafaz from './assets/wanhafaz.png';

export const meta: SlideMeta = {
  title: 'A Journey Through Time · Creativity & Achievement Day 2026',
  createdAt: '2026-11-28T02:06:18.862Z',
  theme: 'fieldwork',
};

const inter = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, sans-serif';

export const design: DesignSystem = {
  palette: { bg: '#141819', text: '#F7F4ED', accent: '#FF947D' },
  fonts: { display: inter, body: inter },
  typeScale: { hero: 150, body: 34 },
  radius: 24,
};

if (typeof document !== 'undefined' && !document.getElementById('osd-webfont-loe-cad-2026')) {
  const link = document.createElement('link');
  link.id = 'osd-webfont-loe-cad-2026';
  link.rel = 'stylesheet';
  link.href =
    'https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400..800&family=Newsreader:ital,opsz,wght@1,6..72,400&display=swap';
  document.head.appendChild(link);
}

export const transition: SlideTransition = {
  duration: 240,
  exit: {
    duration: 240,
    easing: 'cubic-bezier(0.4, 0, 1, 1)',
    keyframes: [{ opacity: 1 }, { opacity: 1 }],
  },
  enter: {
    duration: 240,
    easing: 'cubic-bezier(0, 0, 0.2, 1)',
    keyframes: [
      { opacity: 0, transform: 'translateY(5px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ],
  },
};

const body = '#C0C7C4';
const rule = 'rgba(235,244,239,0.19)';
const yellow = '#342C20';
const blue = '#23333B';
const pink = '#36292F';
const green = '#26362D';

const abs = (left: number, top: number, width?: number, height?: number): CSSProperties => ({
  position: 'absolute',
  left,
  top,
  width,
  height,
});

const activeYearColor = '#B8F34A';

function YearDot({ year, active }: { year: number; active: boolean }) {
  return (
    <div
      aria-current={active ? 'true' : undefined}
      style={{
        display: 'grid',
        justifyItems: 'center',
        gap: 7,
        color: active ? activeYearColor : body,
        fontSize: 24,
        fontWeight: active ? 750 : 500,
        lineHeight: 1.2,
      }}
    >
      <span
        aria-hidden="true"
        style={{
          position: 'relative',
          width: 16,
          height: 16,
          borderRadius: '50%',
          background: active ? activeYearColor : '#73807C',
        }}
      />
      <span>{year}</span>
    </div>
  );
}

function YearTimeline({ years }: { years: readonly number[] }) {
  return (
    <div
      role="group"
      aria-label="Year timeline"
      style={{
        ...abs(120, 56, 1680),
        display: 'grid',
        gridTemplateColumns: 'repeat(12, 1fr)',
      }}
    >
      <div aria-hidden="true" style={{ ...abs(70, 7, 1540, 2), background: rule }} />
      <YearDot year={1982} active={years.includes(1982)} />
      <YearDot year={1988} active={years.includes(1988)} />
      <YearDot year={1990} active={years.includes(1990)} />
      <YearDot year={1998} active={years.includes(1998)} />
      <YearDot year={1999} active={years.includes(1999)} />
      <YearDot year={2001} active={years.includes(2001)} />
      <YearDot year={2005} active={years.includes(2005)} />
      <YearDot year={2007} active={years.includes(2007)} />
      <YearDot year={2009} active={years.includes(2009)} />
      <YearDot year={2020} active={years.includes(2020)} />
      <YearDot year={2026} active={years.includes(2026)} />
      <YearDot year={2027} active={years.includes(2027)} />
    </div>
  );
}

function Footer() {
  const { current, total } = useSlidePageNumber();
  const pad = (page: number) => String(page).padStart(2, '0');
  return (
    <footer
      style={{
        ...abs(120, 1000, 1680, 32),
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontSize: 21,
        color: body,
      }}
    >
      <span style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <img
          src={mark}
          alt=""
          width={32}
          height={32}
          style={{ background: '#F7F4ED', borderRadius: '50%' }}
        />
        <strong style={{ color: 'var(--osd-text)', fontWeight: 720 }}>Little Ones Eduworld</strong>
        <span>Creativity &amp; Achievement Day 2026</span>
      </span>
      <span>
        {pad(current)} / {pad(total)}
      </span>
    </footer>
  );
}

function Canvas({ children }: { children: ReactNode }) {
  return (
    <section
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        background: 'var(--osd-bg)',
        color: 'var(--osd-text)',
        fontFamily: 'var(--osd-font-body)',
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {children}
      <Footer />
    </section>
  );
}

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        fontSize: 26,
        fontWeight: 650,
        color: 'var(--osd-accent)',
        letterSpacing: '-0.01em',
      }}
    >
      {children}
    </div>
  );
}

function Heading({ children, size = 104 }: { children: ReactNode; size?: number | string }) {
  return (
    <h1
      style={{
        margin: 0,
        fontFamily: 'var(--osd-font-display)',
        fontSize: size,
        fontWeight: 780,
        lineHeight: 1,
        letterSpacing: '-0.04em',
        wordSpacing: '0.08em',
      }}
    >
      {children}
    </h1>
  );
}

function Header({
  eyebrow,
  title,
  size,
  top = 148,
}: {
  eyebrow: string;
  title: string;
  size?: number;
  top?: number;
}) {
  return (
    <header style={abs(120, top, 1680)}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <div style={{ marginTop: 14 }}>
        <Heading size={size}>{title}</Heading>
      </div>
    </header>
  );
}

function Picture({
  src,
  alt,
  tint,
  bounds: [left, top, width, height],
  upscaleRatio,
}: {
  src: string;
  alt: string;
  tint: string;
  bounds: readonly [left: number, top: number, width: number, height: number];
  upscaleRatio?: number;
}) {
  const padding = 20;
  const maxWidth = width - padding * 2;
  const maxHeight = height - padding * 2;
  return (
    <div style={{ ...abs(left, top, width, height), display: 'grid', placeItems: 'center', translate: '50px 0px' }}>
      <figure
        style={{
          margin: 0,
          padding,
          background: tint,
          borderRadius: 'var(--osd-radius)',
        }}
      >
        <img
          src={src}
          alt={alt}
          style={{
            display: 'block',
            maxWidth,
            maxHeight,
            width: upscaleRatio ? Math.min(maxWidth, maxHeight * upscaleRatio) : 'auto',
            height: 'auto',
            borderRadius: 12,
          }}
        />
      </figure>
    </div>
  );
}

const Cover: Page = () => (
  <Canvas>
    <div style={abs(120, 146, 990)}>
      <img
        src={lOELogoWhiteTextRight}
        alt="Little Ones Eduworld"
        style={{
          display: 'block',
          width: 274,
          height: 112,
          objectFit: 'contain',
          marginBottom: 38,
        }}
      />
      <Eyebrow>Creativity &amp; Achievement Day 2026</Eyebrow>
      <div style={{ marginTop: 18 }}>
        <Heading size="var(--osd-size-hero)">
          A Journey
          <br />
          Through Time
        </Heading>
      </div>
      <div style={{ marginTop: 44, color: body, fontSize: 27, lineHeight: 1.35 }}>
        <strong style={{ color: 'var(--osd-text)', fontSize: 34 }}>Wan Roslina Wan Yusoff</strong>
        <div>Founder &amp; Educational Psychologist</div>
        <div style={{ marginTop: 26 }}>
          <strong style={{ color: 'var(--osd-text)', fontSize: 34 }}>
            Abdullah Munzir Mohd Fauzi
          </strong>
          <div>CEO, Little Ones International Sdn Bhd</div>
        </div>
      </div>
    </div>
    <Picture
      src={founder}
      alt="Wan Roslina Wan Yusoff"
      tint={blue}
      bounds={[1120, 122, 680, 820]}
    />
  </Canvas>
);

type Milestone = readonly [year: string, description: string];

function History({
  period,
  years,
  milestones,
  src,
  alt,
  tint,
}: {
  period: string;
  years: readonly number[];
  milestones: readonly Milestone[];
  src: string;
  alt: string;
  tint: string;
}) {
  return (
    <Canvas>
      <YearTimeline years={years} />
      <Header eyebrow="LOE · A Journey Through Time" title={period} size={82} top={216} />
      <dl
        style={{
          ...abs(120, 390, 650),
          margin: 0,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {milestones.map(([year, description]) => (
          <div
            key={year}
            style={{
              display: 'grid',
              gridTemplateColumns: '148px 1fr',
              gap: 20,
              padding: '19px 0',
              borderTop: `1.5px solid ${rule}`,
            }}
          >
            <dt style={{ fontSize: 29, fontWeight: 780, letterSpacing: '-0.03em' }}>{year}</dt>
            <dd style={{ margin: 0, fontSize: 30, lineHeight: 1.4, color: body }}>{description}</dd>
          </div>
        ))}
      </dl>
      <Picture
        src={src}
        alt={alt}
        tint={tint}
        bounds={[818, 210, 982, 748]}
        upscaleRatio={src === shahAlamHome ? 4 / 3 : undefined}
      />
    </Canvas>
  );
}

const EarlyYears: Page = () => (
  <History
    period="1982 – 1990"
    years={[1982, 1988]}
    milestones={[
      ['Early 1980s', 'Educated her own children at home.'],
      ['1988', 'Educare Joy School opened to other children in Seksyen 4, Shah Alam.'],
    ]}
    src={shahAlamHome}
    alt="Terrace house in Seksyen 4, Shah Alam"
    tint={yellow}
  />
);

const KelantanYears: Page = () => (
  <History
    period="1990 – 1999"
    years={[1990, 1998, 1999]}
    milestones={[
      ['1990', 'Returned home to care for her elderly parents and continued home-based education.'],
      ['1998', 'Pursued an MA in developmental psychology.'],
      ['1999', 'Started Educare Joy School in Pasir Puteh, Kelantan.'],
    ]}
    src={kelantanHome}
    alt="Home in Kelantan"
    tint={green}
  />
);

const ShahAlamYears: Page = () => (
  <History
    period="2001 – 2005"
    years={[2001, 2005]}
    milestones={[
      [
        '2001',
        'Returned to Shah Alam and worked at British Montessori Preschool in Bukit Jelutong, Shah Alam, Selangor.',
      ],
      ['2005', 'First LOE Preschool opened in Seksyen 4, Shah Alam, Selangor.'],
    ]}
    src={shahAlamPreschool}
    alt="LOE Preschool in Seksyen 4, Shah Alam"
    tint={pink}
  />
);

const Expansion: Page = () => (
  <History
    period="2007 – 2027"
    years={[2007, 2009, 2020, 2027]}
    milestones={[
      ['2007', 'First LOE Preschool opened in Pasir Puteh, Kelantan.'],
      [
        '2009',
        'LOE expanded to S4, PP, BCH, KK, TRG and SP1, offering childcare, inclusive and inclusive plus programmes.',
      ],
      ['2020', 'PhD in educational psychology.'],
      ['2027', 'LOE’s next chapter: a care centre for children aged 4 to 18.'],
    ]}
    src={pasirPuteh}
    alt="Exterior of LOE Preschool in Pasir Puteh, Kelantan"
    tint={blue}
  />
);

function Programme({ label, tagline }: { label: string; tagline: string }) {
  return (
    <div style={{ borderTop: `1.5px solid ${rule}`, padding: '16px 0 18px' }}>
      <dt style={{ color: body, fontSize: 24, lineHeight: 1.2 }}>{label}</dt>
      <dd style={{ margin: '5px 0 0', fontSize: 34, fontWeight: 720, lineHeight: 1.2 }}>
        {tagline}
      </dd>
    </div>
  );
}

const Approach: Page = () => (
  <Canvas>
    <YearTimeline years={[2026]} />
    <Header eyebrow="The LOE approach" title="Room to grow" size={88} top={216} />
    <div style={abs(120, 404, 580)}>
      <p
        style={{
          margin: 0,
          fontSize: 31,
          lineHeight: 1.45,
          color: body,
        }}
      >
        <strong style={{ display: 'block', marginBottom: 10, color: 'var(--osd-text)' }}>
          All LOE centres have their own grounds.
        </strong>
        Children need fresh air, sunshine and green spaces where they can play and develop naturally.
      </p>
      <dl style={{ margin: '36px 0 0' }}>
        <Programme label="Childcare" tagline="Love the Child in Me" />
        <Programme label="Preschool" tagline="Genuine Care for Little Ones" />
        <Programme label="Inclusive" tagline="Nurturing the Differences" />
      </dl>
    </div>
    <Picture
      src={setiaPermai}
      alt="LOE Inclusive Plus at Setia Permai 1"
      tint={green}
      bounds={[752, 222, 1048, 736]}
    />
  </Canvas>
);

function Centre({
  title,
  src,
  alt,
  tint,
  description,
}: {
  title: string;
  src: string;
  alt: string;
  tint: string;
  description: ReactNode;
}) {
  return (
    <Canvas>
      <YearTimeline years={[2027]} />
      <div
        style={{
          ...abs(120, 216, 600, 736),
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <Eyebrow>2027 · The next chapter</Eyebrow>
        <div style={{ marginTop: 22 }}>
          <Heading size={88}>{title}</Heading>
        </div>
        <p
          style={{
            margin: '32px 0 0',
            color: body,
            fontSize: 'var(--osd-size-body)',
            lineHeight: 1.45,
          }}
        >
          {description}
        </p>
      </div>
      <Picture src={src} alt={alt} tint={tint} bounds={[772, 216, 1028, 736]} />
    </Canvas>
  );
}

const KubangKerian: Page = () => (
  <Centre
    title={'LOE\nKubang Kerian'}
    description="Inclusive preschool"
    src={kubangKerian}
    alt="Aerial view of the LOE Kubang Kerian Inclusive Preschool"
    tint={green}
  />
);

const ElminaEast: Page = () => (
  <Centre
    title={'LOE\nElmina East'}
    description="Inclusive preschool in Shah Alam"
    src={elminaEast}
    alt="Aerial view of the LOE Elmina East Inclusive Preschool"
    tint={blue}
  />
);

const CareCentre: Page = () => (
  <Centre
    title={'LOE\nCare Centre'}
    description={
      <>
        Seksyen 4, Shah Alam
        <br />
        For children aged 4 to 18 with special educational needs.
      </>
    }
    src={careCentre}
    alt="Aerial view of the LOE Care Centre in Seksyen 4, Shah Alam"
    tint={yellow}
  />
);

const Apps: Page = () => (
  <Canvas>
    <Header eyebrow="Little Ones Eduworld" title="LOE apps" />
    <div style={abs(120, 456, 550)}>
      <p
        style={{
          margin: 0,
          fontSize: 50,
          fontWeight: 780,
          lineHeight: 1.1,
          letterSpacing: '-0.035em',
        }}
      >
        Apps for memorising the Qur’an and learning to read
      </p>
    </div>
    <figure style={{ ...abs(886, 450, 813, 330), margin: 0 }}>
      <img
        src={wanhafaz}
        alt="WANHAFAZ Q-MAP start screen"
        style={{ display: 'block', width: '100%', borderRadius: 12 }}
      />
      <span
        style={{
          ...abs(31, 199, 126, 45),
          display: 'grid',
          placeItems: 'center',
          background: '#fff',
          color: '#101c28',
          fontSize: 14,
          fontWeight: 750,
          textAlign: 'center',
        }}
      >
        Click here for the player list
      </span>
      <span
        style={{
          ...abs(345, 249, 110, 37),
          display: 'grid',
          placeItems: 'center',
          background: 'linear-gradient(#ffb109, #ff6a03)',
          color: '#471e09',
          fontSize: 34,
          fontWeight: 800,
        }}
      >
        Start
      </span>
    </figure>
  </Canvas>
);

const ReadingBooks: Page = () => (
  <Canvas>
    <Header eyebrow="Little Ones Eduworld" title="LOE Reading Books – Adventure" size={84} />
    <Picture
      src={readingTitle}
      alt="Reading Books Adventure title screen with a play button"
      tint={blue}
      bounds={[120, 320, 824, 590]}
    />
    <Picture
      src={readingMap}
      alt="Adventure map with a red car and signposts for At Home and The Toys"
      tint={blue}
      bounds={[976, 320, 824, 590]}
    />
  </Canvas>
);

const LearningFramework: Page = () => (
  <img
    src={learningFramework}
    alt="X5: Kaedah Pembelajaran Bermakna untuk Perkembangan Kanak-kanak"
    style={{
      display: 'block',
      width: '100%',
      height: '100%',
      objectFit: 'contain',
      background: [
        'linear-gradient(#b7eafe, #cdeffd 15%, #fdfdfd 22%, #edfcfc 79%, #8cc838 89%, #88c80c) left / 50% 100% no-repeat',
        'linear-gradient(#b5e8fb, #ecf9fe 15%, #fffdfe 22%, #fefefe 79%, #6fbf20 89%, #40a64f) right / 50% 100% no-repeat',
      ].join(', '),
    }}
  />
);

const ClosingMessage: Page = () => (
  <img
    src={closingMessage}
    alt="With Allah’s blessings, let us continue our journey through time, building little minds, nurturing big dreams and creating a better future for every child."
    style={{
      display: 'block',
      width: '100%',
      height: '100%',
      objectFit: 'contain',
      background: 'var(--osd-bg)',
    }}
  />
);

const ThankYou: Page = () => (
  <Canvas>
    <div
      style={{
        ...abs(120, 245, 1680, 600),
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Eyebrow>Creativity &amp; Achievement Day 2026</Eyebrow>
      <div style={{ marginTop: 26 }}>
        <Heading size="var(--osd-size-hero)">Thank you.</Heading>
      </div>
      <div
        aria-hidden="true"
        style={{
          marginTop: 22,
          width: 548,
          height: 9,
          background: 'var(--osd-accent)',
          borderRadius: '70% 28% 58% 32%',
          transform: 'rotate(-1deg)',
        }}
      />
      <img
        src={lOELogoWhiteTextRight}
        alt="Little Ones Eduworld"
        style={{
          display: 'block',
          width: 286,
          marginTop: 66,
        }}
      />
    </div>
  </Canvas>
);

export default [
  Cover,
  EarlyYears,
  KelantanYears,
  ShahAlamYears,
  Expansion,
  Approach,
  KubangKerian,
  ElminaEast,
  CareCentre,
  Apps,
  ReadingBooks,
  LearningFramework,
  ClosingMessage,
  ThankYou,
] satisfies Page[];
