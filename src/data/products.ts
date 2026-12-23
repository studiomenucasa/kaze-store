import type {
  CategoryFilter,
  GalleryRole,
  GalleryShot,
  LocalizedText,
  Product,
  VariantGallery,
} from '../types';

/** Builds one gallery picture. File names live in `public/products/`. */
function shot(file: string, role: GalleryRole, label?: LocalizedText): GalleryShot {
  return { src: `/products/${file}.webp`, role, label };
}

/** Single products: one picture per variant. */
function solo(file: string): VariantGallery {
  return [shot(file, 'product')];
}

/**
 * Bundles: slot 1 is the combined picture (also the card image), then one
 * close-up per piece. All three belong to this variant and to no other.
 */
function combo(file: string, primary: GalleryShot, secondary: GalleryShot): VariantGallery {
  return [shot(file, 'combo'), primary, secondary];
}

const MOBILE_PACK_GALLERY = combo(
  'bundle-all-in-one-mobile',
  shot('cooler-dy68-compact', 'cooler', { en: 'DY68 Cooler', fr: 'Refroidisseur DY68', ar: 'مبرد DY68' }),
  shot('pack-finger-sleeves', 'sleeves', { en: 'Finger Sleeves', fr: 'Doigtiers', ar: 'أغطية الأصابع' })
);

export const CATEGORY_TILES: { id: CategoryFilter; image: string }[] = [
  { id: 'all', image: '/products/cooler-silver-black.webp' },
  { id: 'keyboards', image: '/products/k8-blueberry.webp' },
  { id: 'cooling', image: '/products/cooler-arctic-white.webp' },
  { id: 'audio', image: '/products/iem-kz-edx-gold-smoke.webp' },
  { id: 'mousepads', image: '/products/mousepad-topo-black.webp' },
  { id: 'bundles', image: '/products/bundle-k8-blueberry-topo-white.webp' },
];

export const PRODUCTS: Product[] = [
  {
    id: 'free-wolf-k8-keyboard',
    slug: 'free-wolf-k8-mechanical-keyboard',
    category: 'keyboards',
    name: {
      en: 'Free Wolf K8 Mechanical Keyboard',
      fr: 'Clavier Mécanique Free Wolf K8',
      ar: 'كيبورد ميكانيكي Free Wolf K8',
    },
    subtitle: {
      en: 'Compact 98-Key Wireless Tri-Mode · Blueberry & Matte Black',
      fr: 'Compact 98 Touches Tri-Mode · Blueberry & Noir Mat',
      ar: 'كيبورد لاسلكي مدمج 98 مفتاح · إصدار Blueberry وأسود مطفي',
    },
    description: {
      en: 'Compact gasket-mount mechanical gaming keyboard built for crisp responsiveness and clean desk aesthetics. Choose between Blueberry (Cream/Navy) or stealth Matte Black.',
      fr: 'Clavier mécanique compact conçu pour une frappe réactive et un bureau épuré. Disponible en Blueberry (Crème/Marine) ou Noir Mat.',
      ar: 'كيبورد ميكانيكي مدمج باستجابة سريعة وتصميم أنيق للمكتب. اختر بين إصدار Blueberry (كريمي/كحلي) أو الأسود المطفي.',
    },
    badge: {
      en: 'Popular',
      fr: 'Populaire',
      ar: 'الأكثر طلباً',
    },
    isNew: true,
    isHeroHighlight: true,
    featuredRank: 1,
    specPills: [
      { en: 'Tri-Mode Wireless', fr: 'Sans-Fil Tri-Mode', ar: 'لاسلكي ثلاثي الأوضاع' },
      { en: 'Mechanical', fr: 'Mécanique', ar: 'ميكانيكي' },
      { en: 'Hot-Swap', fr: 'Hot-Swap', ar: 'قابل للتبديل' },
      { en: 'USB-C', fr: 'USB-C', ar: 'USB-C' },
    ],
    specs: [
      {
        key: 'layout',
        label: { en: 'Layout', fr: 'Format', ar: 'التصميم' },
        value: { en: 'Compact 98-Key + Numpad', fr: 'Compact 98 touches + Pavé num.', ar: 'مدمج 98 مفتاح مع أرقام جانبية' },
      },
      {
        key: 'keycaps',
        label: { en: 'Keycaps', fr: 'Touches', ar: 'الأزرار' },
        value: { en: 'Double-Shot Matte PBT Feel', fr: 'Double-Shot Mat', ar: 'أزرار مطفية مزدوجة الحقن' },
      },
      {
        key: 'connect',
        label: { en: 'Connectivity', fr: 'Connexion', ar: 'التوصيل' },
        value: { en: '2.4GHz / Bluetooth / USB-C', fr: '2.4GHz / Bluetooth / USB-C', ar: '2.4GHz / بلوتوث / USB-C' },
      },
    ],
    variants: [
      {
        id: 'k8-blueberry',
        label: {
          en: 'Blueberry (Cream/Navy)',
          fr: 'Blueberry (Crème/Marine)',
          ar: 'بلوبيري (كريمي/كحلي)',
        },
        shortTag: 'Blueberry',
        swatchColors: ['#E7E3D8', '#1E3A5F'],
        priceMad: 490,
        compareAtMad: 560,
        gallery: solo('k8-blueberry'),
        inStock: true,
      },
      {
        id: 'k8-matte-black',
        label: {
          en: 'Matte Black',
          fr: 'Noir Mat',
          ar: 'أسود مطفي',
        },
        shortTag: 'Matte Black',
        swatchColors: ['#222731', '#090B0F'],
        priceMad: 490,
        compareAtMad: 560,
        gallery: solo('k8-matte-black'),
        inStock: true,
      },
    ],
    relatedIds: ['xxl-gaming-mousepad', 'desk-setup-bundle', 'pro-gaming-earphones-iems'],
  },
  {
    id: 'magnetic-phone-cooler-pro',
    slug: 'magnetic-phone-cooler-pro',
    category: 'cooling',
    name: {
      en: 'Magnetic Phone Cooler Pro',
      fr: 'Refroidisseur Magnétique Pro',
      ar: 'مبرد الهاتف المغناطيسي برو',
    },
    subtitle: {
      en: 'LED Temp Display · 3 Cooling Editions',
      fr: 'Affichage Temp LED · 3 Éditions',
      ar: 'شاشة حرارة LED · 3 إصدارات تبريد',
    },
    description: {
      en: 'Rapid semiconductor Peltier cooler with strong MagSafe grip and real-time LED temperature readout. Pick Silver/Black (-12°C LED), Arctic White/Blue (-15°C LED), or the DY68 Compact.',
      fr: 'Refroidisseur Peltier magnétique avec affichage LED de la température en temps réel. Choisissez Argent/Noir (-12°C), Blanc Arctique (-15°C) ou DY68 Compact.',
      ar: 'مبرد مغناطيسي بتقنية Peltier مع شاشة LED لقراءة الحرارة فوراً. اختر بين فضي/أسود (\u2066-12°C\u2069)، أبيض ثلجي/أزرق (\u2066-15°C\u2069)، أو DY68 المدمج.',
    },
    badge: {
      en: '3 Colors',
      fr: '3 Couleurs',
      ar: '3 ألوان',
    },
    featuredRank: 2,
    specPills: [
      { en: 'Magnetic', fr: 'Magnétique', ar: 'مغناطيسي' },
      { en: 'LED Readout', fr: 'Écran LED', ar: 'شاشة LED' },
      { en: 'Low Noise', fr: 'Silencieux', ar: 'صوت هادئ' },
      { en: 'USB-C', fr: 'USB-C', ar: 'USB-C' },
    ],
    specs: [
      {
        key: 'tech',
        label: { en: 'Cooling Core', fr: 'Technologie', ar: 'نواة التبريد' },
        value: { en: 'TEC Peltier Semiconductor', fr: 'Semi-conducteur Peltier TEC', ar: 'أشباه الموصلات Peltier TEC' },
      },
      {
        key: 'mount',
        label: { en: 'Attachment', fr: 'Fixation', ar: 'التثبيت' },
        value: { en: 'MagSafe + Universal Ring Incl.', fr: 'MagSafe + Anneau universel incl.', ar: 'MagSafe + حلقة مغناطيسية مرفقة' },
      },
      {
        key: 'power',
        label: { en: 'Power', fr: 'Alimentation', ar: 'الطاقة' },
        value: { en: 'USB-C 5V / 2A–3A', fr: 'USB-C 5V / 2A–3A', ar: 'USB-C 5V / 2A–3A' },
      },
    ],
    variants: [
      {
        id: 'cooler-silver-black',
        label: {
          en: 'Silver/Black (-12°C LED)',
          fr: 'Argent/Noir (-12°C LED)',
          ar: 'فضي/أسود (\u2066-12°C LED\u2069)',
        },
        shortTag: 'Silver/Black',
        swatchColors: ['#94A3B8', '#11141A'],
        priceMad: 220,
        compareAtMad: 270,
        gallery: solo('cooler-silver-black'),
        inStock: true,
      },
      {
        id: 'cooler-arctic-white',
        label: {
          en: 'Arctic White/Blue (-15°C LED)',
          fr: 'Blanc Arctique/Bleu (-15°C LED)',
          ar: 'أبيض ثلجي/أزرق (\u2066-15°C LED\u2069)',
        },
        shortTag: 'Arctic White',
        swatchColors: ['#F1F5F9', '#2563EB'],
        priceMad: 240,
        compareAtMad: 290,
        gallery: solo('cooler-arctic-white'),
        inStock: true,
      },
      {
        id: 'cooler-dy68-compact',
        label: {
          en: 'DY68 Compact',
          fr: 'DY68 Compact',
          ar: 'DY68 مدمج',
        },
        shortTag: 'DY68',
        swatchColors: ['#272B35', '#0EA5E9'],
        priceMad: 199,
        compareAtMad: 240,
        gallery: solo('cooler-dy68-compact'),
        inStock: true,
      },
    ],
    relatedIds: ['all-in-one-mobile-gaming-pack', 'pro-gaming-earphones-iems', 'free-wolf-k8-keyboard'],
  },
  {
    id: 'pro-gaming-earphones-iems',
    slug: 'pro-gaming-earphones-iems',
    category: 'audio',
    name: {
      en: 'Pro Gaming Earphones (IEMs)',
      fr: 'Écouteurs Gaming Pro (IEM)',
      ar: 'سماعات ألعاب احترافية (IEM)',
    },
    subtitle: {
      en: '0ms Wired Audio · KZ EDX Pro & Starlight',
      fr: 'Audio Filaire 0ms · KZ EDX Pro & Starlight',
      ar: 'صوت سلكي 0ms · إصدار KZ EDX Pro و Starlight',
    },
    description: {
      en: 'Zero-latency wired in-ear monitors tuned for crisp footsteps and directional clarity. Choose KZ EDX Pro (Gold/Smoke) or KZ Starlight Black with inline HD microphone.',
      fr: 'Moniteurs intra-auriculaires filaires zéro latence calibrés pour repérer chaque pas. Choisissez KZ EDX Pro (Or/Fumé) ou KZ Starlight Noir avec micro.',
      ar: 'سماعات سلكية احترافية بدون تأخير صوتي لتحديد الخطوات بدقة. متوفرة بإصدار KZ EDX Pro (ذهبي/مدخن) و KZ Starlight أسود مع مايك.',
    },
    featuredRank: 3,
    specPills: [
      { en: '0ms Wired', fr: 'Filaire 0ms', ar: 'سلكي 0ms' },
      { en: 'Detachable 2-Pin', fr: '2-Pin Détachable', ar: 'كابل قابل للفصل' },
      { en: '3.5mm L-Plug', fr: 'Jack 3.5mm en L', ar: 'منفذ 3.5mm' },
      { en: 'Noise Isolation', fr: 'Isolation Passive', ar: 'عزل ضوضاء' },
    ],
    specs: [
      {
        key: 'driver',
        label: { en: 'Driver', fr: 'Transducteur', ar: 'المحرك الصوتي' },
        value: { en: '10mm Dual-Magnetic Dynamic', fr: '10mm Dynamique Double-Aimant', ar: '10 مم مزدوج المغناطيس' },
      },
      {
        key: 'cable',
        label: { en: 'Cable', fr: 'Câble', ar: 'الكابل' },
        value: { en: '1.25m Braided 0.75mm 2-Pin', fr: 'Tressé 1.25m 2-Pin 0.75mm', ar: 'مضفر 1.25 متر قابل للفصل' },
      },
      {
        key: 'mic',
        label: { en: 'Microphone', fr: 'Microphone', ar: 'الميكروفون' },
        value: { en: 'Inline HD Mic on Starlight Ed.', fr: 'Micro HD sur édition Starlight', ar: 'مايك HD في إصدار Starlight' },
      },
    ],
    variants: [
      {
        id: 'kz-edx-gold-smoke',
        label: {
          en: 'KZ EDX Pro (Gold/Smoke)',
          fr: 'KZ EDX Pro (Or/Fumé)',
          ar: 'KZ EDX Pro (ذهبي/مدخن)',
        },
        shortTag: 'Gold/Smoke',
        swatchColors: ['#D4A84B', '#2B303A'],
        priceMad: 180,
        compareAtMad: 230,
        gallery: solo('iem-kz-edx-gold-smoke'),
        inStock: true,
      },
      {
        id: 'kz-starlight-black',
        label: {
          en: 'KZ Starlight Black (with Mic)',
          fr: 'KZ Starlight Noir (avec Micro)',
          ar: 'KZ Starlight أسود (مع مايك)',
        },
        shortTag: 'Starlight Mic',
        swatchColors: ['#111318', '#64748B'],
        priceMad: 210,
        compareAtMad: 260,
        gallery: solo('iem-kz-starlight-black'),
        inStock: true,
      },
    ],
    relatedIds: ['all-in-one-mobile-gaming-pack', 'magnetic-phone-cooler-pro', 'free-wolf-k8-keyboard'],
  },
  {
    id: 'xxl-gaming-mousepad',
    slug: 'xxl-gaming-mousepad-800x300',
    category: 'mousepads',
    name: {
      en: 'XXL Gaming Mousepad (800×300mm)',
      fr: 'Tapis de Souris XXL (800×300mm)',
      ar: 'ماوس باد قيمنق XXL (800×300 مم)',
    },
    subtitle: {
      en: 'Micro-Weave · Topo Black, Topo White & Anime',
      fr: 'Micro-Tissé · Topo Noir, Blanc & Anime',
      ar: 'نسيج مايكرو · أسود، أبيض وإصدار أنمي',
    },
    description: {
      en: 'Extended 800×300mm desk mat engineered for balanced speed and stopping control. Anti-fray stitched border and dense non-slip rubber base in three iconic editions.',
      fr: 'Tapis étendu 800×300mm offrant un équilibre parfait entre glisse rapide et contrôle. Bords cousus et base antidérapante en trois éditions.',
      ar: 'ماوس باد واسع بمقاس 800×300 مم لتوازن مثالي بين السرعة والتحكم مع حواف مخيطة وقاعدة مانعة للانزلاق بثلاثة تصاميم.',
    },
    badge: {
      en: '3 Editions',
      fr: '3 Éditions',
      ar: '3 إصدارات',
    },
    isNew: true,
    featuredRank: 4,
    specPills: [
      { en: '800×300mm', fr: '800×300mm', ar: '800×300 مم' },
      { en: 'Stitched Edge', fr: 'Bords Cousus', ar: 'حواف مخيطة' },
      { en: 'Anti-Slip', fr: 'Antidérapant', ar: 'مانع للانزلاق' },
      { en: 'Micro-Weave', fr: 'Micro-Tissé', ar: 'نسيج مايكرو' },
    ],
    specs: [
      {
        key: 'size',
        label: { en: 'Dimensions', fr: 'Dimensions', ar: 'الأبعاد' },
        value: { en: '800 × 300 × 4 mm', fr: '800 × 300 × 4 mm', ar: '800 × 300 × 4 مم' },
      },
      {
        key: 'surface',
        label: { en: 'Surface', fr: 'Surface', ar: 'السطح' },
        value: { en: 'Smooth Control Micro-Weave', fr: 'Micro-tissage Contrôle Fluide', ar: 'نسيج مايكرو سلس للتحكم' },
      },
      {
        key: 'base',
        label: { en: 'Base', fr: 'Base', ar: 'القاعدة' },
        value: { en: 'High-Density Natural Rubber', fr: 'Caoutchouc naturel dense', ar: 'مطاط طبيعي عالي الكثافة' },
      },
    ],
    variants: [
      {
        id: 'pad-topo-black',
        label: {
          en: 'Topographic Black',
          fr: 'Topographique Noir',
          ar: 'طوبوغرافي أسود',
        },
        shortTag: 'Topo Black',
        swatchColors: ['#181B22', '#475569'],
        priceMad: 160,
        compareAtMad: 200,
        gallery: solo('mousepad-topo-black'),
        inStock: true,
      },
      {
        id: 'pad-topo-white',
        label: {
          en: 'Topographic White',
          fr: 'Topographique Blanc',
          ar: 'طوبوغرافي أبيض',
        },
        shortTag: 'Topo White',
        swatchColors: ['#E2E8F0', '#334155'],
        priceMad: 160,
        compareAtMad: 200,
        gallery: solo('mousepad-topo-white'),
        inStock: true,
      },
      {
        id: 'pad-anime-blue-eyes',
        label: {
          en: 'Anime Blue-Eyes Edition',
          fr: 'Édition Anime Blue-Eyes',
          ar: 'إصدار أنمي Blue-Eyes',
        },
        shortTag: 'Blue-Eyes',
        swatchColors: ['#0F172A', '#38BDF8'],
        priceMad: 180,
        compareAtMad: 220,
        gallery: solo('mousepad-anime-blue-eyes'),
        inStock: true,
      },
    ],
    relatedIds: ['desk-setup-bundle', 'free-wolf-k8-keyboard', 'magnetic-phone-cooler-pro'],
  },
  {
    id: 'all-in-one-mobile-gaming-pack',
    slug: 'all-in-one-mobile-gaming-pack',
    category: 'bundles',
    name: {
      en: 'All-in-One Mobile Gaming Pack',
      fr: 'Pack Gaming Mobile Tout-en-Un',
      ar: 'باقة ألعاب الهاتف المتكاملة',
    },
    subtitle: {
      en: '5-in-1 Carry Case, DY68, Sleeves, Cleaner & Powder',
      fr: '5-en-1 : Étui, DY68, Doigtiers, Nettoyant & Poudre',
      ar: '5 في 1 : حافظة، DY68، أغطية أصابع، منظف وبودرة',
    },
    description: {
      en: 'Everything a competitive mobile player needs packed into one hard EVA case: DY68 magnetic cooler, multi-color gaming finger sleeves, screen cleaner spray, and anti-sweat gaming powder.',
      fr: 'Tout le nécessaire pour la compétition mobile dans un seul étui rigide : refroidisseur DY68, doigtiers multicolores, nettoyant écran et poudre anti-transpiration.',
      ar: 'كل ما يحتاجه لاعب الهاتف المحترف في حافظة واحدة: مبرد DY68، أغطية أصابع متعددة الألوان، منظف شاشة، وبودرة لعب مضادة للتعرق.',
    },
    badge: {
      en: '5-in-1 Pack',
      fr: 'Pack 5-en-1',
      ar: 'باقة 5 في 1',
    },
    isHeroHighlight: true,
    featuredRank: 5,
    specPills: [
      { en: '5 Items Incl.', fr: '5 Accessoires', ar: '5 قطع مرفقة' },
      { en: 'Save 70 MAD', fr: '−70 MAD', ar: 'وفر 70 درهم' },
      { en: 'DY68 Cooler', fr: 'Refroidisseur DY68', ar: 'مبرد DY68' },
      { en: 'EVA Case', fr: 'Étui EVA', ar: 'حافظة EVA' },
    ],
    bundleIncludes: [
      { en: 'Hard-Shell Matte Carry Case', fr: 'Étui Rigide de Transport Noir Mat', ar: 'حافظة حمل صلبة مطفية' },
      { role: 'cooler', en: 'DY68 Compact Magnetic Phone Cooler', fr: 'Refroidisseur Magnétique Compact DY68', ar: 'مبرد الهاتف المغناطيسي DY68' },
      { role: 'sleeves', en: 'Multi-Color Pro Finger Sleeves', fr: 'Doigtiers Gaming Multicolores', ar: 'أغطية أصابع متعددة الألوان' },
      { en: 'Screen Cleaner Spray + Microfiber', fr: 'Spray Nettoyant Écran + Microfibre', ar: 'بخاخ منظف الشاشة + قطعة مايكروفايبر' },
      { en: 'Anti-Sweat Gaming Powder', fr: 'Poudre Gaming Anti-Transpiration', ar: 'بودرة لعب مانعة للتعرق' },
    ],
    specs: [
      {
        key: 'items',
        label: { en: 'Total Pieces', fr: 'Nombre de pièces', ar: 'عدد القطع' },
        value: { en: '5 Essentials in 1 Case', fr: '5 essentiels dans 1 étui', ar: '5 قطع أساسية في علبة واحدة' },
      },
      {
        key: 'savings',
        label: { en: 'Bundle Savings', fr: 'Économie Pack', ar: 'قيمة التوفير' },
        value: { en: 'Save 70 MAD vs separate', fr: '70 MAD économisés', ar: 'وفر 70 درهم مقارنة بالفردي' },
      },
    ],
    variants: [
      {
        id: 'mobile-pack-standard',
        label: {
          en: 'Complete Pack (Black Case)',
          fr: 'Pack Complet (Étui Noir)',
          ar: 'الباقة الكاملة (حافظة سوداء)',
        },
        shortTag: '5-in-1 Pack',
        swatchColors: ['#181B22', '#38BDF8'],
        priceMad: 320,
        compareAtMad: 390,
        gallery: MOBILE_PACK_GALLERY,
        inStock: true,
      },
      {
        id: 'mobile-pack-pro',
        label: {
          en: 'Pro Pack (+ Extra Sleeves)',
          fr: 'Pack Pro (+ Doigtiers Extra)',
          ar: 'باقة برو (+ أغطية إضافية)',
        },
        shortTag: 'Pro Kit',
        swatchColors: ['#0F172A', '#38BDF8'],
        priceMad: 350,
        compareAtMad: 430,
        gallery: MOBILE_PACK_GALLERY,
        inStock: true,
      },
    ],
    relatedIds: ['pro-gaming-earphones-iems', 'magnetic-phone-cooler-pro', 'desk-setup-bundle'],
  },
  {
    id: 'desk-setup-bundle',
    slug: 'desk-setup-bundle',
    category: 'bundles',
    name: {
      en: 'Desk Setup Bundle',
      fr: 'Pack Setup Bureau',
      ar: 'باقة المكتب المتكاملة',
    },
    subtitle: {
      en: 'Free Wolf K8 Keyboard + Choice of XXL Mousepad',
      fr: 'Clavier Free Wolf K8 + Tapis XXL au choix',
      ar: 'كيبورد Free Wolf K8 + ماوس باد XXL باختيارك',
    },
    description: {
      en: 'Complete minimalist esports desk upgrade combining the Free Wolf K8 Mechanical Keyboard with your choice of 800×300mm XXL Gaming Mousepad—matched style with instant bundle savings.',
      fr: 'Mise à niveau complète de votre bureau associant le clavier mécanique Free Wolf K8 et le tapis XXL 800×300mm de votre choix avec remise immédiate.',
      ar: 'ترقية متكاملة لمكتب الألعاب تجمع بين كيبورد Free Wolf K8 الميكانيكي واختيارك من ماوس باد XXL بمقاس 800×300 مم بخصم مباشر.',
    },
    badge: {
      en: 'Best Value',
      fr: 'Meilleure Valeur',
      ar: 'أفضل قيمة',
    },
    isBestValue: true,
    featuredRank: 6,
    specPills: [
      { en: 'Best Value', fr: 'Meilleure Valeur', ar: 'أفضل قيمة' },
      { en: 'K8 + XXL Mat', fr: 'K8 + Tapis XXL', ar: 'K8 + ماوس باد XXL' },
      { en: 'Save 60 MAD', fr: '−60 MAD', ar: 'وفر 60 درهم' },
    ],
    bundleIncludes: [
      { role: 'keyboard', en: 'Free Wolf K8 Mechanical Keyboard', fr: 'Clavier Mécanique Free Wolf K8', ar: 'كيبورد ميكانيكي Free Wolf K8' },
      { role: 'mousepad', en: 'XXL Gaming Mousepad 800×300mm', fr: 'Tapis de Souris XXL 800×300mm', ar: 'ماوس باد قيمنق XXL بمقاس 800×300 مم' },
      { en: 'Detachable Braided USB-C Cable', fr: 'Câble USB-C Tressé Détachable', ar: 'كابل USB-C مضفر قابل للفصل' },
    ],
    specs: [
      {
        key: 'savings',
        label: { en: 'Bundle Savings', fr: 'Économie Pack', ar: 'قيمة التوفير' },
        value: { en: '60 MAD off combined price', fr: '60 MAD de remise immédiate', ar: 'خصم 60 درهم عن السعر الفردي' },
      },
      {
        key: 'combo',
        label: { en: 'Color Pairing', fr: 'Combinaison', ar: 'التناسق' },
        value: { en: '3 Curated Colorway Sets', fr: '3 duos assortis au choix', ar: '3 تنسيقات ألوان مختارة' },
      },
    ],
    variants: [
      {
        id: 'desk-blueberry-white',
        label: {
          en: 'K8 Blueberry + Topo White',
          fr: 'K8 Blueberry + Topo Blanc',
          ar: 'K8 بلوبيري + طوبوغرافي أبيض',
        },
        shortTag: 'Blueberry + White',
        swatchColors: ['#1E3A5F', '#E2E8F0'],
        priceMad: 590,
        compareAtMad: 650,
        gallery: combo(
          'bundle-k8-blueberry-topo-white',
          shot('k8-blueberry', 'keyboard', { en: 'K8 Blueberry', fr: 'K8 Blueberry', ar: 'K8 بلوبيري' }),
          shot('mousepad-topo-white', 'mousepad', { en: 'Topographic White Pad', fr: 'Tapis Topo Blanc', ar: 'ماوس باد طوبوغرافي أبيض' })
        ),
        inStock: true,
      },
      {
        id: 'desk-black-topo',
        label: {
          en: 'K8 Matte Black + Topo Black',
          fr: 'K8 Noir Mat + Topo Noir',
          ar: 'K8 أسود + طوبوغرافي أسود',
        },
        shortTag: 'Black + Black',
        swatchColors: ['#181B22', '#475569'],
        priceMad: 590,
        compareAtMad: 650,
        gallery: combo(
          'bundle-k8-black-topo-black',
          shot('k8-matte-black', 'keyboard', { en: 'K8 Matte Black', fr: 'K8 Noir Mat', ar: 'K8 أسود مطفي' }),
          shot('mousepad-topo-black', 'mousepad', { en: 'Topographic Black Pad', fr: 'Tapis Topo Noir', ar: 'ماوس باد طوبوغرافي أسود' })
        ),
        inStock: true,
      },
      {
        id: 'desk-black-anime',
        label: {
          en: 'K8 Matte Black + Anime Blue-Eyes',
          fr: 'K8 Noir Mat + Anime Blue-Eyes',
          ar: 'K8 أسود + أنمي Blue-Eyes',
        },
        shortTag: 'Black + Anime',
        swatchColors: ['#0F172A', '#38BDF8'],
        priceMad: 610,
        compareAtMad: 670,
        gallery: combo(
          'bundle-k8-black-anime',
          shot('k8-matte-black', 'keyboard', { en: 'K8 Matte Black', fr: 'K8 Noir Mat', ar: 'K8 أسود مطفي' }),
          shot('mousepad-anime-blue-eyes', 'mousepad', { en: 'Anime Blue-Eyes Pad', fr: 'Tapis Anime Blue-Eyes', ar: 'ماوس باد أنمي Blue-Eyes' })
        ),
        inStock: true,
      },
    ],
    relatedIds: ['free-wolf-k8-keyboard', 'xxl-gaming-mousepad', 'all-in-one-mobile-gaming-pack'],
  },
];
