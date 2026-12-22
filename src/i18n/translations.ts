import type { Category, CategoryFilter, Locale, OrderStatus, SortOption } from '../types';

export const MOROCCAN_CITIES = [
  'Casablanca',
  'Rabat',
  'Marrakech',
  'Tangier',
  'Fes',
  'Agadir',
  'Meknes',
  'Oujda',
  'Kenitra',
  'Tetouan',
  'Salé',
  'Mohammedia',
  'El Jadida',
  'Other',
] as const;

export interface TranslationDict {
  brand: {
    tagline: string;
    currency: string;
  };
  nav: {
    allCategories: string;
    searchPlaceholder: string;
    searchButton: string;
    searchNoResults: string;
    clearSearch: string;
    cartPrefix: string;
    categoriesBtn: string;
    bundlesDeals: string;
    newArrivals: string;
    newBadge: string;
    setupPacks: string;
    trackHelp: string;
    viewAllGear: string;
    admin: string;
    close: string;
  };
  categories: Record<Category, string>;
  carouselCategories: Record<Exclude<CategoryFilter, 'all' | 'bundles' | 'new'>, string>;
  carousel: {
    title: string;
    showAll: string;
    itemsLabel: string;
    prev: string;
    next: string;
  };
  catalog: {
    titleAll: string;
    titleNew: string;
    titleMobilePacks: string;
    titleDeskBundles: string;
    subtitle: string;
    itemCount: string;
    sortLabel: string;
    sortOptions: Record<SortOption, string>;
    inStock: string;
    outOfStock: string;
    colorwaysLabel: string;
    addToCart: string;
    added: string;
    save: string;
    noProductsTitle: string;
    noProductsSubtitle: string;
    resetFilters: string;
  };
  drawer: {
    selectColor: string;
    quantity: string;
    addToCart: string;
    buyNow: string;
    includedInBundle: string;
    specifications: string;
    relatedGear: string;
    codNote: string;
    inStock: string;
    outOfStock: string;
    close: string;
  };
  help: {
    title: string;
    subtitle: string;
    steps: { title: string; body: string }[];
    deliveryBadge: string;
    close: string;
  };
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
    proceedToCheckout: string;
    backToCart: string;
    remove: string;
    form: {
      fullName: string;
      fullNamePlaceholder: string;
      phone: string;
      phonePlaceholder: string;
      city: string;
      customCityPlaceholder: string;
      address: string;
      addressPlaceholder: string;
      paymentMethod: string;
      codTitle: string;
      codDesc: string;
      submitOrder: string;
      submitting: string;
      errors: {
        nameRequired: string;
        phoneInvalid: string;
        cityRequired: string;
        addressRequired: string;
        submitFailed: string;
        supabaseNotConfigured: string;
      };
    };
    confirmation: {
      eyebrow: string;
      headline: string;
      message: string;
      orderIdLabel: string;
      copyId: string;
      copied: string;
      summary: string;
      customerLabel: string;
      phoneLabel: string;
      locationLabel: string;
      paymentLabel: string;
      codShort: string;
      totalDue: string;
      continueShopping: string;
    };
  };
  footer: {
    statement: string;
    categoriesTitle: string;
    supportTitle: string;
    deliveryNote: string;
    rights: string;
    adminPortal: string;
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
    brand: { tagline: 'Gaming Hardware Store', currency: 'MAD' },
    nav: {
      allCategories: 'All Categories',
      searchPlaceholder: 'Search keyboards, coolers, IEMs, colors...',
      searchButton: 'Search',
      searchNoResults: 'No gear matched',
      clearSearch: 'Clear',
      cartPrefix: 'Cart:',
      categoriesBtn: 'CATEGORIES',
      bundlesDeals: 'Bundles & Deals',
      newArrivals: 'New Arrivals',
      newBadge: 'NEW',
      setupPacks: 'Setup Packs',
      trackHelp: 'Track / Help',
      viewAllGear: 'View All Gear',
      admin: 'Admin',
      close: 'Close',
    },
    categories: {
      all: 'All Gear',
      cooling: 'Phone Coolers',
      audio: 'Gaming IEMs',
      keyboards: 'Keyboards',
      mousepads: 'XXL Mousepads',
      bundles: 'Bundles',
    },
    carouselCategories: {
      keyboards: 'Keyboards',
      cooling: 'Phone Coolers',
      audio: 'Gaming IEMs',
      mousepads: 'XXL Mousepads',
      'mobile-packs': 'Mobile Packs',
      'desk-bundles': 'Desk Bundles',
    },
    carousel: {
      title: 'Shop by Category',
      showAll: 'All Gear',
      itemsLabel: 'items',
      prev: 'Previous categories',
      next: 'Next categories',
    },
    catalog: {
      titleAll: 'Featured Gaming Gear',
      titleNew: 'New Arrivals',
      titleMobilePacks: 'Mobile Packs',
      titleDeskBundles: 'Desk Setup Bundles',
      subtitle: 'Tap any color swatch to preview real product editions live. Cash on Delivery across Morocco.',
      itemCount: 'products',
      sortLabel: 'Sort by',
      sortOptions: {
        featured: 'Featured',
        'price-asc': 'Price: Low to High',
        'price-desc': 'Price: High to Low',
      },
      inStock: 'In Stock',
      outOfStock: 'Out of Stock',
      colorwaysLabel: 'editions',
      addToCart: 'Add to Cart',
      added: 'Added',
      save: 'Save',
      noProductsTitle: 'No matching gear found',
      noProductsSubtitle: 'Try clearing your search query or switching back to All Gear.',
      resetFilters: 'Reset Filters',
    },
    drawer: {
      selectColor: 'Color / Edition',
      quantity: 'Quantity',
      addToCart: 'Add to Cart',
      buyNow: 'Buy Now',
      includedInBundle: 'Included in This Pack',
      specifications: 'Specifications',
      relatedGear: 'Related Gear',
      codNote: 'Cash on Delivery · Ships across Morocco in 24–48h',
      inStock: 'In Stock — Ready to Ship',
      outOfStock: 'Out of Stock',
      close: 'Close',
    },
    help: {
      title: 'Order Tracking & Help',
      subtitle: 'Direct Cash on Delivery orders across Morocco — simple, fast, zero DM waiting.',
      steps: [
        {
          title: '1. Save Your Order ID',
          body: 'After placing an order, keep your generated KZ-2026-XXXX code for reference.',
        },
        {
          title: '2. Phone Confirmation',
          body: 'Our dispatch team calls to confirm your city and delivery slot before shipping.',
        },
        {
          title: '3. Inspect & Pay on Arrival',
          body: 'Delivery takes 24–48h across major Moroccan cities. Inspect your gear and pay in MAD.',
        },
      ],
      deliveryBadge: 'Free Delivery · Cash on Delivery Only',
      close: 'Got it',
    },
    cart: {
      title: 'Your Cart',
      checkoutTitle: 'Direct COD Checkout',
      confirmationTitle: 'Order Confirmed',
      emptyTitle: 'Your cart is empty',
      emptySubtitle: 'Browse keyboards, coolers, IEMs, mousepads, or bundles to get started.',
      browseGear: 'Shop All Gear',
      subtotal: 'Subtotal',
      shipping: 'Delivery',
      shippingFree: 'Free',
      total: 'Total',
      proceedToCheckout: 'Checkout — Cash on Delivery',
      backToCart: 'Back to cart',
      remove: 'Remove',
      form: {
        fullName: 'Full Name',
        fullNamePlaceholder: 'e.g. Youssef El Amrani',
        phone: 'Phone Number',
        phonePlaceholder: '06 12 34 56 78',
        city: 'City',
        customCityPlaceholder: 'Enter your city name',
        address: 'Delivery Address',
        addressPlaceholder: 'Neighborhood, street, apartment / landmark',
        paymentMethod: 'Payment Method',
        codTitle: 'Cash on Delivery (COD)',
        codDesc: 'Inspect your package and pay in MAD when it arrives at your door.',
        submitOrder: 'Place Order',
        submitting: 'Saving order...',
        errors: {
          nameRequired: 'Please enter your full name.',
          phoneInvalid: 'Enter a valid Moroccan phone number (e.g. 0612345678).',
          cityRequired: 'Please select or enter your city.',
          addressRequired: 'Please provide a complete delivery address.',
          submitFailed: 'Could not submit your order right now. Please try again.',
          supabaseNotConfigured:
            'Database not connected yet: add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local and restart the server.',
        },
      },
      confirmation: {
        eyebrow: 'ORDER SAVED TO SUPABASE',
        headline: 'Your gear is locked in.',
        message: 'Our team will confirm your dispatch by phone before shipping. Keep your Order ID handy.',
        orderIdLabel: 'Order ID',
        copyId: 'Copy',
        copied: 'Copied',
        summary: 'Delivery Summary',
        customerLabel: 'Recipient',
        phoneLabel: 'Phone',
        locationLabel: 'Address',
        paymentLabel: 'Payment',
        codShort: 'Cash on Delivery',
        totalDue: 'Total Due on Arrival',
        continueShopping: 'Continue Shopping',
      },
    },
    footer: {
      statement: 'Modern gaming hardware & curated desk setups delivered across Morocco with Cash on Delivery.',
      categoriesTitle: 'Categories',
      supportTitle: 'Direct Checkout',
      deliveryNote: '100% on-site orders · No WhatsApp or DM redirects · Free shipping across Morocco.',
      rights: '© 2026 KAZE Store. All rights reserved.',
      adminPortal: 'Admin',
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
    brand: { tagline: 'Boutique Gaming', currency: 'MAD' },
    nav: {
      allCategories: 'Toutes catégories',
      searchPlaceholder: 'Rechercher claviers, coolers, IEMs, couleurs...',
      searchButton: 'Rechercher',
      searchNoResults: 'Aucun produit pour',
      clearSearch: 'Effacer',
      cartPrefix: 'Panier :',
      categoriesBtn: 'CATÉGORIES',
      bundlesDeals: 'Packs & Offres',
      newArrivals: 'Nouveautés',
      newBadge: 'NEW',
      setupPacks: 'Packs Setup',
      trackHelp: 'Suivi / Aide',
      viewAllGear: 'Voir tout',
      admin: 'Admin',
      close: 'Fermer',
    },
    categories: {
      all: 'Tout',
      cooling: 'Refroidisseurs',
      audio: 'Audio (IEM)',
      keyboards: 'Claviers',
      mousepads: 'Tapis XXL',
      bundles: 'Packs',
    },
    carouselCategories: {
      keyboards: 'Claviers',
      cooling: 'Refroidisseurs',
      audio: 'Écouteurs IEM',
      mousepads: 'Tapis XXL',
      'mobile-packs': 'Packs Mobile',
      'desk-bundles': 'Packs Bureau',
    },
    carousel: {
      title: 'Parcourir par catégorie',
      showAll: 'Tout voir',
      itemsLabel: 'articles',
      prev: 'Catégories précédentes',
      next: 'Catégories suivantes',
    },
    catalog: {
      titleAll: 'Gear Gaming en Vedette',
      titleNew: 'Nouveautés',
      titleMobilePacks: 'Packs Mobile',
      titleDeskBundles: 'Packs Setup Bureau',
      subtitle: 'Cliquez sur une couleur pour changer l’édition en direct. Paiement à la livraison au Maroc.',
      itemCount: 'produits',
      sortLabel: 'Trier',
      sortOptions: {
        featured: 'Mis en avant',
        'price-asc': 'Prix : Croissant',
        'price-desc': 'Prix : Décroissant',
      },
      inStock: 'En stock',
      outOfStock: 'Rupture',
      colorwaysLabel: 'éditions',
      addToCart: 'Ajouter',
      added: 'Ajouté',
      save: '−',
      noProductsTitle: 'Aucun produit trouvé',
      noProductsSubtitle: 'Essayez d’effacer votre recherche ou revenez à Tout.',
      resetFilters: 'Réinitialiser',
    },
    drawer: {
      selectColor: 'Couleur / Édition',
      quantity: 'Quantité',
      addToCart: 'Ajouter au panier',
      buyNow: 'Commander',
      includedInBundle: 'Inclus dans ce pack',
      specifications: 'Caractéristiques',
      relatedGear: 'Produits similaires',
      codNote: 'Paiement à la livraison · Expédition au Maroc en 24–48h',
      inStock: 'En stock — Prêt à expédier',
      outOfStock: 'Indisponible',
      close: 'Fermer',
    },
    help: {
      title: 'Suivi de commande & Aide',
      subtitle: 'Commande directe à la livraison partout au Maroc — rapide et sans attente DM.',
      steps: [
        {
          title: '1. Conservez votre N° de commande',
          body: 'Après validation, gardez votre code KZ-2026-XXXX pour le suivi.',
        },
        {
          title: '2. Confirmation téléphonique',
          body: 'Notre équipe vous appelle pour confirmer la ville et l’adresse avant expédition.',
        },
        {
          title: '3. Vérifiez & Payez à réception',
          body: 'Livraison en 24–48h au Maroc. Payez en MAD à l’arrivée du colis.',
        },
      ],
      deliveryBadge: 'Livraison Gratuite · Paiement à la livraison',
      close: 'Compris',
    },
    cart: {
      title: 'Votre Panier',
      checkoutTitle: 'Commande Directe COD',
      confirmationTitle: 'Commande Confirmée',
      emptyTitle: 'Votre panier est vide',
      emptySubtitle: 'Choisissez un clavier, refroidisseur, écouteurs IEM ou un pack.',
      browseGear: 'Voir tout le catalogue',
      subtotal: 'Sous-total',
      shipping: 'Livraison',
      shippingFree: 'Gratuite',
      total: 'Total',
      proceedToCheckout: 'Commander — Paiement à la livraison',
      backToCart: 'Retour au panier',
      remove: 'Retirer',
      form: {
        fullName: 'Nom complet',
        fullNamePlaceholder: 'ex. Youssef El Amrani',
        phone: 'Téléphone',
        phonePlaceholder: '06 12 34 56 78',
        city: 'Ville',
        customCityPlaceholder: 'Entrez votre ville',
        address: 'Adresse de livraison',
        addressPlaceholder: 'Quartier, rue, immeuble / repère',
        paymentMethod: 'Mode de paiement',
        codTitle: 'Paiement à la livraison (COD)',
        codDesc: 'Vérifiez votre colis et payez en MAD à réception.',
        submitOrder: 'Valider la commande',
        submitting: 'Enregistrement...',
        errors: {
          nameRequired: 'Veuillez saisir votre nom complet.',
          phoneInvalid: 'Entrez un numéro marocain valide (ex. 0612345678).',
          cityRequired: 'Veuillez sélectionner votre ville.',
          addressRequired: 'Veuillez indiquer une adresse complète.',
          submitFailed: 'Impossible d’enregistrer la commande. Réessayez.',
          supabaseNotConfigured:
            'Base Supabase non configurée : ajoutez VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY dans .env.local.',
        },
      },
      confirmation: {
        eyebrow: 'COMMANDE ENREGISTRÉE SUR SUPABASE',
        headline: 'Votre commande est réservée.',
        message: 'Notre équipe vous contactera par téléphone pour confirmer l’envoi.',
        orderIdLabel: 'N° de commande',
        copyId: 'Copier',
        copied: 'Copié',
        summary: 'Récapitulatif livraison',
        customerLabel: 'Client',
        phoneLabel: 'Téléphone',
        locationLabel: 'Adresse',
        paymentLabel: 'Paiement',
        codShort: 'Paiement à la livraison',
        totalDue: 'Total à payer à réception',
        continueShopping: 'Continuer les achats',
      },
    },
    footer: {
      statement: 'Matériel gaming moderne et packs bureau livrés partout au Maroc en paiement à la livraison.',
      categoriesTitle: 'Catégories',
      supportTitle: 'Commande directe',
      deliveryNote: '100% sur le site · Aucune redirection WhatsApp/DM · Livraison gratuite.',
      rights: '© 2026 KAZE Store. Tous droits réservés.',
      adminPortal: 'Admin',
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
    brand: { tagline: 'متجر معدات الألعاب', currency: 'درهم' },
    nav: {
      allCategories: 'جميع الفئات',
      searchPlaceholder: 'ابحث عن كيبورد، مبرد، سماعات، ألوان...',
      searchButton: 'بحث',
      searchNoResults: 'لا توجد نتائج لـ',
      clearSearch: 'مسح',
      cartPrefix: 'السلة:',
      categoriesBtn: 'الفئات',
      bundlesDeals: 'الباقات والعروض',
      newArrivals: 'وصل حديثاً',
      newBadge: 'جديد',
      setupPacks: 'باقات السيتاب',
      trackHelp: 'التتبع والمساعدة',
      viewAllGear: 'عرض جميع المنتجات',
      admin: 'الإدارة',
      close: 'إغلاق',
    },
    categories: {
      all: 'جميع المعدات',
      cooling: 'مبردات الهاتف',
      audio: 'سماعات IEM',
      keyboards: 'الكيبوردات',
      mousepads: 'ماوس باد XXL',
      bundles: 'الباقات',
    },
    carouselCategories: {
      keyboards: 'الكيبوردات',
      cooling: 'مبردات الهاتف',
      audio: 'سماعات IEM',
      mousepads: 'ماوس باد XXL',
      'mobile-packs': 'باقات الهاتف',
      'desk-bundles': 'باقات المكتب',
    },
    carousel: {
      title: 'تصفح حسب الفئة',
      showAll: 'عرض الكل',
      itemsLabel: 'منتجات',
      prev: 'الفئات السابقة',
      next: 'الفئات التالية',
    },
    catalog: {
      titleAll: 'معدات الألعاب المميزة',
      titleNew: 'وصل حديثاً',
      titleMobilePacks: 'باقات الهاتف',
      titleDeskBundles: 'باقات المكتب',
      subtitle: 'اضغط على أي لون لمعاينة الصورة الحقيقية فوراً. الدفع عند الاستلام بجميع مدن المغرب.',
      itemCount: 'منتجات',
      sortLabel: 'ترتيب',
      sortOptions: {
        featured: 'المميزة',
        'price-asc': 'السعر: من الأقل للأعلى',
        'price-desc': 'السعر: من الأعلى للأقل',
      },
      inStock: 'متوفر',
      outOfStock: 'نفدت الكمية',
      colorwaysLabel: 'إصدارات',
      addToCart: 'أضف للسلة',
      added: 'تمت الإضافة',
      save: 'وفر',
      noProductsTitle: 'لا توجد منتجات مطابقة',
      noProductsSubtitle: 'جرّب مسح البحث أو العودة إلى جميع المعدات.',
      resetFilters: 'إعادة ضبط الفلاتر',
    },
    drawer: {
      selectColor: 'اللون / الإصدار',
      quantity: 'الكمية',
      addToCart: 'أضف إلى السلة',
      buyNow: 'اشترِ الآن',
      includedInBundle: 'محتويات هذه الباقة',
      specifications: 'المواصفات التقنية',
      relatedGear: 'منتجات مشابهة',
      codNote: 'الدفع عند الاستلام · توصيل خلال 24–48 ساعة بالمغرب',
      inStock: 'متوفر — جاهز للشحن',
      outOfStock: 'غير متوفر حالياً',
      close: 'إغلاق',
    },
    help: {
      title: 'تتبع الطلب والمساعدة',
      subtitle: 'طلب مباشر مع الدفع عند الاستلام في جميع مدن المغرب — بدون انتظار رسائل.',
      steps: [
        {
          title: '1. احتفظ برقم الطلب',
          body: 'بعد إرسال الطلب ستحصل على رمز KZ-2026-XXXX لتتبعه بسهولة.',
        },
        {
          title: '2. تأكيد هاتفي سريع',
          body: 'يتصل بك فريقنا لتأكيد المدينة والعنوان قبل إرسال الطلب.',
        },
        {
          title: '3. الفحص والدفع عند الاستلام',
          body: 'التوصيل خلال 24–48 ساعة بالمغرب. افحص طلبك وادفع نقداً بالدرهم.',
        },
      ],
      deliveryBadge: 'توصيل مجاني · الدفع عند الاستلام فقط',
      close: 'فهمت',
    },
    cart: {
      title: 'سلة التسوق',
      checkoutTitle: 'إتمام الطلب عند الاستلام',
      confirmationTitle: 'تم تأكيد الطلب',
      emptyTitle: 'سلتك فارغة حالياً',
      emptySubtitle: 'تصفح الكيبوردات والمبردات والسماعات والباقات للبدء.',
      browseGear: 'تصفح جميع المعدات',
      subtotal: 'المجموع الفرعي',
      shipping: 'التوصيل',
      shippingFree: 'مجاني',
      total: 'الإجمالي',
      proceedToCheckout: 'إتمام الطلب — الدفع عند الاستلام',
      backToCart: 'العودة للسلة',
      remove: 'حذف',
      form: {
        fullName: 'الاسم الكامل',
        fullNamePlaceholder: 'مثال: يوسف العمراني',
        phone: 'رقم الهاتف',
        phonePlaceholder: '06 12 34 56 78',
        city: 'المدينة',
        customCityPlaceholder: 'أدخل اسم المدينة',
        address: 'عنوان التوصيل',
        addressPlaceholder: 'الحي، الشارع، رقم العمارة أو معلم قريب',
        paymentMethod: 'طريقة الدفع',
        codTitle: 'الدفع عند الاستلام (COD)',
        codDesc: 'افحص طلبك وادفع بالدرهم نقداً عند وصول المندوب إليك.',
        submitOrder: 'تأكيد الطلب',
        submitting: 'جاري تسجيل الطلب...',
        errors: {
          nameRequired: 'يرجى إدخال الاسم الكامل.',
          phoneInvalid: 'يرجى إدخال رقم هاتف مغربي صحيح (مثال: 0612345678).',
          cityRequired: 'يرجى اختيار أو كتابة المدينة.',
          addressRequired: 'يرجى إدخال عنوان التوصيل بالكامل.',
          submitFailed: 'تعذر تسجيل الطلب حالياً. يرجى المحاولة مجدداً.',
          supabaseNotConfigured:
            'قاعدة بيانات Supabase غير متصلة بعد: أضف VITE_SUPABASE_URL و VITE_SUPABASE_ANON_KEY في .env.local.',
        },
      },
      confirmation: {
        eyebrow: 'تم حفظ الطلب في Supabase',
        headline: 'تم حجز طلبك بنجاح.',
        message: 'سيتصل بك فريقنا هاتفياً لتأكيد الشحن. احتفظ برقم الطلب للمتابعة.',
        orderIdLabel: 'رقم الطلب',
        copyId: 'نسخ',
        copied: 'تم النسخ',
        summary: 'ملخص التوصيل',
        customerLabel: 'المستلم',
        phoneLabel: 'الهاتف',
        locationLabel: 'العنوان',
        paymentLabel: 'الدفع',
        codShort: 'الدفع عند الاستلام',
        totalDue: 'المبلغ المطلوب عند الاستلام',
        continueShopping: 'متابعة التسوق',
      },
    },
    footer: {
      statement: 'معدات ألعاب عصرية وباقات مكتب متكاملة مع توصيل لجميع مدن المغرب والدفع عند الاستلام.',
      categoriesTitle: 'الفئات',
      supportTitle: 'الطلب المباشر',
      deliveryNote: 'طلب مباشر داخل الموقع · بدون تحويل للرسائل · توصيل مجاني بالمغرب.',
      rights: '© 2026 KAZE Store. جميع الحقوق محفوظة.',
      adminPortal: 'الإدارة',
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
