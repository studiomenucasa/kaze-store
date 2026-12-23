import type { Category, GalleryRole, Locale, OrderStatus, SortOption } from '../types';
import { ENABLE_HOLIDAY_EDITION as HOLIDAY } from '../config/theme';

export interface TranslationDict {
  nav: {
    home: string;
    language: string;
    allCategories: string;
    searchPlaceholder: string;
    searchButton: string;
    searchNoResults: string;
    clearSearch: string;
    cart: string;
    categoriesBtn: string;
    bundles: string;
    newArrivals: string;
    newBadge: string;
    setupPacks: string;
    help: string;
    viewAllGear: string;
    close: string;
    snowOn: string;
    snowOff: string;
  };
  announcement: string[];
  categories: Record<Category, string>;
  carousel: { title: string; items: (n: number) => string; prev: string; next: string };
  hero: {
    label: string;
    goTo: (n: number) => string;
    save: (amount: string) => string;
    from: (amount: string) => string;
    slides: Record<'desk' | 'mobile' | 'pro', { title: string; body: string; cta: string }>;
  };
  catalog: {
    titleAll: string;
    titleNew: string;
    titleSetups: string;
    products: (n: number) => string;
    sortLabel: string;
    sortOptions: Record<SortOption, string>;
    inStock: string;
    outOfStock: string;
    holidayDeal: string;
    bundleDeal: string;
    chooseColor: string;
    addToCart: string;
    added: string;
    quickView: string;
    save: (amount: string) => string;
    removeFilter: string;
    noProductsTitle: string;
    noProductsBody: string;
    resetFilters: string;
    loading: string;
    offline: string;
    retry: string;
  };
  drawer: {
    selectColor: string;
    selectSet: string;
    quantity: string;
    less: string;
    more: string;
    addToCart: string;
    buyNow: string;
    includedInBundle: string;
    specifications: string;
    relatedGear: string;
    codNote: string;
    roles: Record<GalleryRole, string>;
  };
  toast: { added: string; viewCart: string; ordered: string };
  help: { title: string; subtitle: string; steps: { title: string; body: string }[]; close: string };
  cart: {
    title: string;
    checkoutTitle: string;
    confirmationTitle: string;
    emptyTitle: string;
    emptySubtitle: string;
    browseGear: string;
    subtotal: string;
    shipping: string;
    shippingFree: string;
    total: string;
    checkout: string;
    backToCart: string;
    remove: string;
    form: {
      fullName: string;
      fullNamePlaceholder: string;
      phone: string;
      phoneHint: string;
      city: string;
      cityPlaceholder: string;
      cityNoMatch: string;
      otherCity: string;
      otherCityPlaceholder: string;
      etaCasablanca: string;
      etaNationwide: string;
      address: string;
      addressPlaceholder: string;
      codTitle: string;
      codDesc: string;
      submit: string;
      submitting: string;
      errors: {
        name: string;
        phone: string;
        city: string;
        address: string;
        stock: string;
        submit: string;
      };
    };
    confirmation: {
      headline: string;
      message: string;
      orderId: string;
      copy: string;
      copied: string;
      items: string;
      delivery: string;
      cod: (amount: string) => string;
      continueShopping: string;
    };
  };
  trust: { title: string; body: string }[];
  footer: {
    statement: string;
    categories: string;
    support: string;
    supportBody: string;
    help: string;
    language: string;
    season: string;
    rights: string;
    admin: string;
  };
  admin: {
    badge: string;
    loginTitle: string;
    loginSubtitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    signInBtn: string;
    signingIn: string;
    invalidCredentials: string;
    notConfiguredTitle: string;
    notConfiguredDesc: string;
    checkingSession: string;
    signedInAs: string;
    backToStore: string;
    signOut: string;
    refresh: string;
    supabaseConnected: string;
    stats: {
      totalOrders: string;
      pending: string;
      inTransit: string;
      revenue: string;
    };
    searchPlaceholder: string;
    allStatuses: string;
    statuses: Record<OrderStatus, string>;
    table: {
      orderId: string;
      customer: string;
      items: string;
      total: string;
      status: string;
      date: string;
    };
    emptyTitle: string;
    emptySubtitle: string;
    loading: string;
    updateError: string;
    paymentCod: string;
  };
}

export const TRANSLATIONS: Record<Locale, TranslationDict> = {
  en: {
    nav: {
      home: 'KAZE, back to all gear',
      language: 'Language',
      allCategories: 'All Categories',
      searchPlaceholder: 'Search keyboards, coolers, colors…',
      searchButton: 'Search',
      searchNoResults: 'Nothing matches',
      clearSearch: 'Clear search',
      cart: 'Cart',
      categoriesBtn: 'CATEGORIES',
      bundles: HOLIDAY ? 'Holiday Bundles' : 'Bundles',
      newArrivals: 'New Arrivals',
      newBadge: 'NEW',
      setupPacks: 'Setup Packs',
      help: 'Delivery / Help',
      viewAllGear: 'View all gear',
      close: 'Close',
      snowOn: 'Turn snow on',
      snowOff: 'Turn snow off',
    },
    announcement: ['Winter Holiday Edition', 'Free Shipping Promo', 'Cash on Delivery across Morocco'],
    categories: {
      all: 'All Gear',
      keyboards: 'Keyboards',
      cooling: 'Phone Coolers',
      audio: 'Gaming IEMs',
      mousepads: 'XXL Mousepads',
      bundles: 'Bundles & Packs',
    },
    carousel: {
      title: 'Shop by category',
      items: (n) => (n === 1 ? '1 product' : `${n} products`),
      prev: 'Previous categories',
      next: 'Next categories',
    },
    hero: {
      label: 'Featured gear',
      goTo: (n) => `Show slide ${n}`,
      save: (amount) => (HOLIDAY ? `Holiday saving: ${amount}` : `You save ${amount}`),
      from: (amount) => `From ${amount}`,
      slides: {
        desk: {
          title: 'Your whole desk, in one box',
          body: 'The Free Wolf K8 keyboard with the XXL mousepad you pick. Pay when it arrives.',
          cta: HOLIDAY ? 'Shop Holiday Bundles' : 'Shop Bundles',
        },
        mobile: {
          title: 'Everything for mobile ranked',
          body: 'DY68 cooler, finger sleeves, screen cleaner and powder in a hard carry case.',
          cta: 'See what’s inside',
        },
        pro: {
          title: 'Cold phone, clear footsteps',
          body: 'Magnetic coolers with a live temperature display, and wired IEMs with zero delay.',
          cta: 'Shop Phone Coolers',
        },
      },
    },
    catalog: {
      titleAll: 'All gear',
      titleNew: 'New arrivals',
      titleSetups: 'Setup packs',
      products: (n) => (n === 1 ? '1 product' : `${n} products`),
      sortLabel: 'Sort',
      sortOptions: {
        featured: 'Featured',
        'price-asc': 'Price: Low to High',
        'price-desc': 'Price: High to Low',
      },
      inStock: 'In Stock',
      outOfStock: 'Sold out',
      holidayDeal: 'HOLIDAY DEAL',
      bundleDeal: 'BUNDLE DEAL',
      chooseColor: 'Color',
      addToCart: 'Add to Cart',
      added: 'Added',
      quickView: 'Quick view',
      save: (amount) => `Save ${amount}`,
      removeFilter: 'Remove filter',
      noProductsTitle: 'No gear matches that',
      noProductsBody: 'Try a shorter word, a color such as “black”, or start again from all gear.',
      resetFilters: 'Reset Filters',
      loading: 'Loading products',
      offline: 'Live stock and prices didn’t load. You’re seeing the last known prices.',
      retry: 'Try again',
    },
    drawer: {
      selectColor: 'Color',
      selectSet: 'Set',
      quantity: 'Quantity',
      less: 'One less',
      more: 'One more',
      addToCart: 'Add to Cart',
      buyNow: 'Buy Now',
      includedInBundle: 'What’s in the pack',
      specifications: 'Specifications',
      relatedGear: 'Goes well with',
      codNote: 'Pay in cash when it arrives. Free delivery across Morocco.',
      roles: {
        product: 'Product',
        combo: 'Combo',
        keyboard: 'Keyboard',
        mousepad: 'Mousepad',
        cooler: 'Cooler',
        sleeves: 'Sleeves',
      },
    },
    toast: { added: 'Added to cart', viewCart: 'View cart', ordered: 'Order placed' },
    help: {
      title: 'Delivery and help',
      subtitle: 'Order here, pay in cash at your door, anywhere in Morocco.',
      steps: [
        { title: 'Keep your order number', body: 'You get a code such as KZ-2026-7F3K as soon as you order.' },
        { title: 'We call to confirm', body: 'We check your city and address by phone before anything ships.' },
        { title: 'Check it, then pay', body: '24h in Casablanca, 24–48h everywhere else. Look at your gear, then pay in cash.' },
      ],
      close: 'Got it',
    },
    cart: {
      title: 'Your cart',
      checkoutTitle: 'Checkout',
      confirmationTitle: 'Order placed',
      emptyTitle: 'Your cart is empty',
      emptySubtitle: 'Add a keyboard, a cooler or a full bundle to get started.',
      browseGear: 'Browse all gear',
      subtotal: 'Subtotal',
      shipping: 'Delivery',
      shippingFree: 'Free',
      total: 'Total',
      checkout: 'Checkout, pay on delivery',
      backToCart: 'Back to cart',
      remove: 'Remove',
      form: {
        fullName: 'Full name',
        fullNamePlaceholder: 'Youssef El Amrani',
        phone: 'Mobile number',
        phoneHint: 'We call this number to confirm your order.',
        city: 'City',
        cityPlaceholder: 'Search your city',
        cityNoMatch: 'Not in the list? Choose “Other city”.',
        otherCity: 'Other city',
        otherCityPlaceholder: 'Type your city',
        etaCasablanca: '24h Casablanca',
        etaNationwide: '24–48h Nationwide',
        address: 'Delivery address',
        addressPlaceholder: 'Neighborhood, street, building or landmark',
        codTitle: 'Cash on Delivery',
        codDesc: 'Check your package, then pay in cash at your door.',
        submit: 'Place Order',
        submitting: 'Placing your order…',
        errors: {
          name: 'Enter your full name.',
          phone: 'Enter a Moroccan mobile number: 06…, 07…, +2126… or +2127…',
          city: 'Choose your city, or “Other city” to type it.',
          address: 'Add the neighborhood and street so the driver can find you.',
          stock: 'One item in your cart is sold out. Remove it to continue.',
          submit: 'Your order wasn’t sent. Check your connection and press Place Order again.',
        },
      },
      confirmation: {
        headline: 'Your order is in',
        message: 'We’ll call you to confirm before we ship. Keep this number:',
        orderId: 'Order number',
        copy: 'Copy',
        copied: 'Copied',
        items: 'Your order',
        delivery: 'Delivery to',
        cod: (amount) => `Have ${amount} in cash ready for the driver.`,
        continueShopping: 'Continue Shopping',
      },
    },
    trust: [
      { title: 'Cash on Delivery', body: 'Anywhere in Morocco' },
      { title: 'Fast Shipping', body: '24h Casablanca, 24–48h elsewhere' },
      { title: 'Quality Tested', body: 'Checked before it leaves' },
      { title: 'Direct Support', body: 'We call you to confirm' },
    ],
    footer: {
      statement: 'Gaming gear and desk setups, delivered anywhere in Morocco. You pay when it arrives.',
      categories: 'Categories',
      support: 'Ordering',
      supportBody: 'Order on this site and pay in cash at your door. Delivery is free.',
      help: 'Delivery and help',
      language: 'Language',
      season: 'You’re browsing the Winter Holiday Edition.',
      rights: '© 2026 KAZE. All rights reserved.',
      admin: 'Admin',
    },
    admin: {
      badge: 'ORDERS CONSOLE',
      loginTitle: 'KAZE Admin Sign In',
      loginSubtitle: 'Sign in with your Supabase admin email and password to view and update orders.',
      emailLabel: 'Admin Email',
      emailPlaceholder: 'admin@kaze.ma',
      passwordLabel: 'Password',
      passwordPlaceholder: '••••••••',
      signInBtn: 'Sign In',
      signingIn: 'Signing in...',
      invalidCredentials: 'Invalid email or password. Please verify your Supabase admin account.',
      notConfiguredTitle: 'Supabase Keys Missing',
      notConfiguredDesc:
        'Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local, run supabase/schema.sql, and restart the dev server.',
      checkingSession: 'Checking session...',
      signedInAs: 'Signed in as',
      backToStore: 'Storefront',
      signOut: 'Sign Out',
      refresh: 'Refresh',
      supabaseConnected: 'Supabase Connected',
      stats: {
        totalOrders: 'Total Orders',
        pending: 'Pending',
        inTransit: 'Confirmed / Shipped',
        revenue: 'Revenue (MAD)',
      },
      searchPlaceholder: 'Search Order ID, name, phone, city...',
      allStatuses: 'All',
      statuses: {
        Pending: 'Pending',
        Confirmed: 'Confirmed',
        Shipped: 'Shipped',
        Delivered: 'Delivered',
      },
      table: {
        orderId: 'Order ID',
        customer: 'Customer',
        items: 'Items',
        total: 'Total',
        status: 'Status',
        date: 'Date',
      },
      emptyTitle: 'No orders yet',
      emptySubtitle: 'Customer COD orders submitted through checkout will appear here.',
      loading: 'Loading orders...',
      updateError: 'Failed to update status. Please retry.',
      paymentCod: 'COD',
    },
  },

  fr: {
    nav: {
      home: 'KAZE, retour à tout le matériel',
      language: 'Langue',
      allCategories: 'Toutes catégories',
      searchPlaceholder: 'Clavier, refroidisseur, couleur…',
      searchButton: 'Rechercher',
      searchNoResults: 'Aucun résultat pour',
      clearSearch: 'Effacer la recherche',
      cart: 'Panier',
      categoriesBtn: 'CATÉGORIES',
      bundles: HOLIDAY ? 'Packs des Fêtes' : 'Packs',
      newArrivals: 'Nouveautés',
      newBadge: 'NEW',
      setupPacks: 'Packs Setup',
      help: 'Livraison / Aide',
      viewAllGear: 'Voir tout',
      close: 'Fermer',
      snowOn: 'Activer la neige',
      snowOff: 'Désactiver la neige',
    },
    announcement: ['Édition Fêtes d’Hiver', 'Livraison offerte', 'Paiement à la livraison au Maroc'],
    categories: {
      all: 'Tout',
      keyboards: 'Claviers',
      cooling: 'Refroidisseurs',
      audio: 'Écouteurs IEM',
      mousepads: 'Tapis XXL',
      bundles: 'Packs',
    },
    carousel: {
      title: 'Acheter par catégorie',
      items: (n) => (n === 1 ? '1 produit' : `${n} produits`),
      prev: 'Catégories précédentes',
      next: 'Catégories suivantes',
    },
    hero: {
      label: 'À la une',
      goTo: (n) => `Afficher la diapositive ${n}`,
      save: (amount) => (HOLIDAY ? `Offre des fêtes : −${amount}` : `Vous économisez ${amount}`),
      from: (amount) => `Dès ${amount}`,
      slides: {
        desk: {
          title: 'Tout votre bureau dans une seule boîte',
          body: 'Le clavier Free Wolf K8 avec le tapis XXL de votre choix. Payez à la réception.',
          cta: HOLIDAY ? 'Voir les Packs des Fêtes' : 'Voir les Packs',
        },
        mobile: {
          title: 'Tout pour le ranked mobile',
          body: 'Refroidisseur DY68, doigtiers, nettoyant écran et poudre dans un étui rigide.',
          cta: 'Voir le contenu',
        },
        pro: {
          title: 'Téléphone au frais, pas bien audibles',
          body: 'Refroidisseurs magnétiques à affichage de température et IEM filaires sans latence.',
          cta: 'Voir les Refroidisseurs',
        },
      },
    },
    catalog: {
      titleAll: 'Tout le matériel',
      titleNew: 'Nouveautés',
      titleSetups: 'Packs setup',
      products: (n) => (n === 1 ? '1 produit' : `${n} produits`),
      sortLabel: 'Trier',
      sortOptions: {
        featured: 'Mis en avant',
        'price-asc': 'Prix croissant',
        'price-desc': 'Prix décroissant',
      },
      inStock: 'En stock',
      outOfStock: 'Épuisé',
      holidayDeal: 'OFFRE FÊTES',
      bundleDeal: 'OFFRE PACK',
      chooseColor: 'Couleur',
      addToCart: 'Ajouter',
      added: 'Ajouté',
      quickView: 'Aperçu rapide',
      save: (amount) => `−${amount}`,
      removeFilter: 'Retirer le filtre',
      noProductsTitle: 'Aucun produit ne correspond',
      noProductsBody: 'Essayez un mot plus court, une couleur comme « noir », ou repartez de tout le matériel.',
      resetFilters: 'Réinitialiser les filtres',
      loading: 'Chargement des produits',
      offline: 'Le stock et les prix en direct n’ont pas chargé. Voici les derniers prix connus.',
      retry: 'Réessayer',
    },
    drawer: {
      selectColor: 'Couleur',
      selectSet: 'Duo',
      quantity: 'Quantité',
      less: 'Un de moins',
      more: 'Un de plus',
      addToCart: 'Ajouter au panier',
      buyNow: 'Commander',
      includedInBundle: 'Contenu du pack',
      specifications: 'Caractéristiques',
      relatedGear: 'À associer avec',
      codNote: 'Payez en espèces à la réception. Livraison offerte partout au Maroc.',
      roles: {
        product: 'Produit',
        combo: 'Pack',
        keyboard: 'Clavier',
        mousepad: 'Tapis',
        cooler: 'Cooler',
        sleeves: 'Doigtiers',
      },
    },
    toast: { added: 'Ajouté au panier', viewCart: 'Voir le panier', ordered: 'Commande envoyée' },
    help: {
      title: 'Livraison et aide',
      subtitle: 'Commandez ici, payez en espèces chez vous, partout au Maroc.',
      steps: [
        { title: 'Gardez votre numéro', body: 'Vous recevez un code comme KZ-2026-7F3K dès la commande.' },
        { title: 'Nous vous appelons', body: 'Nous vérifions votre ville et votre adresse avant l’expédition.' },
        { title: 'Vérifiez, puis payez', body: '24h à Casablanca, 24–48h ailleurs. Regardez votre colis, puis payez en espèces.' },
      ],
      close: 'Compris',
    },
    cart: {
      title: 'Votre panier',
      checkoutTitle: 'Commande',
      confirmationTitle: 'Commande envoyée',
      emptyTitle: 'Votre panier est vide',
      emptySubtitle: 'Ajoutez un clavier, un refroidisseur ou un pack complet pour commencer.',
      browseGear: 'Voir tout le matériel',
      subtotal: 'Sous-total',
      shipping: 'Livraison',
      shippingFree: 'Offerte',
      total: 'Total',
      checkout: 'Commander, payer à la livraison',
      backToCart: 'Retour au panier',
      remove: 'Retirer',
      form: {
        fullName: 'Nom complet',
        fullNamePlaceholder: 'Youssef El Amrani',
        phone: 'Numéro de mobile',
        phoneHint: 'Nous appelons ce numéro pour confirmer la commande.',
        city: 'Ville',
        cityPlaceholder: 'Cherchez votre ville',
        cityNoMatch: 'Pas dans la liste ? Choisissez « Autre ville ».',
        otherCity: 'Autre ville',
        otherCityPlaceholder: 'Écrivez votre ville',
        etaCasablanca: '24h Casablanca',
        etaNationwide: '24–48h partout au Maroc',
        address: 'Adresse de livraison',
        addressPlaceholder: 'Quartier, rue, immeuble ou point de repère',
        codTitle: 'Paiement à la livraison',
        codDesc: 'Vérifiez votre colis, puis payez en espèces à la porte.',
        submit: 'Valider la commande',
        submitting: 'Envoi de la commande…',
        errors: {
          name: 'Entrez votre nom complet.',
          phone: 'Entrez un mobile marocain : 06…, 07…, +2126… ou +2127…',
          city: 'Choisissez votre ville, ou « Autre ville » pour l’écrire.',
          address: 'Ajoutez le quartier et la rue pour que le livreur vous trouve.',
          stock: 'Un article de votre panier est épuisé. Retirez-le pour continuer.',
          submit: 'La commande n’est pas partie. Vérifiez votre connexion et validez à nouveau.',
        },
      },
      confirmation: {
        headline: 'Votre commande est enregistrée',
        message: 'Nous vous appelons pour confirmer avant l’envoi. Gardez ce numéro :',
        orderId: 'Numéro de commande',
        copy: 'Copier',
        copied: 'Copié',
        items: 'Votre commande',
        delivery: 'Livraison à',
        cod: (amount) => `Préparez ${amount} en espèces pour le livreur.`,
        continueShopping: 'Continuer mes achats',
      },
    },
    trust: [
      { title: 'Paiement à la livraison', body: 'Partout au Maroc' },
      { title: 'Livraison rapide', body: '24h Casablanca, 24–48h ailleurs' },
      { title: 'Qualité testée', body: 'Vérifié avant l’envoi' },
      { title: 'Support direct', body: 'Nous vous appelons pour confirmer' },
    ],
    footer: {
      statement: 'Matériel gaming et setups de bureau, livrés partout au Maroc. Vous payez à la réception.',
      categories: 'Catégories',
      support: 'Commander',
      supportBody: 'Commandez sur ce site et payez en espèces chez vous. La livraison est offerte.',
      help: 'Livraison et aide',
      language: 'Langue',
      season: 'Vous parcourez l’Édition Fêtes d’Hiver.',
      rights: '© 2026 KAZE. Tous droits réservés.',
      admin: 'Admin',
    },
    admin: {
      badge: 'CONSOLE COMMANDES',
      loginTitle: 'Connexion Admin KAZE',
      loginSubtitle: 'Connectez-vous avec votre compte admin Supabase pour gérer les commandes.',
      emailLabel: 'Email Admin',
      emailPlaceholder: 'admin@kaze.ma',
      passwordLabel: 'Mot de passe',
      passwordPlaceholder: '••••••••',
      signInBtn: 'Se connecter',
      signingIn: 'Connexion...',
      invalidCredentials: 'Email ou mot de passe incorrect.',
      notConfiguredTitle: 'Clés Supabase manquantes',
      notConfiguredDesc:
        'Ajoutez VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY dans .env.local et exécutez supabase/schema.sql.',
      checkingSession: 'Vérification de session...',
      signedInAs: 'Connecté :',
      backToStore: 'Boutique',
      signOut: 'Déconnexion',
      refresh: 'Actualiser',
      supabaseConnected: 'Supabase Connecté',
      stats: {
        totalOrders: 'Commandes',
        pending: 'En attente',
        inTransit: 'Confirmées / Expédiées',
        revenue: 'Revenu (MAD)',
      },
      searchPlaceholder: 'Rechercher ID, nom, téléphone, ville...',
      allStatuses: 'Tout',
      statuses: {
        Pending: 'En attente',
        Confirmed: 'Confirmée',
        Shipped: 'Expédiée',
        Delivered: 'Livrée',
      },
      table: {
        orderId: 'N° Commande',
        customer: 'Client',
        items: 'Articles',
        total: 'Total',
        status: 'Statut',
        date: 'Date',
      },
      emptyTitle: 'Aucune commande',
      emptySubtitle: 'Les commandes COD apparaîtront ici dès qu’elles sont passées.',
      loading: 'Chargement...',
      updateError: 'Échec de mise à jour du statut.',
      paymentCod: 'COD',
    },
  },

  ar: {
    nav: {
      home: 'KAZE، العودة إلى كل المنتجات',
      language: 'اللغة',
      allCategories: 'كل الفئات',
      searchPlaceholder: 'ابحث عن كيبورد، مبرد، لون…',
      searchButton: 'بحث',
      searchNoResults: 'لا توجد نتائج لـ',
      clearSearch: 'مسح البحث',
      cart: 'السلة',
      categoriesBtn: 'الفئات',
      bundles: HOLIDAY ? 'باقات الأعياد' : 'الباقات',
      newArrivals: 'وصل حديثاً',
      newBadge: 'جديد',
      setupPacks: 'باقات المكتب',
      help: 'التوصيل / المساعدة',
      viewAllGear: 'عرض كل المنتجات',
      close: 'إغلاق',
      snowOn: 'تشغيل الثلج',
      snowOff: 'إيقاف الثلج',
    },
    announcement: ['إصدار أعياد الشتاء', 'توصيل مجاني', 'الدفع عند الاستلام في كل المغرب'],
    categories: {
      all: 'كل المنتجات',
      keyboards: 'كيبوردات',
      cooling: 'مبردات الهاتف',
      audio: 'سماعات IEM',
      mousepads: 'ماوس باد XXL',
      bundles: 'الباقات',
    },
    carousel: {
      title: 'تسوّق حسب الفئة',
      items: (n) => (n === 1 ? 'منتج واحد' : n === 2 ? 'منتجان' : `${n} منتجات`),
      prev: 'الفئات السابقة',
      next: 'الفئات التالية',
    },
    hero: {
      label: 'منتجات مختارة',
      goTo: (n) => `عرض الشريحة ${n}`,
      save: (amount) => (HOLIDAY ? `تخفيض الأعياد: ${amount}` : `توفّر ${amount}`),
      from: (amount) => `ابتداءً من ${amount}`,
      slides: {
        desk: {
          title: 'مكتبك كاملاً في علبة واحدة',
          body: 'كيبورد Free Wolf K8 مع ماوس باد XXL من اختيارك. ادفع عند الاستلام.',
          cta: HOLIDAY ? 'تسوّق باقات الأعياد' : 'تسوّق الباقات',
        },
        mobile: {
          title: 'كل ما تحتاجه لألعاب الهاتف',
          body: 'مبرد DY68، أغطية أصابع، منظف شاشة وبودرة داخل حافظة صلبة.',
          cta: 'شاهد المحتوى',
        },
        pro: {
          title: 'هاتف بارد وخطوات واضحة',
          body: 'مبردات مغناطيسية بشاشة حرارة مباشرة، وسماعات سلكية بدون تأخير.',
          cta: 'تسوّق المبردات',
        },
      },
    },
    catalog: {
      titleAll: 'كل المنتجات',
      titleNew: 'وصل حديثاً',
      titleSetups: 'باقات المكتب',
      products: (n) => (n === 1 ? 'منتج واحد' : n === 2 ? 'منتجان' : `${n} منتجات`),
      sortLabel: 'ترتيب',
      sortOptions: {
        featured: 'المميزة',
        'price-asc': 'السعر: من الأقل للأعلى',
        'price-desc': 'السعر: من الأعلى للأقل',
      },
      inStock: 'متوفر',
      outOfStock: 'نفد',
      holidayDeal: 'عرض الأعياد',
      bundleDeal: 'عرض الباقة',
      chooseColor: 'اللون',
      addToCart: 'أضف للسلة',
      added: 'تمت الإضافة',
      quickView: 'عرض سريع',
      save: (amount) => `وفّر ${amount}`,
      removeFilter: 'إزالة الفلتر',
      noProductsTitle: 'لا يوجد منتج مطابق',
      noProductsBody: 'جرّب كلمة أقصر، أو لوناً مثل «أسود»، أو ابدأ من كل المنتجات.',
      resetFilters: 'إعادة ضبط الفلاتر',
      loading: 'جاري تحميل المنتجات',
      offline: 'لم يتم تحميل المخزون والأسعار المباشرة. هذه آخر الأسعار المعروفة.',
      retry: 'أعد المحاولة',
    },
    drawer: {
      selectColor: 'اللون',
      selectSet: 'التشكيلة',
      quantity: 'الكمية',
      less: 'إنقاص واحد',
      more: 'إضافة واحد',
      addToCart: 'أضف إلى السلة',
      buyNow: 'اشترِ الآن',
      includedInBundle: 'محتويات الباقة',
      specifications: 'المواصفات',
      relatedGear: 'يناسبه أيضاً',
      codNote: 'ادفع نقداً عند الاستلام. التوصيل مجاني في كل المغرب.',
      roles: {
        product: 'المنتج',
        combo: 'الباقة',
        keyboard: 'كيبورد',
        mousepad: 'ماوس باد',
        cooler: 'المبرد',
        sleeves: 'أغطية',
      },
    },
    toast: { added: 'أضيف إلى السلة', viewCart: 'عرض السلة', ordered: 'تم إرسال الطلب' },
    help: {
      title: 'التوصيل والمساعدة',
      subtitle: 'اطلب من هنا وادفع نقداً عند باب منزلك، في أي مدينة بالمغرب.',
      steps: [
        { title: 'احتفظ برقم طلبك', body: 'تحصل على رمز مثل KZ-2026-7F3K فور إرسال الطلب.' },
        { title: 'نتصل بك للتأكيد', body: 'نراجع معك المدينة والعنوان بالهاتف قبل الشحن.' },
        { title: 'افحص ثم ادفع', body: '24 ساعة في الدار البيضاء و24–48 ساعة في باقي المدن. افحص طلبك ثم ادفع نقداً.' },
      ],
      close: 'فهمت',
    },
    cart: {
      title: 'سلتك',
      checkoutTitle: 'إتمام الطلب',
      confirmationTitle: 'تم إرسال الطلب',
      emptyTitle: 'سلتك فارغة',
      emptySubtitle: 'أضف كيبورد أو مبرداً أو باقة كاملة للبدء.',
      browseGear: 'تصفّح كل المنتجات',
      subtotal: 'المجموع الفرعي',
      shipping: 'التوصيل',
      shippingFree: 'مجاني',
      total: 'الإجمالي',
      checkout: 'إتمام الطلب والدفع عند الاستلام',
      backToCart: 'العودة إلى السلة',
      remove: 'حذف',
      form: {
        fullName: 'الاسم الكامل',
        fullNamePlaceholder: 'يوسف العمراني',
        phone: 'رقم الهاتف المحمول',
        phoneHint: 'سنتصل بهذا الرقم لتأكيد طلبك.',
        city: 'المدينة',
        cityPlaceholder: 'ابحث عن مدينتك',
        cityNoMatch: 'ليست في القائمة؟ اختر «مدينة أخرى».',
        otherCity: 'مدينة أخرى',
        otherCityPlaceholder: 'اكتب اسم مدينتك',
        etaCasablanca: '24 ساعة الدار البيضاء',
        etaNationwide: '24–48 ساعة باقي المدن',
        address: 'عنوان التوصيل',
        addressPlaceholder: 'الحي، الشارع، العمارة أو معلم قريب',
        codTitle: 'الدفع عند الاستلام',
        codDesc: 'افحص طلبك ثم ادفع نقداً عند الباب.',
        submit: 'تأكيد الطلب',
        submitting: 'جاري إرسال الطلب…',
        errors: {
          name: 'أدخل اسمك الكامل.',
          phone: 'أدخل رقم محمول مغربي يبدأ بـ 06 أو 07 أو \u2066+2126\u2069 أو \u2066+2127\u2069.',
          city: 'اختر مدينتك، أو «مدينة أخرى» لكتابتها.',
          address: 'أضف الحي والشارع حتى يجدك الموزع.',
          stock: 'أحد منتجات سلتك نفد. احذفه للمتابعة.',
          submit: 'لم يُرسل طلبك. تحقق من الاتصال ثم اضغط تأكيد الطلب مجدداً.',
        },
      },
      confirmation: {
        headline: 'تم تسجيل طلبك',
        message: 'سنتصل بك للتأكيد قبل الشحن. احتفظ بهذا الرقم:',
        orderId: 'رقم الطلب',
        copy: 'نسخ',
        copied: 'تم النسخ',
        items: 'طلبك',
        delivery: 'التوصيل إلى',
        cod: (amount) => `جهّز ${amount} نقداً للموزع.`,
        continueShopping: 'متابعة التسوق',
      },
    },
    trust: [
      { title: 'الدفع عند الاستلام', body: 'في كل مدن المغرب' },
      { title: 'توصيل سريع', body: '24 ساعة الدار البيضاء، 24–48 ساعة لغيرها' },
      { title: 'جودة مجرّبة', body: 'نفحص المنتج قبل إرساله' },
      { title: 'دعم مباشر', body: 'نتصل بك للتأكيد' },
    ],
    footer: {
      statement: 'معدات ألعاب وتجهيزات مكتب تصلك أينما كنت في المغرب. تدفع عند الاستلام.',
      categories: 'الفئات',
      support: 'الطلب',
      supportBody: 'اطلب من هذا الموقع وادفع نقداً عند باب منزلك. التوصيل مجاني.',
      help: 'التوصيل والمساعدة',
      language: 'اللغة',
      season: 'أنت تتصفح إصدار أعياد الشتاء.',
      rights: '© 2026 KAZE. جميع الحقوق محفوظة.',
      admin: 'الإدارة',
    },
    admin: {
      badge: 'لوحة الطلبات',
      loginTitle: 'تسجيل دخول إدارة KAZE',
      loginSubtitle: 'سجّل الدخول ببريد وكلمة مرور المشرف في Supabase لعرض الطلبات وتحديث حالتها.',
      emailLabel: 'البريد الإلكتروني',
      emailPlaceholder: 'admin@kaze.ma',
      passwordLabel: 'كلمة المرور',
      passwordPlaceholder: '••••••••',
      signInBtn: 'تسجيل الدخول',
      signingIn: 'جاري تسجيل الدخول...',
      invalidCredentials: 'بيانات الدخول غير صحيحة.',
      notConfiguredTitle: 'مفاتيح Supabase غير مضافة',
      notConfiguredDesc:
        'أضف VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY داخل .env.local وشغّل supabase/schema.sql.',
      checkingSession: 'جاري التحقق من الجلسة...',
      signedInAs: 'مسجل الدخول:',
      backToStore: 'المتجر',
      signOut: 'تسجيل الخروج',
      refresh: 'تحديث',
      supabaseConnected: 'Supabase متصل',
      stats: {
        totalOrders: 'إجمالي الطلبات',
        pending: 'قيد الانتظار',
        inTransit: 'مؤكد / تم الشحن',
        revenue: 'الإيرادات (درهم)',
      },
      searchPlaceholder: 'ابحث برقم الطلب، الاسم، الهاتف، المدينة...',
      allStatuses: 'الكل',
      statuses: {
        Pending: 'قيد الانتظار',
        Confirmed: 'مؤكد',
        Shipped: 'تم الشحن',
        Delivered: 'تم التوصيل',
      },
      table: {
        orderId: 'رقم الطلب',
        customer: 'العميل',
        items: 'المنتجات',
        total: 'الإجمالي',
        status: 'الحالة',
        date: 'التاريخ',
      },
      emptyTitle: 'لا توجد طلبات بعد',
      emptySubtitle: 'الطلبات الجديدة من صفحة الدفع ستظهر هنا مباشرة.',
      loading: 'جاري تحميل الطلبات...',
      updateError: 'تعذر تحديث الحالة.',
      paymentCod: 'عند الاستلام',
    },
  },
};
