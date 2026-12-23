import {
  type DesignSystem,
  type Page,
  type SlideMeta,
  type SlideTransition,
  useIsActivePage,
  useSlidePageNumber,
} from '@open-slide/core';
import { type CSSProperties, type ReactNode, useId } from 'react';
import attendanceQr from './assets/attendance-qr.png';

export const design: DesignSystem = {
  palette: { bg: '#FFFEFC', text: '#191919', accent: '#E8553B' },
  fonts: {
    display: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, sans-serif',
    body: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, sans-serif',
  },
  typeScale: { hero: 142, body: 34 },
  radius: 24,
};

const SLIDE_ID = 'team-reset-2027';
const FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400..800&family=Newsreader:ital,opsz,wght@1,6..72,400&display=swap';
const FONT_LINK_ID = `osd-webfont-${SLIDE_ID}`;
const STYLE_ID = `osd-styles-${SLIDE_ID}`;
const KEYFRAMES = `
@keyframes fw-draw { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }
@keyframes fw-fade { from { opacity: 0 } to { opacity: 1 } }
@keyframes fw-rise { from { transform: scaleY(0) } to { transform: scaleY(1) } }
@keyframes fw-grow { from { transform: scaleX(0) } to { transform: scaleX(1) } }
`;

if (typeof document !== 'undefined') {
  let link = document.getElementById(FONT_LINK_ID) as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.id = FONT_LINK_ID;
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }
  if (link.href !== FONT_HREF) link.href = FONT_HREF;

  let style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement('style');
    style.id = STYLE_ID;
    document.head.appendChild(style);
  }
  if (style.textContent !== KEYFRAMES) style.textContent = KEYFRAMES;
}

const INK = 'var(--osd-text)';
const RED = 'var(--osd-accent)';
const INK_HEX = '#191919';
const RED_HEX = '#E8553B';
const BODY = '#5F5E5B';
const SOFT = '#9B9A97';
const RULE = 'rgba(25,25,25,0.12)';
const SERIF = '"Newsreader", "Iowan Old Style", Georgia, serif';

const YELLOW = '#F8DA7E';
const BLUE = '#8DBDEB';
const PINK = '#F6C3CF';
const GREEN = '#A6D4B2';
const HIGHLIGHT = '#FCE38A';

const TINT_YELLOW = '#FBF3DB';
const TINT_BLUE = '#E7F3F8';
const TINT_PINK = '#FAF1F5';
const TINT_GREEN = '#EDF3EC';

const X0 = 120;
const W = 1680;

const EASE_OUT = 'cubic-bezier(0, 0, 0.2, 1)';
const EASE_IN = 'cubic-bezier(0.4, 0, 1, 1)';
const HOLD: Keyframe[] = [{ opacity: 1 }, { opacity: 1 }];

export const transition: SlideTransition = {
  duration: 240,
  exit: { duration: 240, easing: EASE_IN, keyframes: HOLD },
  enter: {
    duration: 240,
    easing: EASE_OUT,
    keyframes: [
      { opacity: 0, transform: 'translateY(5px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ],
  },
};

const abs = (left: number, top: number, width?: number, height?: number): CSSProperties => ({
  position: 'absolute',
  left,
  top,
  width,
  height,
});

const row: CSSProperties = { display: 'flex', alignItems: 'center' };

const root: CSSProperties = {
  position: 'relative',
  width: '100%',
  height: '100%',
  background: 'var(--osd-bg)',
  color: INK,
  fontFamily: 'var(--osd-font-body)',
  fontVariantNumeric: 'tabular-nums',
  WebkitFontSmoothing: 'antialiased',
};

const headline = (size: number): CSSProperties => ({
  margin: 0,
  fontFamily: 'var(--osd-font-display)',
  fontSize: size,
  fontWeight: 780,
  lineHeight: 1.0,
  letterSpacing: size >= 100 ? '-0.04em' : '-0.03em',
  wordSpacing: '0.08em',
});

const Ink = ({
  width,
  height,
  viewBox,
  style,
  wobble = 2.2,
  children,
}: {
  width: number;
  height: number;
  viewBox?: string;
  style?: CSSProperties;
  wobble?: number;
  children: ReactNode;
}) => {
  const id = `fw${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <svg
      aria-hidden
      width={width}
      height={height}
      viewBox={viewBox ?? `0 0 ${width} ${height}`}
      fill="none"
      stroke={INK_HEX}
      strokeWidth={3.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ display: 'block', overflow: 'visible', ...style }}
    >
      <defs>
        <filter id={id} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves={2} seed={4} />
          <feDisplacementMap in="SourceGraphic" scale={wobble} />
        </filter>
      </defs>
      <g filter={`url(#${id})`}>{children}</g>
    </svg>
  );
};

const Stroke = ({
  d,
  live,
  delay = 0.3,
  dur = 0.7,
  color = INK_HEX,
  width = 3.2,
  fill = 'none',
}: {
  d: string;
  live: boolean;
  delay?: number;
  dur?: number;
  color?: string;
  width?: number;
  fill?: string;
}) => (
  <path
    d={d}
    pathLength={1}
    strokeDasharray={1}
    stroke={color}
    strokeWidth={width}
    fill={fill}
    style={{ animation: live ? `fw-draw ${dur}s ${EASE_OUT} ${delay}s both` : undefined }}
  />
);

const loopPath = (w: number, h: number) => {
  const p = (x: number, y: number) => `${((x * w) / 100).toFixed(1)} ${((y * h) / 100).toFixed(1)}`;
  return `M${p(30, 8)}C${p(55, 2)} ${p(90, 8)} ${p(96, 40)}C${p(100, 70)} ${p(72, 94)} ${p(42, 93)}C${p(14, 92)} ${p(2, 74)} ${p(4, 50)}C${p(6, 26)} ${p(26, 10)} ${p(56, 5)}`;
};

const CircleDoodle = ({
  x,
  y,
  w,
  h,
  color = RED_HEX,
  live,
  delay = 0.4,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  color?: string;
  live: boolean;
  delay?: number;
}) => (
  <Ink width={w} height={h} style={abs(x, y)} wobble={1.6}>
    <Stroke d={loopPath(w, h)} color={color} width={3.6} live={live} delay={delay} dur={0.8} />
  </Ink>
);

const Sparkle = ({
  x,
  y,
  s = 1,
  fill = YELLOW,
}: {
  x: number;
  y: number;
  s?: number;
  fill?: string;
}) => (
  <path
    transform={`translate(${x} ${y}) scale(${s})`}
    d="M0 -20Q3 -3 20 0Q3 3 0 20Q-3 3 -20 0Q-3 -3 0 -20Z"
    fill={fill}
    strokeWidth={3 / s}
  />
);

const Highlight = ({ children, color = HIGHLIGHT }: { children: ReactNode; color?: string }) => (
  <span
    style={{
      background: color,
      borderRadius: '6px 12px 8px 14px',
      padding: '0 6px',
      margin: '0 -2px',
      color: INK,
      WebkitBoxDecorationBreak: 'clone',
      boxDecorationBreak: 'clone',
    }}
  >
    {children}
  </span>
);

const Mark = ({ size = 24 }: { size?: number }) => (
  <svg
    aria-hidden
    width={size * 0.8}
    height={size}
    viewBox="0 0 20 25"
    style={{ display: 'block' }}
  >
    <path
      d="M10 24C8.5 20 1.5 15 1.5 9.5a8.5 8.5 0 0 1 17 0C18.5 15 11.5 20 10 24Z"
      fill={INK_HEX}
    />
    <circle cx="10" cy="9.5" r="3.4" fill="#FFFEFC" />
  </svg>
);

const pad2 = (n: number) => String(n).padStart(2, '0');

const Footer = () => {
  const { current, total } = useSlidePageNumber();
  return (
    <div
      style={{
        ...abs(X0, 1000, W, 32),
        ...row,
        justifyContent: 'space-between',
        fontSize: 21,
        color: SOFT,
      }}
    >
      <span style={{ ...row, gap: 12 }}>
        <Mark size={24} />
        <span style={{ color: INK, fontWeight: 720, letterSpacing: '-0.02em' }}>
          Growing Together
        </span>
        <span style={{ marginLeft: 12 }}>2027 Leadership alignment</span>
      </span>
      <span>
        {pad2(current)} / {pad2(total)}
      </span>
    </div>
  );
};

const Frame = ({ children }: { children: ReactNode }) => (
  <div style={root}>
    {children}
    <Footer />
  </div>
);

const Eyebrow = ({ children, top = 116 }: { children: ReactNode; top?: number }) => (
  <div
    style={{ ...abs(X0, top), fontSize: 26, fontWeight: 650, color: RED, letterSpacing: '-0.01em' }}
  >
    {children}
  </div>
);

const Figure = ({ x, y, shirt }: { x: number; y: number; shirt: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-34 -86L-30 -4L-6 -4L0 -58L6 -4L30 -4L34 -86Z" fill={INK_HEX} />
    <path d="M-30 -3L-40 -2M30 -3L40 -2" />
    <path d="M-32 -160Q0 -171 32 -160L38 -84L-38 -84Z" fill={shirt} />
    <path d="M-31 -155Q-52 -120 -42 -90" />
    <path d="M31 -155Q54 -132 30 -112" />
    <path d="M4 -144L38 -148L42 -100L8 -96Z" fill="#FFFFFF" />
    <path d="M16 -136h16M17 -124h14M18 -112h9" strokeWidth={2.4} />
    <path d="M0 -175L0 -163" />
    <circle cx="0" cy="-202" r="27" fill="#FFFFFF" />
    <path
      d="M-28 -202Q-31 -233 0 -233Q31 -233 28 -205Q18 -216 2 -213Q-14 -213 -28 -202Z"
      fill={INK_HEX}
    />
    <circle cx="-9" cy="-198" r="2.6" fill={INK_HEX} stroke="none" />
    <circle cx="9" cy="-198" r="2.6" fill={INK_HEX} stroke="none" />
    <path d="M-7 -186Q0 -181 7 -186" strokeWidth={2.6} />
  </g>
);

const Header = ({
  section,
  title,
  size = 96,
}: {
  section: string;
  title: string;
  size?: number;
}) => (
  <>
    <Eyebrow>{section}</Eyebrow>
    <h2 style={{ ...abs(X0, 160, W), ...headline(size) }}>{title}</h2>
  </>
);

const Text = ({
  children,
  size = 32,
  style,
}: {
  children: ReactNode;
  size?: number;
  style?: CSSProperties;
}) => <div style={{ fontSize: size, lineHeight: 1.4, color: BODY, ...style }}>{children}</div>;

const Card = ({
  x,
  y,
  w,
  h,
  tint,
  children,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  tint: string;
  children: ReactNode;
}) => (
  <div
    style={{
      ...abs(x, y, w, h),
      boxSizing: 'border-box',
      borderRadius: 'var(--osd-radius)',
      padding: '34px 40px',
      background: tint,
    }}
  >
    {children}
  </div>
);

const Label = ({ children }: { children: ReactNode }) => (
  <div style={{ fontSize: 25, fontWeight: 650, color: BODY, marginBottom: 14 }}>{children}</div>
);

const CardTitle = ({ children, size = 46 }: { children: ReactNode; size?: number }) => (
  <h3 style={headline(size)}>{children}</h3>
);

const TeamArt = () => (
  <Ink width={800} height={680} style={abs(1000, 155)}>
    <circle cx="405" cy="310" r="275" fill={YELLOW} stroke="none" />
    <path d="M90 584Q380 578 705 585" />
    <Figure x={175} y={470} shirt={BLUE} />
    <Figure x={290} y={550} shirt={PINK} />
    <Figure x={405} y={445} shirt={GREEN} />
    <Figure x={520} y={550} shirt={YELLOW} />
    <Figure x={635} y={470} shirt={RED_HEX} />
    <Sparkle x={150} y={140} />
    <Sparkle x={645} y={130} fill="#FFFFFF" />
    <Sparkle x={425} y={42} s={0.8} />
  </Ink>
);

const RecapArt = () => (
  <Ink width={720} height={650} style={abs(1060, 190)}>
    <circle cx="360" cy="320" r="265" fill={TINT_PINK} stroke="none" />
    <g transform="translate(185 86) rotate(-9 160 230)">
      <rect width="320" height="460" rx="16" fill={YELLOW} />
      <path d="M40 80H240M40 120H230M40 160H190" />
    </g>
    <g transform="translate(240 85) rotate(10 160 230)">
      <rect width="320" height="460" rx="16" fill={BLUE} />
    </g>
    <rect x="195" y="133" width="330" height="460" rx="16" fill="#FFFFFF" />
    <rect x="260" y="108" width="200" height="60" rx="14" fill={GREEN} />
    <rect x="238" y="215" width="42" height="42" rx="7" fill={TINT_GREEN} />
    <path d="M247 235L258 245L275 221M308 234H470" strokeWidth={4} />
    <rect x="238" y="300" width="42" height="42" rx="7" fill={TINT_GREEN} />
    <path d="M247 320L258 330L275 306M308 319H470" strokeWidth={4} />
    <rect x="238" y="385" width="42" height="42" rx="7" fill={TINT_GREEN} />
    <path d="M247 405L258 415L275 391M308 404H470" strokeWidth={4} />
    <path d="M238 485H465M238 515H410" />
    <Sparkle x={95} y={167} />
    <Sparkle x={611} y={500} s={0.9} fill={YELLOW} />
  </Ink>
);

const DirectionArt = ({ tint = TINT_BLUE }: { tint?: string }) => (
  <Ink width={660} height={640} style={abs(1110, 210)}>
    <circle cx="330" cy="320" r="265" fill={tint} stroke="none" />
    <circle cx="330" cy="320" r="190" fill="white" />
    <circle cx="330" cy="320" r="163" />
    <path d="M330 130V167M330 473V510M140 320H177M483 320H520" />
    <path d="M407 205L355 343L280 435L305 297Z" fill={RED_HEX} />
    <path d="M305 297L355 343L280 435Z" fill={BLUE} />
    <circle cx="330" cy="320" r="12" fill={INK_HEX} />
    <Sparkle x={545} y={112} />
    <Sparkle x={105} y={510} s={0.8} fill={PINK} />
  </Ink>
);

const BrowserArt = () => (
  <Ink width={760} height={620} style={abs(1030, 225)}>
    <circle cx="380" cy="310" r="278" fill={BLUE} stroke="none" />
    <rect x="55" y="95" width="650" height="410" rx="26" fill="#FFFFFF" />
    <path d="M55 160H705" />
    <circle cx="87" cy="127" r="8" fill={RED_HEX} />
    <circle cx="114" cy="127" r="8" fill={YELLOW} />
    <circle cx="141" cy="127" r="8" fill={GREEN} />
    <rect x="210" y="111" width="340" height="32" rx="16" fill={TINT_BLUE} />
    <path d="M105 220H285M105 250H220" />
    <circle cx="480" cy="300" r="94" fill={TINT_YELLOW} />
    <path d="M480 230V300L530 331" strokeWidth={6} />
    <rect x="108" y="320" width="190" height="62" rx="16" fill={GREEN} />
    <path d="M150 350L170 370L206 333" strokeWidth={5} />
    <rect x="108" y="400" width="190" height="62" rx="16" fill={TINT_PINK} />
    <path d="M152 432H220M204 415L224 432L204 449" strokeWidth={4} />
    <Sparkle x={690} y={70} />
    <Sparkle x={70} y={555} s={0.8} fill={PINK} />
  </Ink>
);

const Cover: Page = () => (
  <Frame>
    <Eyebrow top={100}>CTO / Creative Director · Team alignment</Eyebrow>
    <h1 style={{ ...abs(X0, 260, 960), ...headline(142), fontSize: 'var(--osd-size-hero)' }}>
      GROWING
      <br />
      TOGETHER
      <br />
      2027.
    </h1>
    <Text style={abs(X0, 770, 900)} size={44}>
      Reflect. Realign. <Highlight>Grow.</Highlight>
    </Text>
    <Text style={abs(X0, 905, 1000)} size={25}>
      22 December 2026 · 9:00 AM–10:30 AM · 90 minutes
    </Text>
    <TeamArt />
  </Frame>
);

const Why: Page = () => (
  <Frame>
    <Header section="Opening" title="How can I help us do better work?" size={80} />
    <Text style={abs(X0, 290, 1550)} size={38}>
      I want to try three questions with you.
    </Text>
    <Card x={120} y={410} w={536} h={490} tint={TINT_YELLOW}>
      <Label>Purpose</Label>
      <CardTitle>Who benefits?</CardTitle>
      <Text style={{ marginTop: 30 }}>
        Think of something we shipped. What got easier for the person using it?
      </Text>
    </Card>
    <Card x={692} y={410} w={536} h={490} tint={TINT_BLUE}>
      <Label>People</Label>
      <CardTitle>Who needs help?</CardTitle>
      <Text style={{ marginTop: 30 }}>
        Where would a second opinion, a new skill or a decision from me make a difference?
      </Text>
    </Card>
    <Card x={1264} y={410} w={536} h={490} tint={TINT_GREEN}>
      <Label>Process</Label>
      <CardTitle>What gets in the way?</CardTitle>
      <Text style={{ marginTop: 30 }}>
        Which part of our routine helps us do good work? Which part would you change first?
      </Text>
    </Card>
  </Frame>
);

const Discipline = ({
  title,
  description,
  tint,
}: {
  title: string;
  description: string;
  tint: string;
}) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 28,
      height: 129,
      borderBottom: `1.5px solid ${RULE}`,
    }}
  >
    <span style={{ width: 28, height: 28, borderRadius: 8, background: tint, flexShrink: 0 }} />
    <strong style={{ fontSize: 35, width: 460 }}>{title}</strong>
    <Text size={30}>{description}</Text>
  </div>
);

const Strengths: Page = () => (
  <Frame>
    <Header section="Opening" title="One team, different strengths." size={89} />
    <div style={abs(X0, 325, 1680)}>
      <Discipline
        title="Software developers"
        description="Build and maintain reliable systems and web applications."
        tint={BLUE}
      />
      <Discipline
        title="Multimedia developers"
        description="Bring stories and creative assets to life."
        tint={PINK}
      />
      <Discipline
        title="UI/UX designers"
        description="Make experiences useful and usable."
        tint={YELLOW}
      />
      <Discipline
        title="Project managers"
        description="Coordinate scope, people and delivery."
        tint={RED_HEX}
      />
    </div>
    <Text style={abs(X0, 900, W)} size={35}>
      <Highlight>Four disciplines. One delivery team.</Highlight>
    </Text>
  </Frame>
);

const Recap: Page = () => (
  <Frame>
    <Eyebrow>Reflect · Where have we been?</Eyebrow>
    <h2 style={{ ...abs(X0, 265, 970), ...headline(128) }}>
      Look back.
      <br />
      Learn from
      <br />
      the work.
    </h2>
    <Text style={abs(X0, 755, 910)} size={38}>
      Think of a moment when a teammate made your work better. What did they do?
    </Text>
    <RecapArt />
  </Frame>
);

const Accomplishments: Page = () => (
  <Frame>
    <Header section="Reflect" title="Who did we build this for?" size={86} />
    <Card x={120} y={320} w={810} h={280} tint={TINT_BLUE}>
      <Label>Projects & systems</Label>
      <CardTitle size={43}>MAIM, eYT, Kindygo, eKehadiran</CardTitle>
      <div style={{ fontSize: 32, lineHeight: 1.4, color: BODY, marginTop: 18 }}>
        We help people apply for aid, schools manage daily tasks and DBP staff record attendance.
      </div>
    </Card>
    <Card x={966} y={320} w={834} h={280} tint={TINT_PINK}>
      <Label>Creative & design</Label>
      <CardTitle size={43}>ESP textbook support</CardTitle>
      <Text style={{ marginTop: 18 }}>
        We created videos and educational web apps to help primary school pupils explore textbook
        lessons.
      </Text>
    </Card>
    <Card x={120} y={632} w={810} h={280} tint={TINT_GREEN}>
      <Label>Coordination & execution</Label>
      <CardTitle size={43}>Coordinating ESP and systems</CardTitle>
      <Text style={{ marginTop: 18 }}>
        When project deadlines competed, how did we decide what needed attention first?
      </Text>
    </Card>
    <Card x={966} y={632} w={834} h={280} tint={TINT_YELLOW}>
      <Label>Lessons learned</Label>
      <CardTitle size={43}>Ask for feedback early</CardTitle>
      <Text style={{ marginTop: 18 }}>
        What did we learn from end users and BSTP? What should we change in the next version?
      </Text>
    </Card>
  </Frame>
);

const Dimension = ({ name, question }: { name: string; question: string }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 40,
      height: 112,
      borderBottom: `1.5px solid ${RULE}`,
    }}
  >
    <strong style={{ width: 395, fontSize: 43, letterSpacing: '-0.03em' }}>{name}</strong>
    <Text size={34}>{question}</Text>
  </div>
);

const Review: Page = () => (
  <Frame>
    <Header section="Reflect · Where are we now?" title="How are we doing?" />
    <div style={abs(X0, 330, W)}>
      <Dimension
        name="Delivery"
        question="When did we know we could meet the date we’d promised?"
      />
      <Dimension name="Quality" question="How did we check that the result worked for the user?" />
      <Dimension
        name="Communication"
        question="Who needed an update, and when did they hear from us?"
      />
      <Dimension name="Accountability" question="When plans changed, who followed through?" />
      <Dimension name="Collaboration" question="Whose input changed the result for the better?" />
    </div>
  </Frame>
);

const Prompt = ({
  x,
  y,
  tint,
  heading,
  prompt,
}: {
  x: number;
  y: number;
  tint: string;
  heading: string;
  prompt: string;
}) => (
  <Card x={x} y={y} w={810} h={275} tint={tint}>
    <CardTitle size={44}>{heading}</CardTitle>
    <Text style={{ marginTop: 24 }}>{prompt}</Text>
    <Text size={25} style={{ marginTop: 24, color: SOFT }}>
      {'\n'}
    </Text>
  </Card>
);

const Gaps: Page = () => (
  <Frame>
    <Header section="Reflect · Discussion" title="What do you need from me?" size={86} />
    <Prompt
      x={120}
      y={325}
      tint={TINT_GREEN}
      heading="What is working?"
      prompt="What have I done that you’d like me to keep doing?"
    />
    <Prompt
      x={990}
      y={325}
      tint={TINT_PINK}
      heading="What is not working?"
      prompt="When have you had to wait for a decision from me?"
    />
    <Prompt
      x={120}
      y={635}
      tint={TINT_BLUE}
      heading="What needs improvement?"
      prompt="Where would earlier feedback help you?"
    />
    <Prompt
      x={990}
      y={635}
      tint={TINT_YELLOW}
      heading="What should we stop doing?"
      prompt="Which meeting or approval could we drop?"
    />
  </Frame>
);

const ChangeRow = ({
  title,
  question,
  action,
}: {
  title: string;
  question: string;
  action: string;
}) => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: '320px 630px 1fr',
      gap: 30,
      alignItems: 'center',
      minHeight: 144,
      borderBottom: `1.5px solid ${RULE}`,
    }}
  >
    <strong style={{ fontSize: 36 }}>{title}</strong>
    <Text size={30}>{question}</Text>
    <Text size={30} style={{ color: INK }}>
      {action}
    </Text>
  </div>
);

const Change: Page = () => (
  <Frame>
    <Header section="Reflect · A project example" title="Let’s try giving useful feedback." />
    <div style={abs(X0, 320, W)}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '320px 630px 1fr',
          gap: 30,
          paddingBottom: 20,
          borderBottom: '2px solid #191919',
          color: BODY,
          fontSize: 25,
          fontWeight: 650,
        }}
      >
        <span>Area</span>
        <span>What we might hear</span>
        <span>A more useful conversation</span>
      </div>
      <ChangeRow
        title="Delivery"
        question="“We’re behind.”"
        action="“Which decision would protect Friday’s release?”"
      />
      <ChangeRow
        title="Quality"
        question="“The design feels off.”"
        action="“I missed the Save button. Can we watch someone try it?”"
      />
      <ChangeRow
        title="Communication"
        question="“Keep me posted.”"
        action="“If the API changes, tell me before I start the integration.”"
      />
      <ChangeRow
        title="Collaboration"
        question="“Bring us in earlier.”"
        action="“Can we review the storyboard together before recording?”"
      />
    </div>
  </Frame>
);

const Realign: Page = () => (
  <Frame>
    <Eyebrow>Realign · Where are we going?</Eyebrow>
    <h2 style={{ ...abs(X0, 275, 965), ...headline(126) }}>
      Clear roles.
      <br />
      Shared
      <br />
      direction.
    </h2>
    <Text size={38} style={abs(X0, 760, 940)}>
      When I ask you to lead a project, I owe you a clear goal.{' '}
      <Highlight>You need room to decide.</Highlight>
    </Text>
    <DirectionArt />
  </Frame>
);

const RoleRow = ({ name, responsibilities }: { name: string; responsibilities: string }) => (
  <div
    style={{
      display: 'grid',
      gridTemplateColumns: '440px 1fr',
      gap: 32,
      alignItems: 'center',
      minHeight: 140,
      borderBottom: `1.5px solid ${RULE}`,
    }}
  >
    <strong style={{ fontSize: 33, lineHeight: 1.15 }}>{name}</strong>
    <Text size={29}>{responsibilities}</Text>
  </div>
);

const Roles: Page = () => (
  <Frame>
    <Header
      section="Realign · Functional responsibilities"
      title="What can we count on each other for?"
      size={80}
    />
    <div style={abs(X0, 310, W)}>
      <RoleRow
        name="Software developers"
        responsibilities="Architecture · Web apps · Frontend & backend · APIs & integration · Databases · Code quality · Performance · Deployment & maintenance · Documentation"
      />
      <RoleRow
        name="Multimedia developers"
        responsibilities="Video · Motion graphics & animation · Multimedia content · Visual storytelling · Digital assets · Production quality"
      />
      <RoleRow
        name="UI/UX designers"
        responsibilities="UI · UX · User research · Wireframing & prototyping · Design systems · Usability & accessibility"
      />
      <RoleRow
        name="Project managers"
        responsibilities="Planning · Requirements · Task assignment & coordination · Timelines & milestones · Progress · Risks & issues · Delivery coordination"
      />
    </div>
    <Text style={abs(X0, 910, W)} size={30}>
      <Highlight>
        These roles overlap. Bring the people who will build, test and deliver the work into
        planning.
      </Highlight>
    </Text>
  </Frame>
);

const FlowBox = ({
  x,
  y,
  w,
  title,
  tint,
}: {
  x: number;
  y: number;
  w: number;
  title: string;
  tint: string;
}) => (
  <div
    style={{
      ...abs(x, y, w, 118),
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      padding: 16,
      boxSizing: 'border-box',
      borderRadius: 24,
      background: tint,
      fontSize: 34,
      fontWeight: 720,
      lineHeight: 1.12,
    }}
  >
    {title}
  </div>
);

const Collaborate: Page = () => (
  <Frame>
    <Header section="Realign · Collaboration" title="How we work together." />
    <Text style={abs(X0, 300, W)} size={35}>
      One shared project, with feedback and iteration throughout.
    </Text>
    <FlowBox x={120} y={440} w={310} title="Requirements" tint={TINT_YELLOW} />
    <FlowBox x={480} y={440} w={280} title="Planning" tint={TINT_BLUE} />
    <FlowBox x={810} y={440} w={320} title="Design" tint={TINT_PINK} />
    <FlowBox x={1180} y={440} w={620} title="Development / production" tint={TINT_GREEN} />
    <FlowBox x={120} y={700} w={460} title="Delivery" tint={TINT_GREEN} />
    <FlowBox x={640} y={700} w={540} title="Review" tint={TINT_YELLOW} />
    <FlowBox x={1240} y={700} w={560} title="Quality assurance" tint={TINT_BLUE} />
    <Ink width={1680} height={450} style={abs(120, 420)}>
      <path d="M314 80H355M345 70L355 80L345 90M644 80H685M675 70L685 80L675 90M1014 80H1055M1045 70L1055 80L1045 90M1370 140V272M1360 262L1370 272L1380 262M1116 339H1065M1075 329L1065 339L1075 349M516 339H465M475 329L465 339L475 349" />
      <path
        d="M1390 272Q1390 200 840 200L840 145M830 155L840 145L850 155"
        stroke={RED_HEX}
        strokeDasharray="8 9"
      />
    </Ink>
    <Text style={abs(X0, 900, W)} size={30}>
      Adapt the path to each project. Review and iterate as needed.
    </Text>
  </Frame>
);

const Standard = ({ n, title, description }: { n: string; title: string; description: string }) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'baseline',
      gap: 22,
      minHeight: 145,
      borderBottom: `1.5px solid ${RULE}`,
    }}
  >
    <span style={{ fontSize: 26, color: RED, fontWeight: 700 }}>{n}</span>
    <div>
      <CardTitle size={38}>{title}</CardTitle>
      <Text size={29} style={{ marginTop: 12 }}>
        {description}
      </Text>
    </div>
  </div>
);

const Standards: Page = () => (
  <Frame>
    <Header
      section="Grow · How do we work better?"
      title="What we can expect from each other."
      size={80}
    />
    <div style={abs(120, 330, 800)}>
      <Standard
        n="01"
        title="Clear project owner"
        description="One person accountable for each project."
      />
      <Standard n="02" title="Clear deliverable" description="Every task has a defined outcome." />
      <Standard
        n="03"
        title="Agreed timeline"
        description="Every deliverable has an agreed date."
      />
      <Standard n="04" title="Visible progress" description="Communicate status and next steps." />
    </div>
    <div style={abs(1000, 330, 800)}>
      <Standard
        n="05"
        title="Early escalation"
        description="Tell us what’s stuck and what help you need."
      />
      <Standard
        n="06"
        title="Quality assurance"
        description="Review work against agreed standards."
      />
      <Standard
        n="07"
        title="Document decisions"
        description="Record decisions and key discussions."
      />
      <Standard
        n="08"
        title="Own commitments"
        description="If a date slips, tell the people counting on you."
      />
    </div>
  </Frame>
);

const CreativeTrials: Page = () => (
  <Frame>
    <Header
      section="Grow · AI-assisted multimedia"
      title="Where could AI help us tell a story?"
      size={84}
    />
    <Card x={120} y={310} w={810} h={430} tint={TINT_BLUE}>
      <Label>Video generation</Label>
      <CardTitle size={43}>Make a 15-second clip</CardTitle>
      <Text style={{ marginTop: 24 }}>
        Start with one storyboard. Generate two versions with AI, then edit the stronger one. Where
        did we save time? What needed a human touch?
      </Text>
    </Card>
    <Card x={966} y={310} w={834} h={430} tint={TINT_GREEN}>
      <Label>Three.js web app</Label>
      <CardTitle size={43}>Let the reader explore</CardTitle>
      <Text style={{ marginTop: 24 }}>
        Use AI to help code a 3D scene from the same storyboard. Let readers tap an object to hear a
        sound or start an animation. Test it on a phone.
      </Text>
    </Card>
    <Text style={abs(X0, 810, W)} size={40}>
      <Highlight>Who wants to pair up?</Highlight> Bring both versions and show us one thing you
      changed.
    </Text>
  </Frame>
);

const AdventureTrial: Page = () => (
  <Frame>
    <Header section="Grow · Moving beyond Unity" title="LOE BOOKS: Adventure" size={84} />
    <Card x={120} y={310} w={810} h={430} tint={TINT_BLUE}>
      <Label>01 · Revisit the 3D engine</Label>
      <CardTitle size={43}>Recreate one page</CardTitle>
      <Text style={{ marginTop: 24 }}>
        Pick a page with narration, animation and touch. Rebuild it in Three.js or another 3D
        engine. Can a reader follow the story as easily as in Unity?
      </Text>
    </Card>
    <Card x={966} y={310} w={834} h={430} tint={TINT_GREEN}>
      <Label>02 · Test the mobile app</Label>
      <CardTitle size={43}>Try Expo (React Native)</CardTitle>
      <Text style={{ marginTop: 24 }}>
        Test that page on Android and iOS. Aim for free development tools. Record any costs for
        builds, hosting and distribution.
      </Text>
    </Card>
    <Text style={abs(X0, 810, W)} size={40}>
      <Highlight>Before we migrate,</Highlight> compare load time, smoothness and effort to update a
      page.
    </Text>
  </Frame>
);

const Attendance: Page = () => (
  <Frame>
    <Eyebrow>Grow · Attendance rollout</Eyebrow>
    <h2 style={{ ...abs(X0, 240, 1030), ...headline(112) }}>
      Introducing
      <br />
      Attendance
      <br />
      Management.
    </h2>
    <Text size={37} style={abs(X0, 635, 930)}>
      Our new web-based Attendance Management System.
    </Text>
    <div style={{ ...abs(X0, 765, 900), fontSize: 50, fontWeight: 720, color: INK }}>
      <Highlight>https://attendance.mzr.my</Highlight>
    </div>
    <Text size={29} style={abs(X0, 850, 900)}>
      Beta starts today · Mandatory from 1 January 2027
    </Text>
    <BrowserArt />
  </Frame>
);

const Account: Page = () => (
  <Frame>
    <Header
      section="Attendance · Google Workspace SSO"
      title="One account. No extra password."
      size={90}
    />
    <Card x={120} y={330} w={1010} h={570} tint={TINT_BLUE}>
      <Label>How to sign in</Label>
      <CardTitle size={55}>Use your assigned Google Workspace account.</CardTitle>
      <Text size={36} style={{ marginTop: 50 }}>
        1. Visit https://attendance.mzr.my
      </Text>
      <Text size={36} style={{ marginTop: 18 }}>
        2. Select Google sign-in
      </Text>
      <Text size={36} style={{ marginTop: 18 }}>
        3. Authenticate with your work account
      </Text>
      <Text size={36} style={{ marginTop: 18 }}>
        4. Access the attendance application
      </Text>
    </Card>
    <Card x={1164} y={330} w={636} h={570} tint={TINT_YELLOW}>
      <Label>Already provided to all staff</Label>
      <CardTitle size={51}>Google Workspace SSO</CardTitle>
      <Text size={35} style={{ marginTop: 36 }}>
        No separate app username.
      </Text>
      <Text size={35} style={{ marginTop: 20 }}>
        No separate app password.
      </Text>
      <Text size={35} style={{ marginTop: 28, color: INK, fontWeight: 650 }}>
        Personal Google accounts must not be used.
      </Text>
    </Card>
  </Frame>
);

const Punch: Page = () => (
  <Frame>
    <Header section="Attendance · Live demonstration" title="Punch in. Punch out." />
    <div style={abs(X0, 320, 890)}>
      <PunchStep number="1">Visit the website.</PunchStep>
      <PunchStep number="2">Sign in with Google Workspace.</PunchStep>
      <PunchStep number="3">Open the attendance dashboard.</PunchStep>
      <PunchStep number="4">Punch in when you start.</PunchStep>
      <PunchStep number="5">Do your work.</PunchStep>
      <PunchStep number="6">Punch out when you finish.</PunchStep>
      <PunchStep number="7">Check that both times were recorded.</PunchStep>
    </div>
    <Card x={1030} y={310} w={770} h={620} tint={TINT_YELLOW}>
      <div style={{ textAlign: 'center' }}>
        <CardTitle size={48}>Start testing today.</CardTitle>
        <Text style={{ marginTop: 12 }}>Be ready by 1 January 2027.</Text>
        <img
          src={attendanceQr}
          alt="Scan to open the attendance system"
          style={{
            display: 'block',
            width: 330,
            height: 330,
            margin: '30px auto',
            imageRendering: 'pixelated',
          }}
        />
        <a
          href="https://attendance.mzr.my"
          target="_blank"
          rel="noreferrer"
          style={{ color: INK, fontWeight: 720, fontSize: 39 }}
        >
          https://attendance.mzr.my
        </a>
      </div>
    </Card>
  </Frame>
);

const PunchStep = ({ number, children }: { number: string; children: ReactNode }) => (
  <div style={{ ...row, height: 87, gap: 28, fontSize: 38, fontWeight: 570 }}>
    <span
      style={{
        ...row,
        justifyContent: 'center',
        width: 56,
        height: 56,
        borderRadius: 28,
        background: TINT_BLUE,
        fontSize: 29,
        fontWeight: 720,
      }}
    >
      {number}
    </span>
    {children}
  </div>
);

const Rollout: Page = () => {
  const live = useIsActivePage();
  return (
    <Frame>
      <Header
        section="Attendance · Rollout"
        title="Beta today. Mandatory from 1 January."
        size={78}
      />
      <Card x={120} y={320} w={810} h={600} tint={TINT_BLUE}>
        <Label>Beta rollout</Label>
        <div style={{ ...headline(88), marginBottom: 12 }}>22–31 Dec 2026</div>
        <Text size={32}>Everyone must test both punches.</Text>
        <div style={{ marginTop: 36, display: 'grid', gap: 17 }}>
          <Text size={32}>• Sign in with your work account</Text>
          <Text size={32}>• Punch in, then punch out</Text>
          <Text size={32}>• Check both times in your record</Text>
          <Text size={32}>• Report bugs and incorrect records</Text>
        </div>
      </Card>
      <Card x={966} y={320} w={834} h={600} tint={TINT_YELLOW}>
        <Label>Mandatory implementation</Label>
        <div style={{ ...headline(92), marginBottom: 12 }}>1 Jan 2027</div>
        <Text size={35} style={{ color: INK, fontWeight: 700 }}>
          Compulsory for all staff.
        </Text>
        <Text size={37} style={{ marginTop: 64 }}>
          Use attendance.mzr.my to record the start and end of every workday.
        </Text>
        <Text size={32} style={{ marginTop: 24 }}>
          Check your record before you sign off.
        </Text>
      </Card>
      <CircleDoodle x={937} y={384} w={640} h={130} live={live} />
    </Frame>
  );
};

const Commitments: Page = () => (
  <Frame>
    <Header section="Grow · Commitment" title="Our commitments for 2027." size={91} />
    <Card x={120} y={310} w={810} h={610} tint={TINT_GREEN}>
      <CardTitle size={48}>My part and yours</CardTitle>
      <Text size={32} style={{ marginTop: 30 }}>
        I’ll explain why the work matters and which decisions you can make.
      </Text>
      <Text size={32} style={{ marginTop: 20 }}>
        I’ll give you specific feedback while there’s still time to use it.
      </Text>
      <Text size={32} style={{ marginTop: 20 }}>
        Choose one commitment to share today.
      </Text>
      <Text size={32} style={{ marginTop: 20 }}>
        What will you deliver, by when, and who will review it with you?
      </Text>
      <Text size={32} style={{ marginTop: 20 }}>
        What help do you need from me?
      </Text>
    </Card>
    <Card x={966} y={310} w={834} h={610} tint={TINT_YELLOW}>
      <CardTitle size={48}>Attendance compliance</CardTitle>
      <Text size={32} style={{ marginTop: 30 }}>
        • Record attendance accurately
      </Text>
      <Text size={32} style={{ marginTop: 20 }}>
        • Punch in when starting work
      </Text>
      <Text size={32} style={{ marginTop: 20 }}>
        • Punch out when ending work
      </Text>
      <Text size={32} style={{ marginTop: 20 }}>
        • Verify captured records
      </Text>
      <Text size={32} style={{ marginTop: 20 }}>
        • Report missed punches promptly
      </Text>
      <Text size={32} style={{ marginTop: 20 }}>
        • Report access issues immediately
      </Text>
    </Card>
  </Frame>
);

const Closing: Page = () => (
  <Frame>
    <Eyebrow>2027 · Shared accountability</Eyebrow>
    <h2 style={{ ...abs(X0, 220, 1120), ...headline(126) }}>
      One team.
      <br />
      One direction.
    </h2>
    <div
      style={{
        ...abs(X0, 535, 980),
        fontFamily: SERIF,
        fontSize: 58,
        fontStyle: 'italic',
        lineHeight: 1.18,
      }}
    >
      We each bring a different strength. We all share responsibility for the quality of what we
      deliver.
    </div>
    <Text size={38} style={abs(X0, 835, 960)}>
      <Highlight>Shared accountability. Better delivery.</Highlight>
    </Text>
    <DirectionArt tint={TINT_GREEN} />
  </Frame>
);

const Projects2026: Page = () => (
  <Frame>
    <Header section="2026 · Project review" title="What we worked on in 2026" size={82} />
    <Card x={120} y={276} w={825} h={310} tint={TINT_BLUE}>
      <CardTitle size={38}>Education and multimedia</CardTitle>
      <Text size={29} style={{ marginTop: 18 }}>
        ESP textbook videos and interactive web apps
        <br />
        BSTP Form 4 Mathematics and TVET tutorials
        <br />
        Primary textbook 3D illustrations · Kindygo
        <br />
        LOE Portal · LOE Mall · LOE BOOKS: Adventure
      </Text>
    </Card>
    <Card x={975} y={276} w={825} h={310} tint={TINT_GREEN}>
      <CardTitle size={38}>Public services and systems</CardTitle>
      <Text size={29} style={{ marginTop: 18 }}>
        MAIM iMuallaf · MAIM Kiosk · eYT
        <br />
        DBP eKehadiran · eDBP · Wadah
        <br />
        DBP Dictionary app · MPP Dashboard
        <br />
        ATSC IDS · OPIH · LOISB IMAP
      </Text>
    </Card>
    <Card x={120} y={610} w={825} h={310} tint={TINT_PINK}>
      <CardTitle size={38}>Websites, stores and events</CardTitle>
      <Text size={29} style={{ marginTop: 18 }}>
        MCKK Foundation and Shop · Premier 7s
        <br />
        ANSARA Karnival Sukan · DUCK Leadership
        <br />
        Lensaku · Nilecraft Network · Sorient Store
        <br />
        MZR Group website · SocialPrint
      </Text>
    </Card>
    <Card x={975} y={610} w={825} h={310} tint={TINT_YELLOW}>
      <CardTitle size={38}>Tools and internal projects</CardTitle>
      <Text size={29} style={{ marginTop: 18 }}>
        MZR Attendance · MZR Bookings
        <br />
        MZR Labs · MZR Linkworks · MZR CPD
        <br />
        Jawi Character Desk
        <br />
        DBP ESP Starter Kit and repository sync
      </Text>
    </Card>
    <Text size={27} style={abs(X0, 942, W)}>
      What’s missing? Let’s include ongoing work, prototypes and maintenance too.
    </Text>
  </Frame>
);

export const meta: SlideMeta = {
  title: 'Growing Together 2027',
  createdAt: '2026-12-21T22:47:23.081Z',
  theme: 'fieldwork',
};

export const notes: string[] = [
  '2 min · 9:00 AM. I’ve been reading The Making of a Manager by Julie Zhuo. It left me with a question I want to ask you directly. What could I do differently that would make it easier for this team to do work we’re proud of? Give everyone a moment to think.',
  '4 min · Let’s use purpose, people and process to look at one project. Who was it for? Who had room to make decisions? Which part of our routine helped? By 10:30 I want us to have one change to try, someone to lead it and a date to check back.',
  '4 min · Pick a recent piece of work. Ask the person who delivered it to name someone whose contribution the rest of us might have missed. What did that person see that you couldn’t see on your own? Follow that story into the recap.',
  '2 min · Think about the last time someone made your work easier. Maybe they caught a confusing interaction in a prototype or spotted a missing requirement. Give people a quiet minute to recall their own example.',
  '5 min · Ask the ESP team to compare what pupils found difficult with one piece of feedback from BSTP. Where did they agree? What did each reveal? Ask where people needed help applying for aid through MAIM or eYT, managing a school in Kindygo or recording attendance at DBP with eKehadiran. Keep examples anonymous. If we don’t know, what could we observe next time? Ask what I could have clarified sooner when priorities competed. Agree on one early test and who will organise it.',
  '5 min · Keep the same project in mind. Walk through the promise we made, what we delivered and what we heard from users. Where are we guessing? If we don’t know the outcome, decide who can find out.',
  '5 min · I’ll listen first. Take a minute to write down one thing I could change. You can tell me privately if that feels easier. When someone shares, repeat what you heard and ask whether you understood. Resist the urge to explain your decision.',
  '5 min · These are hypothetical examples. Pick one and ask a pair to try the conversation aloud. What did you notice? How did it affect your work? What would you ask for next? Invite the other person’s perspective before agreeing on a change.',
  '3 min · Imagine I ask you to lead a release. You’ll need to know who it serves, what success looks like and which decisions are yours. Ask the room which decisions still feel unclear. Let’s make those boundaries explicit.',
  '7 min · Choose one current project. Who owns the result? Who can decide on a design change, an API change or a release date? Ask each discipline what it needs from another. Agree on where I should step in and where the owner can proceed independently.',
  '5 min · Imagine a usability test reveals that someone can’t finish a form. Who needs to see the finding? Trace the path back to design and development. Ask when a quick review could have caught it sooner.',
  '5 min · Pick one standard and make it observable. If a dependency threatens a deadline, what would a useful update sound like? Try saying what changed, who is affected and what decision you need. Agree where we’ll record that decision.',
  '3 min · Invite a multimedia creator and a developer to choose a story together. Ask them to show the raw clip, the edit and the working web app. What did AI get wrong? I’ll help make time for a review. Agree on a demo date.',
  '3 min · What stopped us last time? Ask the team to name the riskiest assumption and test it first. Compare the same page on the same phone with Unity. Who will show us the results and recommend a stack? Set a review date before committing to the full migration.',
  '3 min · Here’s a change that affects every one of us, including me. Open https://attendance.mzr.my. I’ll walk through it first, then give everyone time to try. The drawing is illustrative. Use the live application for the demonstration.',
  '4 min · Choose Google sign-in and the Google Workspace account the organisation issued to you. Google may ask you to authenticate. The attendance app has no separate credentials. If you see your personal account, switch to your work account. Who needs help getting in?',
  '5 min · Scan the code or type the address. Walk through starting work, ending work and checking both entries. During beta, everyone needs to try both actions. What would you expect to see after each punch? Report any discrepancy so we can investigate.',
  '3 min · The beta runs from 22 through 31 December 2026. Tell us about bugs, missing entries and anything confusing so we can improve the experience. From 1 January 2027 every staff member must use this system. Check that everyone understands the date.',
  '10 min · I’ll go first. I’ll explain what success looks like and give feedback early enough to act on. Now write one commitment, a date and the name of a reviewer. Share it with a partner. What help do you need? Record the commitments and agree when to revisit them. Review the attendance responsibilities together.',
  '5 min · Leave time for questions. Read back the change we chose, who owns it and when we’ll check the result. Ask what I missed. If you raise something I can’t answer today, let’s agree when I’ll come back to you. Thank the people who spoke candidly.',
  '2 min · This working list combines projects we discussed with local workspace activity in 2026. Some entries may be prototypes or maintenance. Ask which projects belong to this team, what is missing and who helped behind the scenes. LOE BOOKS: Adventure is an existing product. The proposed migration is still under consideration. Thank everyone and close at 10:30 AM.',
];

export default [
  Cover,
  Why,
  Strengths,
  Recap,
  Accomplishments,
  Review,
  Gaps,
  Change,
  Realign,
  Roles,
  Collaborate,
  Standards,
  CreativeTrials,
  AdventureTrial,
  Attendance,
  Account,
  Punch,
  Rollout,
  Commitments,
  Closing,
  Projects2026,
] satisfies Page[];
