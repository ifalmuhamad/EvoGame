// ============================================================
// KONFIGURASI & DATA EVOGAME ID
// ============================================================
const STORE_NAME = 'EvoGame ID';
const ADMIN_FEE = 150;

const ADMIN = {
  name: 'Admin EvoGame',
  wa: '6289650522139', // GANTI NOMOR WHATSAPP ADMIN
  startHour: 14,
  endHour: 22,
  shiftLabel: '14.00 - 22.00 WIB',
};

function svgEmblem(slug, bg, accent, label, icon) {
  const id = 'g-' + slug;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg}"/><stop offset="100%" stop-color="#09090d"/></linearGradient></defs><rect width="128" height="128" rx="24" fill="url(#${id})"/><circle cx="96" cy="32" r="36" fill="${accent}" opacity="0.22"/><rect x="18" y="22" width="92" height="84" rx="16" fill="rgba(0,0,0,0.34)" stroke="${accent}" stroke-opacity="0.55" stroke-width="2"/><text x="64" y="68" text-anchor="middle" fill="#fff" font-family="Arial" font-weight="900" font-size="22">${icon}</text><text x="64" y="92" text-anchor="middle" fill="${accent}" font-family="Arial" font-weight="800" font-size="13">${label}</text></svg>`;
  return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

const GAMES = [
  {
    slug: 'roblox',
    name: 'Roblox',
    subtitle: 'Robux Gift Card / Top-Up',
    iconLokal: 'img/roblox.png',
    fallbackIcon: svgEmblem('roblox', '#1f2937', '#ffffff', 'ROBLOX', 'RBX'),
    description: 'Pengisian Robux diproses manual oleh Admin. Masukkan Username Roblox atau email penerima Gift Card. Kami tidak meminta password/OTP.',
    needRoblox: true,
    needPlayerId: false,
    needZoneId: false,
    products: [
      { id: 'rb-50', name: '50 Robux', price: 9000 },
      { id: 'rb-100', name: '100 Robux', price: 16000 },
      { id: 'rb-250', name: '250 Robux', price: 38000 },
      { id: 'rb-400', name: '400 Robux', price: 62000 },
      { id: 'rb-500', name: '500 Robux', price: 75000 },
      { id: 'rb-800', name: '800 Robux', price: 118000 },
      { id: 'rb-1000', name: '1000 Robux', price: 145000 },
      { id: 'rb-1700', name: '1700 Robux', price: 240000 },
      { id: 'rb-2000', name: '2000 Robux', price: 280000 },
      { id: 'rb-4500', name: '4500 Robux', price: 620000 },
      { id: 'rb-10000', name: '10000 Robux', price: 1350000 },
    ],
  },
  {
    slug: 'mobile-legends',
    name: 'Mobile Legends',
    subtitle: 'Diamonds',
    iconLokal: 'img/mlbb.png',
    fallbackIcon: svgEmblem('mlbb', '#1d4ed8', '#facc15', 'MLBB', 'ML'),
    description: 'Isi Diamond MLBB menggunakan User ID dan Zone ID. Pastikan keduanya sudah benar sebelum konfirmasi ke Admin.',
    needRoblox: false,
    needPlayerId: true,
    needZoneId: true,
    products: [
      { id: 'ml-5', name: '5 Diamond', price: 3000 },
      { id: 'ml-12', name: '12 Diamond', price: 6000 },
      { id: 'ml-19', name: '19 Diamond', price: 9000 },
      { id: 'ml-28', name: '28 Diamond', price: 13000 },
      { id: 'ml-36', name: '36 Diamond', price: 16000 },
      { id: 'ml-50', name: '50 Diamond', price: 22000 },
      { id: 'ml-86', name: '86 Diamond', price: 37000 },
      { id: 'ml-172', name: '172 Diamond', price: 72000 },
      { id: 'ml-257', name: '257 Diamond', price: 105000 },
      { id: 'ml-355', name: '355 Diamond', price: 145000 },
      { id: 'ml-720', name: '720 Diamond', price: 285000 },
      { id: 'ml-1000', name: '1000 Diamond', price: 395000 },
    ],
  },
  {
    slug: 'free-fire',
    name: 'Free Fire',
    subtitle: 'Diamonds',
    iconLokal: 'img/freefire.png',
    fallbackIcon: svgEmblem('ff', '#9a3412', '#ffedd5', 'FREE FIRE', 'FF'),
    description: 'Top-Up Diamond Free Fire diproses manual memakai User ID. Cek kembali ID akun sebelum mengirim pesanan.',
    needRoblox: false,
    needPlayerId: true,
    needZoneId: false,
    products: [
      { id: 'ff-5', name: '5 Diamond', price: 2000 },
      { id: 'ff-10', name: '10 Diamond', price: 3500 },
      { id: 'ff-20', name: '20 Diamond', price: 6500 },
      { id: 'ff-50', name: '50 Diamond', price: 15000 },
      { id: 'ff-70', name: '70 Diamond', price: 20000 },
      { id: 'ff-100', name: '100 Diamond', price: 28000 },
      { id: 'ff-140', name: '140 Diamond', price: 39000 },
      { id: 'ff-355', name: '355 Diamond', price: 95000 },
      { id: 'ff-720', name: '720 Diamond', price: 190000 },
      { id: 'ff-1080', name: '1080 Diamond', price: 280000 },
      { id: 'ff-1450', name: '1450 Diamond', price: 375000 },
    ],
  },
  {
    slug: 'pubg-mobile',
    name: 'PUBG Mobile',
    subtitle: 'Unknown Cash (UC)',
    iconLokal: 'img/pubg.png',
    fallbackIcon: svgEmblem('pubg', '#713f12', '#fde047', 'PUBG', 'UC'),
    description: 'Top-Up UC PUBG Mobile diproses manual berdasarkan Character ID / User ID.',
    needRoblox: false,
    needPlayerId: true,
    needZoneId: false,
    products: [
      { id: 'pubg-30', name: '30 UC', price: 7000 },
      { id: 'pubg-60', name: '60 UC', price: 13000 },
      { id: 'pubg-120', name: '120 UC', price: 25000 },
      { id: 'pubg-180', name: '180 UC', price: 36000 },
      { id: 'pubg-300', name: '300 UC', price: 59000 },
      { id: 'pubg-400', name: '400 UC', price: 78000 },
      { id: 'pubg-600', name: '600 UC', price: 115000 },
      { id: 'pubg-1200', name: '1200 UC', price: 225000 },
      { id: 'pubg-1800', name: '1800 UC', price: 335000 },
      { id: 'pubg-3850', name: '3850 UC', price: 680000 },
      { id: 'pubg-8100', name: '8100 UC', price: 1350000 },
    ],
  },
];