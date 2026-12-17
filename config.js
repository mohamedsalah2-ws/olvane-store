// ===== إعدادات المتجر =====
const STORE_CONFIG = {
  whatsappNumber: '201128864057', // عدّله لرقم واتساب المحل (بدون +)
  sheetWebAppUrl: 'https://script.google.com/macros/s/AKfycbx7TxXLnkY9sqrl_M_9XrlH-SK9zxTQgiIdwrkvx-Os_olSJEHSkxPSgqqUIzCXotfDBg/exec',
  currency: '$'
};

// ===== الترجمة (EN / AR) =====
const I18N = {
  en: {
    promo_bar: '✨ Get 10% off your first order with code: <strong>OLVANE10</strong> — Click to copy',
    nav_runway: 'Runway',
    nav_collection: 'Collection',
    nav_track: 'Track',
    eyebrow: 'Collection 04 · Spring/Summer 2027',
    hero_title: 'Soft tailoring,<br /><em>quietly worn.</em>',
    hero_desc: 'Six looks in linen, satin and brushed wool, cut for women and men alike and coloured like late afternoon light.',
    now_showing: 'Now showing · 6 looks',
    shop_look: 'Shop this look',
    hint: 'Drag or scroll to walk the line',
    all_pieces: 'All Pieces',
    collection_desc: 'Complete Spring/Summer 2027 selection. Select any piece to choose your size and add it to your bag.',
    search_ph: 'Search pieces...',
    cat_all: 'All',
    cat_outerwear: 'Outerwear',
    cat_bottoms: 'Bottoms',
    cat_tops: 'Tops & Dresses',
    cat_accessories: 'Accessories',
    track_title: 'Track Order',
    track_desc: 'Enter your order ID and the last 4 digits of your phone number to check the latest status.',
    track_btn: 'Check Status',
    your_bag: 'Your Bag',
    close: 'Close',
    add_to_bag: 'Add to Bag'
  },
  ar: {
    promo_bar: '✨ خصم 10% على أول طلب باستخدام الكود: <strong>OLVANE10</strong> — اضغط للنسخ',
    nav_runway: 'العرض',
    nav_collection: 'المنتجات',
    nav_track: 'تتبع طلبك',
    eyebrow: 'المجموعة 04 · ربيع وصيف 2027',
    hero_title: 'تفصيل ناعم،<br /><em>ببساطة أنيقة.</em>',
    hero_desc: 'ست إطلالات من الكتان والساتان والصوف الناعم، مصممة لتمنحك راحة وحركة طبيعية بألوان دافئة.',
    now_showing: 'المعروض الآن · 6 إطلالات',
    shop_look: 'تسوق هذه الإطلالة',
    hint: 'اسحب أو مرر لتغيير الإطلالة',
    all_pieces: 'كل المنتجات',
    collection_desc: 'تصفح جميع القطع، واختر المقاس المناسب لإضافتها إلى سلة المشتريات.',
    search_ph: 'ابحث عن قطعة...',
    cat_all: 'الكل',
    cat_outerwear: 'جواكت ومعاطف',
    cat_bottoms: 'بناطيل',
    cat_tops: 'قمصان وفساتين',
    cat_accessories: 'إكسسوارات',
    track_title: 'تتبع طلبك',
    track_desc: 'أدخل رقم الطلب وآخر 4 أرقام من رقم الموبايل لمعرفة حالة طلبك.',
    track_btn: 'عرض الحالة',
    your_bag: 'سلة المشتريات',
    close: 'إغلاق',
    add_to_bag: 'إضافة إلى السلة'
  }
};

// ===== الصور =====
const SHEETS = {
  models: {
    src: 'https://pub-65f0fcb9175042c6a85f1ffdc3e593dc.r2.dev/prompt-assets/olvane/74wmv2r9wj1sb4ry7dnm446r90nn7zhw.webp',
    width: 3556,
    height: 1882
  },
  pieces: {
    src: 'https://pub-65f0fcb9175042c6a85f1ffdc3e593dc.r2.dev/prompt-assets/olvane/9axilwkvf08h3re6warahcgztcpin0za.webp',
    width: 2896,
    height: 2172
  }
};

// ===== بيانات الإطلالات والقطع =====
const LOOKS = [
  {
    name: 'Shearling & Satin',
    alt: 'Look 01: cream shearling jacket and blush satin trousers',
    box: [20, 71, 529, 1742],
    pieces: [
      { name: 'Cream Shearling Jacket', price: '$1,850', value: 1850, cat: 'outerwear', box: [125, 51, 529, 640] },
      { name: 'Blush Satin Trousers', price: '$1,150', value: 1150, cat: 'bottoms', box: [918, 44, 362, 657] }
    ]
  },
  {
    name: 'Sage Linen Suit',
    alt: 'Look 02: sage linen suit with a tan leather belt',
    box: [637, 71, 519, 1742],
    pieces: [
      { name: 'Sage Linen Blazer', price: '$1,420', value: 1420, cat: 'outerwear', box: [1558, 54, 506, 646] },
      { name: 'Tan Leather Belt', price: '$380', value: 380, cat: 'accessories', box: [2297, 266, 463, 196] }
    ]
  },
  {
    name: 'Satin Trench',
    alt: 'Look 03: champagne satin trench dress with a cognac top handle bag',
    box: [1244, 71, 523, 1742],
    pieces: [
      { name: 'Satin Trench Dress', price: '$2,350', value: 2350, cat: 'tops', box: [204, 729, 376, 687] },
      { name: 'Cognac Top Handle Bag', price: '$1,280', value: 1280, cat: 'accessories', box: [875, 838, 455, 457] }
    ]
  },
  {
    name: 'Silk & Pleats',
    alt: 'Look 04: ivory silk shirt and taupe pleated trousers',
    box: [1855, 71, 499, 1742],
    pieces: [
      { name: 'Ivory Silk Shirt', price: '$890', value: 890, cat: 'tops', box: [1557, 768, 511, 592] },
      { name: 'Taupe Pleated Trousers', price: '$760', value: 760, cat: 'bottoms', box: [2377, 746, 314, 666] }
    ]
  },
  {
    name: 'Powder Overcoat',
    alt: 'Look 05: powder blue overcoat and ivory wide trousers',
    box: [2442, 71, 509, 1742],
    pieces: [
      { name: 'Powder Blue Overcoat', price: '$1,980', value: 1980, cat: 'outerwear', box: [176, 1446, 438, 687] },
      { name: 'Ivory Wide Trousers', price: '$690', value: 690, cat: 'bottoms', box: [920, 1444, 372, 683] }
    ]
  },
  {
    name: 'Cable & Chino',
    alt: 'Look 06: cream cable knit sweater and stone chinos',
    box: [3039, 71, 497, 1742],
    pieces: [
      { name: 'Cable Knit Sweater', price: '$840', value: 840, cat: 'tops', box: [1552, 1471, 527, 620] },
      { name: 'Stone Chinos', price: '$520', value: 520, cat: 'bottoms', box: [2386, 1458, 294, 672] }
    ]
  }
];

const ALL_PIECES = LOOKS.flatMap((look, l) =>
  look.pieces.map((piece, k) => ({ ...piece, look: l, k }))
);