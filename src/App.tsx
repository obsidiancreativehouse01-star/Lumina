import React, { useEffect, useRef, useState } from 'react';

const ROOM_PLATE_URL = `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261119_114205_7235737c-137f-49d3-b967-ff0d65b5c4d3.png'
)}&w=2048&q=85`;

const HOUSE_SHEET_URL = `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261119_114207_afc537ef-59b8-44f3-bea8-6e64ae6af08f.png'
)}&w=1400&q=85`;

const HERO_VIDEO_URL = '/assets/aistudio/7e048e90-e70d-4299-b13f-0ad2d08e4eb7_4c3ef3dc.mp4';

interface PropertyItem {
  id: string;
  title: string;
  subtitle: string;
  price: string;
  beds: number;
  baths: number;
  area: string;
  bgPos: string;
  location: string;
  description: string;
  highlights: string[];
}

const PROPERTIES: PropertyItem[] = [
  {
    id: 'lumen-gardens',
    title: 'Lumen Gardens',
    subtitle: 'Soft Modern Retreats',
    price: '$412,000',
    beds: 3,
    baths: 2,
    area: '180 m²',
    bgPos: '1% 1%',
    location: 'Harbor West Pavilion',
    description:
      'Low-slung architectural sanctuary framed by mature sakura trees, warm travertine terraces, and floor-to-ceiling glazing opening onto private landscaped courts.',
    highlights: ['Private Courtyard Terrace', 'Radiant Stone Flooring', 'Evening Garden Lighting'],
  },
  {
    id: 'maple-terrace',
    title: 'Maple Terrace',
    subtitle: 'Classic Family House',
    price: '$528,000',
    beds: 4,
    baths: 3,
    area: '240 m²',
    bgPos: '99% 1%',
    location: 'Crestview Promenade',
    description:
      'Two-storey contemporary residence featuring sunlit double-height living spaces, limestone hearth, and expansive wraparound timber balconies.',
    highlights: ['Double-Height Gallery', 'Chef Marble Island', 'Three-Car Architectural Garage'],
  },
  {
    id: 'cedar-hollows',
    title: 'Cedar Hollows',
    subtitle: 'Timber Glass Cottage',
    price: '$365,000',
    beds: 2,
    baths: 2,
    area: '150 m²',
    bgPos: '1% 99%',
    location: 'North Cove Ridge',
    description:
      'Sculpted cedar A-frame retreat engineered with triple-glazed twilight panes, bespoke oak joinery, and uninterrupted water-edge sightlines.',
    highlights: ['Panoramic A-Frame Glass', 'Bespoke Cedar Millwork', 'Heated Plunge Deck'],
  },
  {
    id: 'rosewood-lane',
    title: 'Rosewood Lane',
    subtitle: 'Twilight Stone Manor',
    price: '$486,000',
    beds: 4,
    baths: 3,
    area: '260 m²',
    bgPos: '99% 99%',
    location: 'Upper Skyline Heights',
    description:
      'Hand-dressed stone manor balancing heritage masonry proportions with minimalist glass pavilions and dusk-lit rooftop entertaining decks.',
    highlights: ['Hand-Dressed Limestone', 'Rooftop Fire Lounge', 'Private Wine Cellar'],
  },
];

type LangCode = 'Eng' | 'Esp' | 'Fra';

const COPY: Record<
  LangCode,
  {
    nav: { home: string; about: string; list: string; contact: string; signup: string };
    buildLine1: string;
    buildLine2: string;
    para: [string, string, string, string];
  }
> = {
  Eng: {
    nav: {
      home: 'Home',
      about: 'About Us',
      list: 'Property List',
      contact: 'Contact Us',
      signup: 'Sign up',
    },
    buildLine1: 'Shape Your',
    buildLine2: 'Future.',
    para: [
      'Discover remarkable homes and towers set over a calm lit harbor,',
      'from quiet garden villas to lofty sky suites with sweeping views. A',
      'calm advisor guides you from the very first visit to the final',
      'key, so you find the place that fits.',
    ],
  },
  Esp: {
    nav: {
      home: 'Inicio',
      about: 'Nosotros',
      list: 'Propiedades',
      contact: 'Contacto',
      signup: 'Regístrate',
    },
    buildLine1: 'Forja Tu',
    buildLine2: 'Futuro.',
    para: [
      'Descubre residencias y torres excepcionales frente al puerto,',
      'desde villas ajardinadas hasta suites panorámicas en las alturas.',
      'Un asesor dedicado te acompaña desde la primera visita hasta',
      'la entrega final de llaves para encontrar tu lugar ideal.',
    ],
  },
  Fra: {
    nav: {
      home: 'Accueil',
      about: 'À propos',
      list: 'Propriétés',
      contact: 'Contact',
      signup: 'S’inscrire',
    },
    buildLine1: 'Façonnez',
    buildLine2: 'L’Avenir.',
    para: [
      'Découvrez des demeures et tours d’exception face au port,',
      'des villas de jardin paisibles aux suites célestes panoramiques.',
      'Un conseiller attentif vous guide de la première visite jusqu’à',
      'la remise des clés pour trouver le lieu qui vous correspond.',
    ],
  },
};

function clamp(v: number, min = 0, max = 1): number {
  return v < min ? min : v > max ? max : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

// Cubic-bezier solver using Newton-Raphson iteration
function makeBezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;

  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  const sampleX = (u: number) => ((ax * u + bx) * u + cx) * u;
  const sampleDX = (u: number) => (3 * ax * u + 2 * bx) * u + cx;
  const sampleY = (u: number) => ((ay * u + by) * u + cy) * u;

  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let u = x;
    for (let i = 0; i < 8; i++) {
      const err = sampleX(u) - x;
      if (Math.abs(err) < 1e-6) break;
      const d = sampleDX(u);
      if (Math.abs(d) < 1e-6) break;
      u -= err / d;
    }
    if (u < 0 || u > 1) {
      let lo = 0;
      let hi = 1;
      u = x;
      for (let i = 0; i < 14; i++) {
        const val = sampleX(u);
        if (Math.abs(val - x) < 1e-6) break;
        if (x > val) lo = u;
        else hi = u;
        u = 0.5 * (lo + hi);
      }
    }
    return sampleY(u);
  };
}

// Fritsch-Carlson monotone cubic interpolation
function makeMonotoneSpline(xs: number[], ys: number[]): (x: number) => number {
  const n = xs.length;
  const d = new Array<number>(n - 1);
  const m = new Array<number>(n);

  for (let i = 0; i < n - 1; i++) {
    d[i] = (ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]);
  }

  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) {
      m[i] = 0;
    } else {
      const w1 = 2 * (xs[i + 1] - xs[i]) + (xs[i] - xs[i - 1]);
      const w2 = (xs[i + 1] - xs[i]) + 2 * (xs[i] - xs[i - 1]);
      m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
    }
  }

  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) {
      m[i] = 0;
      m[i + 1] = 0;
    } else {
      const a = m[i] / d[i];
      const b = m[i + 1] / d[i];
      const s = a * a + b * b;
      if (s > 9) {
        const tau = 3 / Math.sqrt(s);
        m[i] = tau * a * d[i];
        m[i + 1] = tau * b * d[i];
      }
    }
  }

  return (x: number) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    const h00 = 2 * t3 - 3 * t2 + 1;
    const h10 = t3 - 2 * t2 + t;
    const h01 = -2 * t3 + 3 * t2;
    const h11 = t3 - t2;
    return h00 * ys[i] + h10 * h * m[i] + h01 * ys[i + 1] + h11 * h * m[i + 1];
  };
}

const EASE_CAM = makeBezier(0.45, 0.6, 0.65, 1);
const EASE_NAV = makeBezier(0.33, 0, 0.2, 1);
const EASE_HEAD = makeBezier(0.3, 0.15, 0.2, 1);
const EASE_COPY = makeBezier(0.25, 0.75, 0.2, 1);
const EASE_EXIT = makeBezier(0.5, 0, 0.75, 0.4);
const EASE_PUSH = makeBezier(0.45, 0, 0.55, 1);
const EASE_CARD = makeBezier(0.25, 0.75, 0.2, 1);

const PULLBACK_SPLINE = makeMonotoneSpline(
  [9.0, 9.2, 9.5, 9.8, 10.1, 10.4, 10.63, 10.8, 10.97, 11.1, 11.3],
  [1.93, 1.749, 1.526, 1.253, 0.956, 0.642, 0.358, 0.166, 0.058, 0, 0]
);

interface CardTarget {
  x: number;
  y: number;
  w: number;
  h: number;
  fromLeft: boolean;
  delayGroup: 0 | 1; // 0 = first wave (11.25-13.1), 1 = second wave (11.55-13.3)
}

interface LayoutMetrics {
  W: number;
  H: number;
  phone: boolean;
  s: number;
  sc: number;
  pw: number;
  ph: number;
  ox: number;
  oy: number;
  g: { x: number; y: number; w: number; h: number };
  sEnd: number;
  gyEnd: number;
  navBottom: number;
  cards: CardTarget[];
}

function drawFallbackRoom(ctx: CanvasRenderingContext2D) {
  const w = 2048;
  const h = 1360;
  ctx.clearRect(0, 0, w, h);

  // Dark indigo room walls
  const wallGrad = ctx.createLinearGradient(0, 0, 0, h);
  wallGrad.addColorStop(0, '#131b3a');
  wallGrad.addColorStop(0.55, '#192247');
  wallGrad.addColorStop(0.75, '#2b264e');
  wallGrad.addColorStop(1, '#4a3d6a');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, w, h);

  // Steps at bottom of window (y: 735..860)
  ctx.fillStyle = '#252148';
  ctx.fillRect(360, 735, 1328, 125);
  ctx.fillStyle = '#c47292';
  ctx.fillRect(380, 772, 1288, 3);
  ctx.fillRect(380, 818, 1288, 3);

  // Window frame molding
  ctx.fillStyle = '#0e1530';
  ctx.fillRect(496, 148, 1058, 822);

  // Clear the three-pane window glass
  ctx.clearRect(523, 175, 1004, 773);

  // Vertical mullions
  ctx.fillStyle = '#0f1632';
  ctx.fillRect(834, 175, 20, 773);
  ctx.fillRect(1200, 175, 20, 773);

  // Silhouette figure standing on steps looking out
  ctx.fillStyle = '#0c1129';
  ctx.beginPath();
  ctx.arc(1024, 576, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(982, 608, 84, 130, 18);
  ctx.fill();
  ctx.fillRect(994, 730, 26, 112);
  ctx.fillRect(1028, 730, 26, 112);
}

export default function App() {
  const storyRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);
  const brandRef = useRef<HTMLAnchorElement | null>(null);
  const pillRef = useRef<HTMLElement | null>(null);
  const langRef = useRef<HTMLButtonElement | null>(null);
  const signupRef = useRef<HTMLButtonElement | null>(null);

  const viewRef = useRef<HTMLDivElement | null>(null);
  const skyRef = useRef<HTMLDivElement | null>(null);
  const heroVidRef = useRef<HTMLVideoElement | null>(null);
  const headRef = useRef<HTMLDivElement | null>(null);
  const wordRef = useRef<HTMLSpanElement | null>(null);
  const scriptRef = useRef<HTMLSpanElement | null>(null);
  const shadeRef = useRef<HTMLDivElement | null>(null);
  const roomRef = useRef<HTMLDivElement | null>(null);
  const roomCvRef = useRef<HTMLCanvasElement | null>(null);
  const buildRef = useRef<HTMLButtonElement | null>(null);
  const paraRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);

  const [lang, setLang] = useState<LangCode>('Eng');
  const [activeNav, setActiveNav] = useState<'home' | 'about' | 'list' | 'contact'>('home');
  const [selectedProperty, setSelectedProperty] = useState<PropertyItem | null>(null);
  const [modalMode, setModalMode] = useState<'none' | 'signup' | 'about' | 'contact' | 'film'>('none');
  const [formState, setFormState] = useState({ name: '', email: '', interest: 'Lumen Gardens', notes: '' });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formError, setFormError] = useState('');

  const layoutRef = useRef<LayoutMetrics | null>(null);
  const roomKeyedRef = useRef(false);
  const introStartRef = useRef<number | null>(null);
  const relayoutFnRef = useRef<(() => void) | null>(null);

  // Re-layout when language changes
  useEffect(() => {
    if (relayoutFnRef.current) {
      requestAnimationFrame(() => relayoutFnRef.current?.());
    }
  }, [lang]);

  useEffect(() => {
    const storyEl = storyRef.current;
    const stageEl = stageRef.current;
    const navEl = navRef.current;
    const brandEl = brandRef.current;
    const pillEl = pillRef.current;
    const langEl = langRef.current;
    const signupEl = signupRef.current;
    const viewEl = viewRef.current;
    const skyEl = skyRef.current;
    const heroVidEl = heroVidRef.current;
    const headEl = headRef.current;
    const wordEl = wordRef.current;
    const scriptEl = scriptRef.current;
    const shadeEl = shadeRef.current;
    const roomEl = roomRef.current;
    const roomCvEl = roomCvRef.current;
    const buildEl = buildRef.current;
    const paraEl = paraRef.current;

    if (
      !storyEl ||
      !stageEl ||
      !navEl ||
      !brandEl ||
      !pillEl ||
      !langEl ||
      !signupEl ||
      !viewEl ||
      !skyEl ||
      !heroVidEl ||
      !headEl ||
      !wordEl ||
      !scriptEl ||
      !shadeEl ||
      !roomEl ||
      !roomCvEl ||
      !buildEl ||
      !paraEl
    ) {
      return;
    }

    const measureCanvas = document.createElement('canvas');
    const measureCtx = measureCanvas.getContext('2d');

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches;

    const syncVideoPlayback = () => {
      if (reducedMotion) {
        heroVidEl.pause();
        heroVidEl.classList.remove('on');
      } else {
        heroVidEl.classList.add('on');
        const p = heroVidEl.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            // Autoplay fallback handled silently
          });
        }
      }
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      syncVideoPlayback();
    };
    motionQuery.addEventListener('change', handleMotionChange);

    // Load & chroma-key the room plate
    roomCvEl.width = 2048;
    roomCvEl.height = 1360;
    const roomCtx = roomCvEl.getContext('2d', { willReadFrequently: true });

    const roomImg = new Image();
    roomImg.crossOrigin = 'anonymous';
    roomImg.onload = () => {
      if (!roomCtx) return;
      try {
        roomCtx.clearRect(0, 0, 2048, 1360);
        roomCtx.drawImage(roomImg, 0, 0, 2048, 1360);
        const imgData = roomCtx.getImageData(0, 0, 2048, 1360);
        const d = imgData.data;
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i] / 255;
          const g = d[i + 1] / 255;
          const b = d[i + 2] / 255;
          const m = r > b ? r : b;
          const k = g - m;
          if (k > 0.05) {
            const alpha = 1 - smoothstep(0.1, 0.38, k);
            d[i + 3] = Math.round(d[i + 3] * alpha);
            const clampedG = Math.min(g, m * 0.96);
            d[i + 1] = Math.round(clampedG * 255);
          }
        }
        roomCtx.putImageData(imgData, 0, 0);
        roomKeyedRef.current = true;
      } catch {
        drawFallbackRoom(roomCtx);
        roomKeyedRef.current = true;
      }
    };
    roomImg.onerror = () => {
      if (roomCtx) {
        drawFallbackRoom(roomCtx);
        roomKeyedRef.current = true;
      }
    };
    roomImg.src = ROOM_PLATE_URL;

    // Start intro clock once fonts are ready (with 350ms failsafe)
    let fontsReady = false;
    const tryStartIntro = () => {
      if (introStartRef.current === null && fontsReady) {
        introStartRef.current = performance.now();
      }
    };

    const onVideoReady = () => {
      syncVideoPlayback();
    };

    if (heroVidEl.readyState >= 2) {
      onVideoReady();
    } else {
      heroVidEl.addEventListener('canplay', onVideoReady, { once: true });
      heroVidEl.addEventListener('loadeddata', onVideoReady, { once: true });
    }
    syncVideoPlayback();

    const failsafeTimer = window.setTimeout(() => {
      if (introStartRef.current === null) {
        introStartRef.current = performance.now();
      }
      syncVideoPlayback();
    }, 350);

    const measureTypography = (font: string, text: string) => {
      if (!measureCtx) {
        return {
          inkWidth: text.length * 55,
          capAscent: 72,
          fontAscent: 88,
          fontDescent: 20,
          inkHeight: 90,
          leftBearing: 0,
        };
      }
      measureCtx.textBaseline = 'alphabetic';
      measureCtx.textAlign = 'left';
      measureCtx.font = font;
      const m = measureCtx.measureText(text);
      const leftBearing = m.actualBoundingBoxLeft ?? 0;
      const rightBearing = m.actualBoundingBoxRight ?? m.width;
      const inkWidth = leftBearing + rightBearing;
      const capAscent = m.actualBoundingBoxAscent ?? 72;
      const actualDescent = m.actualBoundingBoxDescent ?? 12;
      const fontAscent = m.fontBoundingBoxAscent ?? 88;
      const fontDescent = m.fontBoundingBoxDescent ?? 22;
      return {
        inkWidth,
        capAscent,
        fontAscent,
        fontDescent,
        inkHeight: capAscent + actualDescent,
        leftBearing,
      };
    };

    const layout = () => {
      const W = stageEl.clientWidth || document.documentElement.clientWidth || window.innerWidth;
      const H = stageEl.clientHeight || window.innerHeight;
      const phone = H > 1.15 * W;
      const s = phone
        ? Math.min(W / 390, H / 700, 1.9)
        : clamp(Math.min(W / 1440, H / 900), 0.62, 1.35);

      const root = document.documentElement;
      root.style.setProperty('--s', String(s));
      root.style.setProperty('--travel', `${3.4 * H}px`);

      const sc = Math.max(W / 2048, H / 1360);
      const pw = 2048 * sc;
      const ph = 1360 * sc;
      const ox = (W - pw) / 2;
      const oy = (H - ph) / 2;

      // View & Sky sizing
      viewEl.style.width = `${W}px`;
      viewEl.style.height = `${H}px`;
      skyEl.style.left = `${ox}px`;
      skyEl.style.top = `${oy - 0.6 * ph}px`;
      skyEl.style.width = `${pw}px`;
      skyEl.style.height = `${1.6 * ph}px`;

      // Room sizing
      roomEl.style.width = `${pw}px`;
      roomEl.style.height = `${ph}px`;

      const g = {
        x: ox + 1025 * sc,
        y: oy + 561.5 * sc,
        w: 1004 * sc,
        h: 773 * sc,
      };
      const sEnd = phone ? Math.min(1, (0.92 * W) / g.w) : 1;

      // 1. Navigation layout
      navEl.classList.toggle('portrait', phone);
      navEl.classList.remove('compact-pill');

      let navBottom = 0;
      if (phone) {
        const topY = 18 * s;
        signupEl.style.left = '';
        signupEl.style.right = `${20 * s}px`;
        signupEl.style.top = `${topY}px`;
        const signRect = signupEl.getBoundingClientRect();

        const brandH = brandEl.getBoundingClientRect().height || 18;
        brandEl.style.right = '';
        brandEl.style.left = `${20 * s}px`;
        brandEl.style.top = `${topY + (signRect.height - brandH) / 2}px`;

        const langH = langEl.getBoundingClientRect().height || 20;
        langEl.style.left = '';
        langEl.style.right = `${20 * s + signRect.width + 14 * s}px`;
        langEl.style.top = `${topY + (signRect.height - langH) / 2}px`;

        const pillTop = topY + signRect.height + 12 * s;
        pillEl.style.top = `${pillTop}px`;
        pillEl.style.right = '';
        const pillRect = pillEl.getBoundingClientRect();
        pillEl.style.left = `${Math.max(8, (W - pillRect.width) / 2)}px`;

        navBottom = pillTop + pillRect.height;
      } else {
        const signRight = (W * 92) / 1418;
        signupEl.style.left = '';
        signupEl.style.right = `${signRight}px`;

        const brandLeft = (W * 93) / 1418;
        brandEl.style.right = '';
        brandEl.style.left = `${brandLeft}px`;

        const signRect = signupEl.getBoundingClientRect();
        const langRight = Math.max((W * 216) / 1418, signRight + signRect.width + 16 * s);
        langEl.style.left = '';
        langEl.style.right = `${langRight}px`;

        const brandRect = brandEl.getBoundingClientRect();
        const langRect = langEl.getBoundingClientRect();
        let pillRect = pillEl.getBoundingClientRect();

        const leftBound = brandLeft + brandRect.width + 12 * s;
        const rightBound = W - langRight - langRect.width - 12 * s;
        let pillLeft = (W - pillRect.width) / 2;

        if (pillLeft < leftBound || pillLeft + pillRect.width > rightBound) {
          navEl.classList.add('compact-pill');
          pillRect = pillEl.getBoundingClientRect();
          pillLeft = clamp((W - pillRect.width) / 2, leftBound, Math.max(leftBound, rightBound - pillRect.width));
        }
        pillEl.style.right = '';
        pillEl.style.left = `${pillLeft}px`;

        const maxH = Math.max(brandRect.height, pillRect.height, langRect.height, signRect.height);
        const yCenter = Math.max((H * 67) / 1012, maxH / 2 + 10);

        brandEl.style.top = `${yCenter - brandRect.height / 2}px`;
        pillEl.style.top = `${yCenter - pillRect.height / 2}px`;
        langEl.style.top = `${yCenter - langRect.height / 2}px`;
        signupEl.style.top = `${yCenter - signRect.height / 2}px`;

        navBottom = yCenter + maxH / 2;
      }

      // 2. Build block & Paragraph
      buildEl.classList.toggle('portrait', phone);
      paraEl.classList.toggle('portrait', phone);

      let buildBottom = 0;
      if (phone) {
        const bx = 20 * s;
        const by = navBottom + 20 * s;
        buildEl.style.left = `${bx}px`;
        buildEl.style.top = `${by}px`;
        buildBottom = by + buildEl.getBoundingClientRect().height;

        paraEl.classList.add('wrap');
        paraEl.style.width = '';
        paraEl.style.top = '';
        paraEl.style.left = `${20 * s}px`;
        paraEl.style.right = `${20 * s}px`;
        paraEl.style.bottom = `${0.045 * H}px`;
      } else {
        const bx = (W * 93) / 1418;
        const by = Math.max((H * 169) / 1012, navBottom + 14 * s);
        buildEl.style.left = `${bx}px`;
        buildEl.style.top = `${by}px`;
        buildBottom = by + buildEl.getBoundingClientRect().height;

        const shortLandscape = H < 620;
        paraEl.classList.toggle('wrap', shortLandscape);
        paraEl.style.bottom = '';
        paraEl.style.left = '';
        paraEl.style.right = `${(W * 68) / 1418}px`;
        paraEl.style.top = `${Math.max((H * 182) / 1012, navBottom + 14 * s)}px`;
        paraEl.style.width = shortLandscape ? `${0.4 * W}px` : '';
      }

      // 3. Headline "SKYLINE" & Script "Invest in"
      const skyM = measureTypography('330 100px "Outfit", system-ui, sans-serif', 'SKYLINE');
      const scrM = measureTypography('400 100px "Pinyon Script", cursive', 'Invest in');

      if (phone) {
        const scrInkW = Math.min(W * 0.5, 260 * s);
        const scrFontSize = (100 * scrInkW) / Math.max(1, scrM.inkWidth);
        const scrInkH = scrM.inkHeight * (scrFontSize / 100);
        const scrInkTop = buildBottom + 20 * s;
        const scrLeft = 20 * s + scrM.leftBearing * (scrFontSize / 100);
        const scrHalfLeading = (scrFontSize - (scrM.fontAscent + scrM.fontDescent) * (scrFontSize / 100)) / 2;
        const scrFontTop = scrInkTop - (scrHalfLeading + (scrM.fontAscent - scrM.capAscent) * (scrFontSize / 100));

        scriptEl.style.fontSize = `${scrFontSize}px`;
        scriptEl.style.left = `${scrLeft}px`;
        scriptEl.style.top = `${scrFontTop}px`;

        const wordW = W - 40 * s;
        const cap = (wordW * 150) / 1303;
        const wordFontSize = (100 * cap) / Math.max(1, skyM.capAscent);
        const wordInkW = skyM.inkWidth * (wordFontSize / 100);
        const scaleX = wordW / Math.max(1, wordInkW);
        const capTop = scrInkTop + scrInkH * 1.04;
        const halfLeading = (wordFontSize - (skyM.fontAscent + skyM.fontDescent) * (wordFontSize / 100)) / 2;
        const wordTop = capTop - (halfLeading + (skyM.fontAscent - skyM.capAscent) * (wordFontSize / 100));
        const wordLeft = 20 * s + skyM.leftBearing * (wordFontSize / 100) * scaleX;

        wordEl.style.fontSize = `${wordFontSize}px`;
        wordEl.style.left = `${wordLeft}px`;
        wordEl.style.top = `${wordTop}px`;
        wordEl.style.transform = Math.abs(scaleX - 1) < 0.005 ? 'none' : `scaleX(${scaleX.toFixed(5)})`;
      } else {
        let wordW = (W * 1303) / 1440;
        const cap = Math.min(((150 * H) / 900) * 1.22, (wordW * 150) / 1303);
        wordW = Math.min(wordW, ((cap * 1303) / 150) * 1.25);

        const scrInkW = Math.min((W * 406) / 1440, (wordW * 406) / 1303);
        const scrFontSize = (100 * scrInkW) / Math.max(1, scrM.inkWidth);
        const scrInkH = scrM.inkHeight * (scrFontSize / 100);

        const capTop = Math.max((H * 446) / 900, buildBottom + scrInkH * 0.85 + 8);
        const inkLeft = (W * 70) / 1440;

        const wordFontSize = (100 * cap) / Math.max(1, skyM.capAscent);
        const wordInkW = skyM.inkWidth * (wordFontSize / 100);
        const scaleX = wordW / Math.max(1, wordInkW);
        const halfLeading = (wordFontSize - (skyM.fontAscent + skyM.fontDescent) * (wordFontSize / 100)) / 2;
        const wordTop = capTop - (halfLeading + (skyM.fontAscent - skyM.capAscent) * (wordFontSize / 100));
        const wordLeft = inkLeft + skyM.leftBearing * (wordFontSize / 100) * scaleX;

        wordEl.style.fontSize = `${wordFontSize}px`;
        wordEl.style.left = `${wordLeft}px`;
        wordEl.style.top = `${wordTop}px`;
        wordEl.style.transform = Math.abs(scaleX - 1) < 0.005 ? 'none' : `scaleX(${scaleX.toFixed(5)})`;

        const scrInkTop = capTop - scrInkH * 0.836;
        const scrLeft = (W * 73) / 1440 + scrM.leftBearing * (scrFontSize / 100);
        const scrHalfLeading = (scrFontSize - (scrM.fontAscent + scrM.fontDescent) * (scrFontSize / 100)) / 2;
        const scrFontTop = scrInkTop - (scrHalfLeading + (scrM.fontAscent - scrM.capAscent) * (scrFontSize / 100));

        scriptEl.style.fontSize = `${scrFontSize}px`;
        scriptEl.style.left = `${scrLeft}px`;
        scriptEl.style.top = `${scrFontTop}px`;
      }

      // 4. Property Cards layout
      const cards: CardTarget[] = [];
      let gyEnd = g.y;

      const applyCardVars = (cs: number, phRatio: number) => {
        const isCompact = cs < 0.8;
        cardRefs.current.forEach((el) => {
          if (!el) return;
          el.style.setProperty('--cs', String(cs));
          el.style.setProperty('--ph', String(phRatio));
          el.classList.toggle('compact', isCompact);
        });
      };

      const measureCards = () =>
        cardRefs.current.map((el) => {
          if (!el) return { w: 266 * s, h: 240 * s };
          const r = el.getBoundingClientRect();
          return { w: r.width, h: r.height };
        });

      if (phone) {
        const gap = 10 * s;
        const cw = Math.min(266 * s * 0.9, (W - 32 * s - gap) / 2);
        const cs = cw / 266;
        let phRatio = 1;
        applyCardVars(cs, phRatio);
        let dims = measureCards();
        let row1H = Math.max(dims[0].h, dims[1].h);
        let row2H = Math.max(dims[2].h, dims[3].h);

        const maxGridBudget = H - navBottom - 16 * s - (860 - 175) * sc * sEnd - 18 * s;
        while (row1H + gap + row2H > maxGridBudget && phRatio > 0.5) {
          phRatio = Math.max(0.5, phRatio - 0.1);
          applyCardVars(cs, phRatio);
          dims = measureCards();
          row1H = Math.max(dims[0].h, dims[1].h);
          row2H = Math.max(dims[2].h, dims[3].h);
        }

        const totalH = row1H + gap + row2H;
        const gridTop = H - 16 * s - totalH;
        const startX = (W - (2 * cw + gap)) / 2;

        cards[0] = { x: startX, y: gridTop, w: cw, h: row1H, fromLeft: true, delayGroup: 0 };
        cards[1] = { x: startX + cw + gap, y: gridTop, w: cw, h: row1H, fromLeft: false, delayGroup: 0 };
        cards[2] = { x: startX, y: gridTop + row1H + gap, w: cw, h: row2H, fromLeft: true, delayGroup: 1 };
        cards[3] = { x: startX + cw + gap, y: gridTop + row1H + gap, w: cw, h: row2H, fromLeft: false, delayGroup: 1 };

        const desiredGy = Math.min(g.y, gridTop - 6 * s - (860 - 561.5) * sc * sEnd);
        const minGy = navBottom + 10 * s + (g.h * sEnd) / 2;
        gyEnd = Math.max(minGy, desiredGy);
      } else {
        const topBound = navBottom + 14 * s;
        const bottomBound = H - 12 * s;
        const gap = 12 * s;

        let cs = s;
        let phRatio = 1;
        applyCardVars(cs, phRatio);
        let dims = measureCards();
        let cardH = Math.max(...dims.map((d) => d.h));

        while (2 * cardH + gap > bottomBound - topBound && cs > 0.5) {
          cs = Math.max(0.5, cs - 0.05);
          applyCardVars(cs, phRatio);
          dims = measureCards();
          cardH = Math.max(...dims.map((d) => d.h));
        }

        while (2 * cardH + gap > bottomBound - topBound && phRatio > 0.45) {
          phRatio = Math.max(0.45, phRatio - 0.05);
          applyCardVars(cs, phRatio);
          dims = measureCards();
          cardH = Math.max(...dims.map((d) => d.h));
        }

        // Also ensure horizontal clearance between cards on narrower landscape screens
        let cardW = dims[0].w;
        const x1Base = (W * 79) / 1418;
        const x2RightBase = (W * (1351 - 12)) / 1418;
        const x3Base = (W * 212) / 1418;
        const x4RightBase = (W * (1221 - 12)) / 1418;

        if (2 * cardH + gap <= bottomBound - topBound && x3Base + cardW + 20 * s <= x4RightBase - cardW) {
          const topY = Math.min(
            Math.max(topBound, (H * 195) / 998),
            bottomBound - 2 * cardH - gap
          );
          const botY = Math.max(
            Math.min(bottomBound - cardH, (H * 581) / 998),
            topBound + cardH + gap
          );

          const x1 = Math.max(12 * s, x1Base);
          const x2 = Math.min(W - cardW - 12 * s, x2RightBase - cardW);
          const x3 = Math.max(12 * s, x3Base);
          const x4 = Math.min(W - cardW - 12 * s, x4RightBase - cardW);

          cards[0] = { x: x1, y: topY, w: cardW, h: cardH, fromLeft: true, delayGroup: 0 };
          cards[1] = { x: x2, y: topY, w: cardW, h: cardH, fromLeft: false, delayGroup: 0 };
          cards[2] = { x: x3, y: botY, w: cardW, h: cardH, fromLeft: true, delayGroup: 1 };
          cards[3] = { x: x4, y: botY, w: cardW, h: cardH, fromLeft: false, delayGroup: 1 };
        } else {
          // Single-row bottom strip for very short landscape phones (e.g. 667x375, 740x360)
          const rowGap = 8 * s;
          const cw = Math.min(266 * s, (W - 24 * s - 3 * rowGap) / 4);
          cs = cw / 266;
          applyCardVars(cs, 0.5);
          dims = measureCards();
          const rowH = Math.max(...dims.map((d) => d.h));
          const rowY = bottomBound - rowH;
          const totalRowW = 4 * cw + 3 * rowGap;
          const startX = (W - totalRowW) / 2;

          // Order: Lumen (0), Cedar (2), Maple (1), Rosewood (3)
          cards[0] = { x: startX, y: rowY, w: cw, h: rowH, fromLeft: true, delayGroup: 0 };
          cards[2] = { x: startX + cw + rowGap, y: rowY, w: cw, h: rowH, fromLeft: true, delayGroup: 1 };
          cards[1] = { x: startX + 2 * (cw + rowGap), y: rowY, w: cw, h: rowH, fromLeft: false, delayGroup: 1 };
          cards[3] = { x: startX + 3 * (cw + rowGap), y: rowY, w: cw, h: rowH, fromLeft: false, delayGroup: 0 };
        }
      }

      layoutRef.current = {
        W,
        H,
        phone,
        s,
        sc,
        pw,
        ph,
        ox,
        oy,
        g,
        sEnd,
        gyEnd,
        navBottom,
        cards,
      };
    };

    relayoutFnRef.current = layout;
    layout();

    window.addEventListener('resize', layout);
    document.fonts.ready.then(() => {
      fontsReady = true;
      layout();
      tryStartIntro();
    });
    const onFontsDone = () => layout();
    document.fonts.addEventListener('loadingdone', onFontsDone);

    // Render loop state
    let pCur = 0;
    let lastTime = performance.now();
    let rafId = 0;
    let lastActiveSection: 'home' | 'list' = 'home';

    const render = (now: number) => {
      const dt = Math.min(0.1, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;

      const L = layoutRef.current;
      if (!L) {
        rafId = requestAnimationFrame(render);
        return;
      }

      const { W, H, phone, s, ox, oy, g, sEnd, gyEnd, cards } = L;
      const storyRect = storyEl.getBoundingClientRect();
      const maxScroll = Math.max(1, storyEl.offsetHeight - H);
      const pT = clamp(-storyRect.top / maxScroll, 0, 1);

      if (reducedMotion) {
        pCur = pT < 0.5 ? 0 : 1;
      } else {
        const alpha = 1 - Math.exp(-dt / 0.187);
        pCur += (pT - pCur) * alpha;
        if (Math.abs(pT - pCur) < 1e-4) pCur = pT;
      }

      const activeSectionNow: 'home' | 'list' = pCur >= 0.72 ? 'list' : 'home';
      if (activeSectionNow !== lastActiveSection) {
        lastActiveSection = activeSectionNow;
        setActiveNav(activeSectionNow);
      }

      // Intro clock I (seconds since ready)
      const I = reducedMotion
        ? 10
        : introStartRef.current === null
          ? 0
          : (now - introStartRef.current) / 1000;

      // Scroll reel clock T (6.8 -> 13.4)
      const T = 6.8 + pCur * 6.6;

      // Timeline 1: Intro
      const camU = clamp(I / 1.5, 0, 1);
      const camEase = EASE_CAM(camU);
      const vidIntroScale = lerp(1.09, 1.0, camEase);

      const navAlpha = reducedMotion ? 1 : EASE_NAV(clamp((I - 0.35) / 0.65, 0, 1));
      navEl.style.opacity = String(navAlpha);

      const headIntroU = clamp((I - 0.25) / 1.25, 0, 1);
      const headIntroY = (1 - EASE_HEAD(headIntroU)) * 0.62 * H;
      const headIntroAlpha = reducedMotion ? 1 : clamp((I - 0.25) / 0.35, 0, 1);

      const scrIntroU = clamp((I - 0.4) / 1.25, 0, 1);
      const scrIntroY = (1 - EASE_HEAD(scrIntroU)) * 0.62 * H;
      const scrIntroAlpha = reducedMotion ? 1 : clamp((I - 0.4) / 0.35, 0, 1);

      const copyIntroU = clamp((I - 1.05) / 0.75, 0, 1);
      const copyIntroEase = EASE_COPY(copyIntroU);
      const copyIntroAlpha = reducedMotion ? 1 : copyIntroEase;
      const copyIntroY = (1 - copyIntroEase) * 18 * s;

      // Timeline 2: Scroll exits
      const scrExitU = clamp((T - 6.82) / (7.25 - 6.82), 0, 1);
      const scrExitEase = EASE_EXIT(scrExitU);
      const scrExitAlpha = 1 - scrExitEase;
      const scrExitY = scrExitEase * 25 * s;

      const headExitU = clamp((T - 7.0) / (7.42 - 7.0), 0, 1);
      const headExitEase = EASE_EXIT(headExitU);
      const headExitAlpha = 1 - headExitEase;
      const headExitY = headExitEase * 25 * s;

      const copyExitU = clamp((T - 6.85) / (7.35 - 6.85), 0, 1);
      const copyExitEase = EASE_EXIT(copyExitU);
      const copyExitAlpha = 1 - copyExitEase;
      const copyExitY = copyExitEase * 25 * s;

      // Apply Headline, Script, Build, Para, Shade
      const headFinalAlpha = headIntroAlpha * headExitAlpha;
      const headFinalY = headIntroY + headExitY;
      headEl.style.opacity = String(headFinalAlpha);
      headEl.style.transform = `translate3d(0, ${Math.round(headFinalY * 100) / 100}px, 0)`;

      const scrFinalAlpha = scrIntroAlpha * scrExitAlpha;
      const scrFinalY = scrIntroY + scrExitY;
      scriptEl.style.opacity = String(scrFinalAlpha);
      scriptEl.style.transform = `translate3d(0, ${Math.round(scrFinalY * 100) / 100}px, 0)`;

      const copyFinalAlpha = copyIntroAlpha * copyExitAlpha;
      const copyFinalY = copyIntroY + copyExitY;
      buildEl.style.opacity = String(copyFinalAlpha);
      buildEl.style.transform = `translate3d(0, ${Math.round(copyFinalY * 100) / 100}px, 0)`;
      buildEl.style.pointerEvents = copyFinalAlpha > 0.2 ? 'auto' : 'none';

      paraEl.style.opacity = String(copyFinalAlpha);
      paraEl.style.transform = `translate3d(0, ${Math.round(copyFinalY * 100) / 100}px, 0)`;

      shadeEl.style.opacity = phone ? String(copyFinalAlpha) : '0';

      // Timeline 2: Pull-back & View framing
      const lnS = T >= 9.0 ? PULLBACK_SPLINE(T) : 1.93;
      const q = clamp(1 - lnS / 1.93, 0, 1);
      const S = Math.exp(lnS) * Math.pow(sEnd, q);
      const gy = lerp(g.y, gyEnd, q);

      const pushU = clamp((T - 7.5) / (8.35 - 7.5), 0, 1);
      const pushEase = EASE_PUSH(pushU);
      const push = 1 + 0.3 * pushEase * (1 - q);

      const showRoom = T >= 8.98 && roomKeyedRef.current;
      let R = { left: 0, top: 0, right: W, bottom: H, w: W, h: H };

      if (showRoom) {
        roomEl.style.display = 'block';
        roomEl.style.transform = `translate3d(${g.x}px, ${gy}px, 0) scale(${S}) translate3d(${-g.x + ox}px, ${-g.y + oy}px, 0)`;

        const gx0 = clamp(g.x - (g.w * S) / 2, 0, W);
        const gx1 = clamp(g.x + (g.w * S) / 2, 0, W);
        const gy0 = clamp(gy - (g.h * S) / 2, 0, H);
        const gy1 = clamp(gy + (g.h * S) / 2, 0, H);
        R = {
          left: gx0,
          top: gy0,
          right: gx1,
          bottom: gy1,
          w: Math.max(1, gx1 - gx0),
          h: Math.max(1, gy1 - gy0),
        };
      } else {
        roomEl.style.display = 'none';
      }

      const kc = Math.max(R.w / W, R.h / H);
      const rcx = (R.left + R.right) / 2;
      const rcy = (R.top + R.bottom) / 2;

      viewEl.style.transform = `translate3d(${rcx}px, ${R.bottom}px, 0) scale(${push}) translate3d(${-rcx}px, ${-R.bottom}px, 0) translate3d(${rcx}px, ${rcy}px, 0) scale(${kc}) translate3d(${-W / 2}px, ${-H / 2}px, 0)`;

      heroVidEl.style.transform = Math.abs(vidIntroScale - 1) < 0.0005 ? 'none' : `scale(${vidIntroScale})`;

      // Cards slide in
      cards.forEach((c, idx) => {
        const el = cardRefs.current[idx];
        if (!el || !c) return;

        const t0 = c.delayGroup === 0 ? 11.25 : 11.55;
        const t1 = c.delayGroup === 0 ? 13.1 : 13.3;
        const u = reducedMotion ? (pCur >= 0.5 ? 1 : 0) : clamp((T - t0) / (t1 - t0), 0, 1);
        const ease = EASE_CARD(u);

        const offX = c.fromLeft ? -(c.x + c.w + 40) : W - c.x + 40;
        const curX = lerp(c.x + offX, c.x, ease);
        const opacity = u > 0 ? clamp(u * 4, 0, 1) : 0;

        el.style.opacity = String(opacity);
        el.style.pointerEvents = opacity > 0.5 ? 'auto' : 'none';
        el.style.transform = `translate3d(${Math.round(curX * 100) / 100}px, ${Math.round(c.y * 100) / 100}px, 0)`;
      });

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(failsafeTimer);
      window.removeEventListener('resize', layout);
      document.fonts.removeEventListener('loadingdone', onFontsDone);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  const scrollToProgress = (targetProgress: number) => {
    const storyEl = storyRef.current;
    const stageEl = stageRef.current;
    if (!storyEl || !stageEl) return;
    const H = stageEl.clientHeight || window.innerHeight;
    const maxScroll = Math.max(0, storyEl.offsetHeight - H);
    window.scrollTo({
      top: maxScroll * targetProgress,
      behavior: 'smooth',
    });
  };

  const cycleLanguage = () => {
    setLang((prev) => (prev === 'Eng' ? 'Esp' : prev === 'Esp' ? 'Fra' : 'Eng'));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState.email.trim())) {
      setFormError('Please enter your name and a valid email address.');
      return;
    }
    setFormError('');
    setFormSubmitted(true);
  };

  const openContactModal = (mode: 'signup' | 'contact', propertyTitle?: string) => {
    setFormSubmitted(false);
    setFormError('');
    if (propertyTitle) {
      setFormState((prev) => ({ ...prev, interest: propertyTitle }));
    }
    setModalMode(mode);
  };

  const t = COPY[lang];

  return (
    <>
      <header ref={navRef} className="nav">
        <a
          ref={brandRef}
          href="#top"
          className="brand"
          onClick={(e) => {
            e.preventDefault();
            setActiveNav('home');
            scrollToProgress(0);
          }}
        >
          LUMINA
        </a>

        <nav ref={pillRef} className="pill" aria-label="Primary">
          <a
            href="#home"
            className={activeNav === 'home' ? 'active' : ''}
            onClick={(e) => {
              e.preventDefault();
              setActiveNav('home');
              scrollToProgress(0);
            }}
          >
            {t.nav.home}
          </a>
          <button
            type="button"
            className={activeNav === 'about' ? 'active' : ''}
            onClick={() => {
              setActiveNav('about');
              setModalMode('about');
            }}
          >
            {t.nav.about}
          </button>
          <a
            href="#properties"
            className={activeNav === 'list' ? 'active' : ''}
            onClick={(e) => {
              e.preventDefault();
              setActiveNav('list');
              scrollToProgress(1);
            }}
          >
            {t.nav.list}
          </a>
          <button
            type="button"
            className={activeNav === 'contact' ? 'active' : ''}
            onClick={() => {
              setActiveNav('contact');
              openContactModal('contact');
            }}
          >
            {t.nav.contact}
          </button>
        </nav>

        <button
          ref={langRef}
          type="button"
          className="lang"
          aria-label={`Language: ${lang}. Click to switch.`}
          onClick={cycleLanguage}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.3" aria-hidden="true">
            <circle cx="12" cy="12" r="9.5" />
            <ellipse cx="12" cy="12" rx="4.2" ry="9.5" />
            <line x1="2.8" y1="9" x2="21.2" y2="9" />
            <line x1="2.5" y1="12" x2="21.5" y2="12" />
            <line x1="2.8" y1="15" x2="21.2" y2="15" />
          </svg>
          <span>{lang}</span>
        </button>

        <button
          ref={signupRef}
          type="button"
          className="signup"
          onClick={() => openContactModal('signup')}
        >
          {t.nav.signup}
        </button>
      </header>

      <main id="story" ref={storyRef}>
        <div ref={stageRef} className="stage">
          {/* Layer 1: Hero View */}
          <div id="view" ref={viewRef} className="layer">
            <div ref={skyRef} className="sky" aria-hidden="true" />
            <video
              id="heroVid"
              ref={heroVidRef}
              src={HERO_VIDEO_URL}
              muted
              loop
              playsInline
              autoPlay
              preload="auto"
              aria-hidden="true"
            />
            <div className="view-scrim" aria-hidden="true" />
          </div>

          {/* Layer 2: Headline "SKYLINE" */}
          <div id="head" ref={headRef} className="layer">
            <span id="word" ref={wordRef}>
              SKYLINE
            </span>
          </div>

          {/* Layer 4: Script "Invest in" */}
          <span id="script" ref={scriptRef} className="layer">
            Invest in
          </span>

          {/* Layer 5: Portrait bottom scrim */}
          <div ref={shadeRef} className="shade" aria-hidden="true" />

          {/* Layer 6: Room pull-back */}
          <div id="room" ref={roomRef} className="layer" aria-hidden="true">
            <span className="room-ext room-ext-l" />
            <span className="room-ext room-ext-r" />
            <canvas id="roomCv" ref={roomCvRef} />
          </div>

          {/* Layer 7: "Shape Your Future." block */}
          <button
            id="build"
            ref={buildRef}
            type="button"
            className="layer"
            aria-label="Play Lumina architectural showcase film"
            onClick={() => setModalMode('film')}
          >
            <span
              className="thumb"
              style={{ backgroundImage: `url("${HOUSE_SHEET_URL}")` }}
            >
              <svg viewBox="0 0 34 38" fill="none" aria-hidden="true">
                <path
                  d="M6.5 4.2C6.5 2.5 8.4 1.5 9.8 2.4L30.2 16.2C31.5 17.1 31.5 19.0 30.2 19.9L9.8 33.7C8.4 34.6 6.5 33.6 6.5 31.9V4.2Z"
                  fill="white"
                />
              </svg>
            </span>
            <span className="build-title">
              {t.buildLine1}
              <br />
              {t.buildLine2}
            </span>
          </button>

          {/* Layer 8: Editorial Paragraph */}
          <div id="para" ref={paraRef} className="layer">
            <span>{t.para[0]} </span>
            <span>{t.para[1]} </span>
            <span>{t.para[2]} </span>
            <span>{t.para[3]}</span>
          </div>

          {/* Layer 9: Four Property Cards */}
          {PROPERTIES.map((prop, idx) => (
            <article
              key={prop.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              className="card layer"
              tabIndex={0}
              role="button"
              aria-label={`${prop.title}, ${prop.subtitle}, ${prop.price}`}
              onClick={() => setSelectedProperty(prop)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedProperty(prop);
                }
              }}
            >
              <div
                className="card-photo"
                style={{
                  backgroundImage: `url("${HOUSE_SHEET_URL}")`,
                  backgroundPosition: prop.bgPos,
                }}
              />
              <div className="card-row">
                <div className="card-meta">
                  <div className="card-title">{prop.title}</div>
                  <div className="card-sub">{prop.subtitle}</div>
                </div>
                <div className="card-price">{prop.price}</div>
              </div>
              <div className="card-specs">
                <span className="card-spec">
                  <svg viewBox="0 0 24 24" fill="none" stroke="#9c9bb0" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 7v11" />
                    <path d="M21 18v-5a2 2 0 0 0-2-2H3" />
                    <path d="M7 11V8a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v3" />
                    <path d="M3 16h18" />
                  </svg>
                  <span>{prop.beds}</span>
                </span>
                <span className="card-spec">
                  <svg viewBox="0 0 24 24" fill="none" stroke="#9c9bb0" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 12h16v3a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4v-3Z" />
                    <path d="M6 12V6a2 2 0 0 1 2-2h1a2 2 0 0 1 2 2" />
                    <path d="M7 19l-1 2" />
                    <path d="M17 19l1 2" />
                  </svg>
                  <span>{prop.baths}</span>
                </span>
                <span className="card-spec">
                  <svg viewBox="0 0 24 24" fill="none" stroke="#9c9bb0" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M3 10.5L12 3l9 7.5" />
                    <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
                    <path d="M10 21v-6h4v6" />
                  </svg>
                  <span>{prop.area}</span>
                </span>
              </div>
            </article>
          ))}
        </div>
      </main>

      {/* Property Detail Modal */}
      {selectedProperty && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d132b]/80 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="prop-modal-title"
          onClick={() => setSelectedProperty(null)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-3xl bg-white text-[#24233a] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="h-56 w-full bg-[#2c2d4a]"
              style={{
                backgroundImage: `url("${HOUSE_SHEET_URL}")`,
                backgroundSize: '205% 205%',
                backgroundPosition: selectedProperty.bgPos,
              }}
            />
            <div className="p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium tracking-wide text-[#8e8da0]">
                    {selectedProperty.location}
                  </p>
                  <h2 id="prop-modal-title" className="mt-1 text-2xl font-medium text-[#24233a]">
                    {selectedProperty.title}
                  </h2>
                  <p className="text-sm text-[#6b6a82]">{selectedProperty.subtitle}</p>
                </div>
                <span className="text-xl font-medium tabular-nums text-[#24233a]">
                  {selectedProperty.price}
                </span>
              </div>

              <div className="mt-4 flex items-center gap-6 border-y border-[#ecebf3] py-3 text-sm tabular-nums text-[#55546a]">
                <span>{selectedProperty.beds} Bedrooms</span>
                <span aria-hidden="true">·</span>
                <span>{selectedProperty.baths} Bathrooms</span>
                <span aria-hidden="true">·</span>
                <span>{selectedProperty.area}</span>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#55546a]">
                {selectedProperty.description}
              </p>

              <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#6b6a82]">
                {selectedProperty.highlights.map((h, i) => (
                  <span key={h}>
                    {i > 0 && <span className="mr-4 text-[#c2c1d1]">·</span>}
                    {h}
                  </span>
                ))}
              </div>

              <div className="mt-6 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedProperty(null)}
                  className="rounded-full px-5 py-2.5 text-sm font-medium text-[#55546a] hover:bg-[#f2f2f8]"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const title = selectedProperty.title;
                    setSelectedProperty(null);
                    openContactModal('contact', title);
                  }}
                  className="rounded-full bg-[#151f3f] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#232f5a]"
                >
                  Schedule Private Viewing
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Architectural Film Modal */}
      {modalMode === 'film' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#090e22]/90 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Lumina Architectural Showcase"
          onClick={() => setModalMode('none')}
        >
          <div
            className="w-full max-w-4xl overflow-hidden rounded-3xl border border-white/15 bg-[#151f3f] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4">
              <div>
                <p className="text-xs tracking-[0.14em] text-white/60">LUMINA COLLECTION</p>
                <h2 className="text-lg font-medium text-white">Architectural Horizons Film</h2>
              </div>
              <button
                type="button"
                onClick={() => setModalMode('none')}
                className="rounded-full bg-white/10 px-4 py-1.5 text-sm text-white hover:bg-white/20"
              >
                Close
              </button>
            </div>
            <video
              src={HERO_VIDEO_URL}
              controls
              autoPlay
              loop
              playsInline
              className="aspect-video w-full bg-black object-cover"
            />
          </div>
        </div>
      )}

      {/* About Lumina Modal */}
      {modalMode === 'about' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d132b]/80 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="about-modal-title"
          onClick={() => {
            setModalMode('none');
            setActiveNav('home');
          }}
        >
          <div
            className="w-full max-w-lg rounded-3xl border border-white/15 bg-[#151f3f] p-8 text-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-xs tracking-[0.14em] text-white/60">LUMINA PRIVATE ADVISORY</p>
            <h2 id="about-modal-title" className="mt-2 text-2xl font-light text-white">
              Architecture shaped by light, harbor air, and quiet permanence.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-white/80">
              Lumina curates low-density coastal residences, bespoke garden retreats, and panoramic
              skyline suites. Every acquisition is guided by a dedicated architectural advisor from
              private twilight viewing through closing.
            </p>
            <div className="mt-6 grid grid-cols-3 gap-4 border-y border-white/15 py-4 text-center tabular-nums">
              <div>
                <div className="text-lg font-medium text-white">48</div>
                <div className="text-xs text-white/60">Curated Estates</div>
              </div>
              <div>
                <div className="text-lg font-medium text-white">14</div>
                <div className="text-xs text-white/60">Harbor Frontages</div>
              </div>
              <div>
                <div className="text-lg font-medium text-white">1:1</div>
                <div className="text-xs text-white/60">Advisor Counsel</div>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setModalMode('none');
                  setActiveNav('list');
                  scrollToProgress(1);
                }}
                className="rounded-full border border-white/25 px-5 py-2 text-sm text-white hover:bg-white/10"
              >
                Explore Residences
              </button>
              <button
                type="button"
                onClick={() => {
                  setModalMode('none');
                  setActiveNav('home');
                }}
                className="rounded-full bg-white px-5 py-2 text-sm font-medium text-[#2b2a52] hover:bg-white/90"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sign Up / Contact Modal */}
      {(modalMode === 'signup' || modalMode === 'contact') && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d132b]/80 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="contact-modal-title"
          onClick={() => {
            setModalMode('none');
            setActiveNav('home');
          }}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white p-7 text-[#24233a] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium tracking-[0.12em] text-[#8e8da0]">LUMINA</p>
                <h2 id="contact-modal-title" className="mt-1 text-2xl font-medium text-[#24233a]">
                  {modalMode === 'signup' ? 'Private Client Access' : 'Schedule a Private Viewing'}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => {
                  setModalMode('none');
                  setActiveNav('home');
                }}
                className="rounded-full p-2 text-[#6b6a82] hover:bg-[#f2f2f8]"
              >
                ✕
              </button>
            </div>

            {formSubmitted ? (
              <div className="mt-6 space-y-4 rounded-2xl bg-[#f5f5fa] p-5">
                <p className="text-base font-medium text-[#24233a]">Request Received</p>
                <p className="text-sm text-[#55546a]">
                  Thank you, {formState.name}. Your Lumina advisor will reach out to{' '}
                  <span className="font-medium text-[#24233a]">{formState.email}</span> regarding{' '}
                  <span className="font-medium text-[#24233a]">{formState.interest}</span>.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setModalMode('none');
                    setActiveNav('home');
                  }}
                  className="w-full rounded-full bg-[#151f3f] py-2.5 text-sm font-medium text-white hover:bg-[#232f5a]"
                >
                  Return to Showcase
                </button>
              </div>
            ) : (
              <form onSubmit={handleFormSubmit} className="mt-5 space-y-4">
                <div>
                  <label htmlFor="lumina-name" className="block text-xs font-medium text-[#55546a]">
                    Full Name
                  </label>
                  <input
                    id="lumina-name"
                    type="text"
                    value={formState.name}
                    onChange={(e) => setFormState((p) => ({ ...p, name: e.target.value }))}
                    placeholder="Claire Laurent"
                    className="mt-1.5 w-full rounded-xl border border-[#dcdbe6] px-3.5 py-2.5 text-sm text-[#24233a]"
                  />
                </div>
                <div>
                  <label htmlFor="lumina-email" className="block text-xs font-medium text-[#55546a]">
                    Email Address
                  </label>
                  <input
                    id="lumina-email"
                    type="email"
                    value={formState.email}
                    onChange={(e) => setFormState((p) => ({ ...p, email: e.target.value }))}
                    placeholder="claire@example.com"
                    className="mt-1.5 w-full rounded-xl border border-[#dcdbe6] px-3.5 py-2.5 text-sm text-[#24233a]"
                  />
                </div>
                <div>
                  <label htmlFor="lumina-interest" className="block text-xs font-medium text-[#55546a]">
                    Preferred Residence
                  </label>
                  <select
                    id="lumina-interest"
                    value={formState.interest}
                    onChange={(e) => setFormState((p) => ({ ...p, interest: e.target.value }))}
                    className="mt-1.5 w-full rounded-xl border border-[#dcdbe6] bg-white px-3.5 py-2.5 text-sm text-[#24233a]"
                  >
                    {PROPERTIES.map((p) => (
                      <option key={p.id} value={p.title}>
                        {p.title} — {p.price}
                      </option>
                    ))}
                  </select>
                </div>
                {formError && <p className="text-xs text-red-600">{formError}</p>}
                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full rounded-full bg-[#151f3f] py-3 text-sm font-medium text-white hover:bg-[#232f5a]"
                  >
                    {modalMode === 'signup' ? 'Create Private Account' : 'Request Private Viewing'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
