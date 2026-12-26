import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Initial seed blogs
const initialBlogs = [
  {
    id: 'blog-1',
    slug: 'top-10-hidden-gems-and-waterfalls-of-odisha',
    title: 'Top 10 Hidden Gems & Waterfalls of Odisha You Must Visit',
    excerpt: 'From the sub-zero coffee hills of Daringbadi to the monumental Barehipani cascade in Similipal, explore Odisha’s most breathtaking secret nature retreats.',
    coverImage: '/images/pkg-daringbadi.jpg',
    category: 'Nature & Hills',
    tags: ['Daringbadi', 'Similipal', 'Waterfalls', 'Eastern Ghats'],
    author: 'Priya Rath (Local Travel Expert)',
    publishedAt: '2026-11-18',
    status: 'published',
    views: 482,
    content: `
### Discovering the Untouched Splendors of Odisha

When people think of Odisha, the sacred grand temple of Lord Jagannath in Puri and the architectural wonder of the Konark Sun Temple are usually the first to come to mind. But beyond these celebrated heritage icons lies an astonishing realm of mist-shrouded mountain valleys, roaring tiered waterfalls, and untouched pine forests.

#### 1. Daringbadi - The Kashmir of Odisha
Perched at an elevation of 3,000 feet in the Kandhamal district, Daringbadi is the only place in Odisha that experiences sub-zero winter temperatures and morning frost. Stroll through fragrant organic Arabica coffee and black pepper plantations, and visit Midubanda Waterfall nestled deep inside the mountain woods.

#### 2. Barehipani Waterfall in Similipal
Plunging from a height of 1,308 feet over two monumental tiers of metamorphic rock, Barehipani is India’s second-highest waterfall. Located inside the core biosphere of Similipal National Park, reaching the viewpoint offers thrilling sightings of wild elephants, spotted deer, and hornbills.

#### 3. Mandasaru Silent Valley Gorge
Hailed as the "Grand Canyon of Odisha", Mandasaru is a dramatic subtropical gorge enclosed by steep cliff faces. A wooden watchtower and hanging suspension bridge allow travelers to gaze over endless cloud-draped rainforest canopies.

#### 4. Duduma Waterfall & Machhkund Canyon
In the tribal highlands of Koraput, the Machhkund River thunders down a 574-foot vertical drop. The surrounding weekly haats (tribal markets) provide a rare window into the indigenous lifestyle of the Bonda and Gadaba communities.
    `
  },
  {
    id: 'blog-2',
    slug: 'ultimate-guide-puri-jagannath-rath-yatra',
    title: 'The Ultimate Guide to Puri Rath Yatra: Chariots, Rituals & Travel Tips',
    excerpt: 'Everything you need to know about witnessing the world-famous annual chariot festival of Lord Jagannath, Balabhadra, and Devi Subhadra in Puri.',
    coverImage: 'https://images.unsplash.com/photo-1598890777032-bde835ba27c2?auto=format&fit=crop&w=1200&q=80',
    category: 'Spiritual & Heritage',
    tags: ['Puri', 'Rath Yatra', 'Lord Jagannath', 'Char Dham'],
    author: 'Pandit S. C. Mohapatra',
    publishedAt: '2026-11-12',
    status: 'published',
    views: 890,
    content: `
### The World's Grandest Chariot Festival

Every year during the monsoon month of Ashadha (June/July), the coastal holy city of Puri comes alive with the divine spectacle of Rath Yatra. Unlike other Hindu shrines where deities remain inside the sanctum sanctorum, Lord Jagannath, along with elder brother Balabhadra and sister Subhadra, steps out onto the Grand Road (Badadanda) to grant darshan to every devotee regardless of caste, creed, or nationality.

#### The Three Colossal Chariots
Each deity rides a uniquely crafted wooden chariot constructed anew each year without a single iron nail:
- **Nandighosa (Lord Jagannath)**: 45 feet high, 16 massive wheels, draped in red and yellow cloth.
- **Taladhwaja (Lord Balabhadra)**: 44 feet high, 14 wheels, draped in red and blue-green cloth.
- **Darpadalana (Devi Subhadra)**: 43 feet high, 12 wheels, draped in red and black cloth.

#### Key Rituals to Experience
1. **Snana Yatra**: The sacred bathing ceremony on the full moon day preceding Rath Yatra.
2. **Pahandi Bije**: The rhythmic, swaying procession bringing the deities down the temple steps to the chariots.
3. **Chhera Panhara**: The royal ceremonial sweeping of the chariot platforms with a gold broom by the Gajapati Maharaja of Puri.
4. **Bahuda Yatra**: The return chariot journey 9 days later.

#### Essential Tips for Travelers
- Book hotel rooms and reserved rooftop viewing galleries at least 3-4 months in advance.
- Wear lightweight cotton clothing and keep electrolyte water handy.
- Opt for our VIP escorted Panda assistance packages for hassle-free darshan.
    `
  },
  {
    id: 'blog-3',
    slug: 'chilika-lake-birdwatchers-paradise-and-dolphin-cruise',
    title: 'Chilika Lake & Mangalajodi: A Birdwatcher’s Dream & Dolphin Haven',
    excerpt: 'Explore Asia’s largest coastal lagoon where rare Irrawaddy dolphins leap and 1.5 million migratory waterfowl flock from Siberia every winter.',
    coverImage: '/images/hero-chilika-lake-lagoon.jpg',
    category: 'Wildlife & Safari',
    tags: ['Chilika', 'Dolphins', 'Mangalajodi', 'Birdwatching'],
    author: 'Debasish Panda (Naturalist)',
    publishedAt: '2026-11-05',
    status: 'published',
    views: 630,
    content: `
### Asia's Premier Wetland Biosphere

Spread over 1,100 square kilometers across Puri, Khurda, and Ganjam districts, Chilika Lake is a designated Ramsar Wetland of International Importance. Its unique brackish ecosystem—fed by 52 rivers and streams and connected to the Bay of Bengal—supports an extraordinary biodiversity found nowhere else in India.

#### Irrawaddy Dolphin Watching at Satapada
Satapada, located 50 km from Puri, is the prime spot for viewing the rare and endangered Irrawaddy dolphin (Orcaella brevirostris). Boarding an authorized motorized catamaran boat, visitors can watch dolphins breaching in the deep channels near Rajhans Island.

#### The Magic of Mangalajodi in Winter
From November through March, the freshwater marshes of Mangalajodi turn into a breathtaking symphony of wings and birdsong. Over 160 species of migratory birds—including Northern Pintails, Purple Swamphens, Garganeys, and Eurasian Wigeons—fly across the Himalayas to winter in Chilika's calm shallows.
    `
  },
  {
    id: 'blog-4',
    slug: 'golden-triangle-delhi-agra-jaipur-budget-and-guide',
    title: 'The Classic Golden Triangle Tour: Delhi, Agra & Jaipur Planning Guide',
    excerpt: 'A comprehensive travel blueprint covering the Taj Mahal at sunrise, Jaipur’s hilltop forts, Delhi’s historic monuments, and private chauffeur options.',
    coverImage: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80',
    category: 'Travel Guide',
    tags: ['Golden Triangle', 'Taj Mahal', 'Jaipur', 'Delhi'],
    author: 'Rajiv Sharma (Tour Director)',
    publishedAt: '2026-10-28',
    status: 'published',
    views: 1120,
    content: `
### India's Most Iconic Holiday Circuit

For first-time visitors and family travelers seeking to experience royal palaces, Mughal architecture, and lively bazaars, the Golden Triangle connecting Delhi, Agra, and Jaipur remains unmatched.

#### 5-Day Ideal Itinerary Breakdown
- **Day 1**: Arrival in Delhi. Visit India Gate, Qutub Minar, and drive past Red Fort.
- **Day 2**: Drive via Yamuna Expressway to Agra. Sunset at the red sandstone Agra Fort.
- **Day 3**: Sunrise at the Taj Mahal. Drive to Jaipur with a stop at Fatehpur Sikri.
- **Day 4**: Amber Fort elephant/jeep ride, Hawa Mahal photo stop, and City Palace.
- **Day 5**: Return drive to Delhi for departure.
    `
  }
];

// Initial gallery items
const initialGallery = [
  {
    id: 'gal-1',
    title: 'Konark Sun Temple UNESCO Chariot Wheel',
    url: '/images/hero-konark-golden-temple.jpg',
    category: 'Temples',
    tag: 'UNESCO Monument',
    caption: '13th-century stone carvings representing the 24 wheels of the cosmic solar chariot.'
  },
  {
    id: 'gal-2',
    title: 'Puri Golden Sand Beach Blue Flag Coast',
    url: '/images/hero-puri-golden-beach.jpg',
    category: 'Beaches',
    tag: 'Coastal Bliss',
    caption: 'Pristine Blue Flag certified golden sand beach on the Bay of Bengal.'
  },
  {
    id: 'gal-3',
    title: 'Irrawaddy Dolphins in Chilika Lake',
    url: '/images/hero-chilika-lake-lagoon.jpg',
    category: 'Wildlife',
    tag: 'Wildlife Cruise',
    caption: 'Rare endangered Irrawaddy dolphins surfacing in the tranquil waters of Satapada.'
  },
  {
    id: 'gal-4',
    title: 'Misty Pine Forest Walk in Daringbadi',
    url: '/images/pkg-daringbadi.jpg',
    category: 'Hills',
    tag: 'Hill Station',
    caption: 'Scenic highland pine trails and coffee plantations in Odisha’s winter retreat.'
  },
  {
    id: 'gal-5',
    title: 'Bhitarkanika Mangrove Delta Creeks',
    url: '/images/pkg-bhitarkanika-aerial.jpg',
    category: 'Wildlife',
    tag: 'Mangroves',
    caption: 'India’s second largest mangrove wetland network traversed by private safari boats.'
  },
  {
    id: 'gal-6',
    title: 'Shri Ram Janmabhoomi Mandir Ayodhya',
    url: '/images/pkg-ayodhya-rammandir.jpg',
    category: 'Temples',
    tag: 'Sacred India',
    caption: 'Magnificent pink sandstone temple complex dedicated to Lord Rama in Ayodhya.'
  },
  {
    id: 'gal-7',
    title: 'Dal Lake Shikara Boat in Kashmir Valley',
    url: '/images/pkg-kashmir.jpg',
    category: 'Hills',
    tag: 'Himalayas',
    caption: 'Peaceful Shikara boat ride against snow-clad mountain peaks in Srinagar.'
  },
  {
    id: 'gal-8',
    title: 'Puri Jagannath Temple & Family Pilgrimage',
    url: '/images/pkg-odisha-family.jpg',
    category: 'Culture',
    tag: 'Heritage',
    caption: 'Spiritual family tour at the world-famous Lord Jagannath Dham Puri.'
  }
];

// Initial bookings sample
const initialBookings = [
  {
    id: 'ODT-2026-8491',
    source: 'Hero Quick Enquiry',
    destination: 'Puri, Konark & Bhubaneswar (Golden Triangle)',
    travelDate: '2026-12-05',
    travellers: 4,
    guestName: 'Anand Verma',
    guestPhone: '+91 98765 43210',
    guestEmail: 'anand.verma@example.com',
    packageSlug: 'puri-konark-bhubaneswar-golden-triangle',
    packageTitle: 'Puri · Konark · Bhubaneswar Golden Triangle',
    estimatedCost: 47996,
    status: 'new',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    notes: 'Requested VIP Darshan at Jagannath Temple and sea-facing hotel in Puri.'
  },
  {
    id: 'ODT-2026-8490',
    source: 'Package Booking Page',
    destination: 'Daringbadi, Kandhamal',
    travelDate: '2026-12-18',
    travellers: 2,
    guestName: 'Dr. Debabrata Mishra',
    guestPhone: '+91 94370 11223',
    guestEmail: 'dmishra@example.com',
    packageSlug: 'daringbadi-kashmir-of-odisha',
    packageTitle: 'Daringbadi - Kashmir of Odisha Hill Retreat',
    estimatedCost: 18998,
    status: 'contacted',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    notes: 'Contacted on WhatsApp. Shared 3-day itinerary and quote. Awaiting flight confirmation.'
  },
  {
    id: 'ODT-2026-8488',
    source: 'Hero Quick Enquiry',
    destination: 'Chilika, Satapada',
    travelDate: '2026-11-30',
    travellers: 3,
    guestName: 'Sunita & Ramesh Patra',
    guestPhone: '+91 99370 88776',
    guestEmail: 'sunita.patra@gmail.com',
    packageSlug: 'chilika-lake-satapada-dolphin-cruise',
    packageTitle: 'Chilika Lake & Satapada Dolphin Cruise',
    estimatedCost: 19497,
    status: 'confirmed',
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    notes: 'Confirmed! 25% advance received via UPI. Swift Dzire and driver Manoranjan assigned.'
  }
];

// Initial contacts sample
const initialContacts = [
  {
    id: 'cnt-1',
    name: 'Manoj Tripathy',
    email: 'manoj.tripathy@yahoo.com',
    phone: '+91 98610 99881',
    subject: 'Corporate Tour for 25 people in January',
    message: 'We are planning a 4-day corporate outing from Kolkata to Puri and Chilika. Need AC Tempo Travellers, 4-star hotel conference setup, and sightseeing.',
    status: 'replied',
    createdAt: new Date(Date.now() - 3600000 * 18).toISOString()
  },
  {
    id: 'cnt-2',
    name: 'Ritu Agarwal',
    email: 'ritu.agarwal@outlook.com',
    phone: '+91 97780 44556',
    subject: 'Senior Citizen VIP Pilgrimage Puri',
    message: 'Need wheelchair assistance and temple panda for my elderly parents for Jagannath Temple Darshan on 15th December.',
    status: 'new',
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString()
  }
];

const dbFile = process.env.DB_PATH || path.join(__dirname, 'db.json');
const backupFile = path.join(__dirname, 'db.backup.json');
const backupDir = path.join(__dirname, 'backups');

// Ensure backups directory exists
if (!fs.existsSync(backupDir)) {
  try { fs.mkdirSync(backupDir, { recursive: true }); } catch (_) {}
}

// Load or initialize DB with automatic resilience, backup recovery, and persistence
export function getDb() {
  let db = null;

  // 1. Try reading the primary database file
  if (fs.existsSync(dbFile)) {
    try {
      const content = fs.readFileSync(dbFile, 'utf8');
      if (content && content.trim().length > 10) {
        db = JSON.parse(content);
      }
    } catch (err) {
      console.error('⚠️ Warning: db.json was unreadable or corrupted:', err.message);
    }
  }

  // 2. If primary dbFile was missing or corrupted, attempt recovery from db.backup.json
  if (!db && fs.existsSync(backupFile)) {
    try {
      console.log('🔄 Attempting recovery from db.backup.json...');
      const backupContent = fs.readFileSync(backupFile, 'utf8');
      if (backupContent && backupContent.trim().length > 10) {
        db = JSON.parse(backupContent);
        // Resave restored content to primary file
        fs.writeFileSync(dbFile, JSON.stringify(db, null, 2), 'utf8');
        console.log('✅ Successfully recovered database from backup!');
      }
    } catch (bErr) {
      console.error('Failed to recover from backup:', bErr.message);
    }
  }

  // 3. Fallback to initial seed if no database exists anywhere
  if (!db) {
    db = {
      bookings: initialBookings,
      blogs: initialBlogs,
      gallery: initialGallery,
      packages: [],
      contacts: initialContacts,
      admin: {
        id: 'admin-1',
        username: process.env.ADMIN_USER || 'odt_manager',
        email: 'ourdreamtrip1@gmail.com',
        passwordHash: process.env.ADMIN_PASS || 'Odishatrip@2026#Secure',
        name: 'Our Dream Trip Administrator',
        role: 'superadmin'
      }
    };
    try {
      fs.writeFileSync(dbFile, JSON.stringify(db, null, 2), 'utf8');
      fs.writeFileSync(backupFile, JSON.stringify(db, null, 2), 'utf8');
    } catch (wErr) {
      console.error('Error writing initial db:', wErr);
    }
    return db;
  }

  // 4. Ensure all collections exist
  if (!Array.isArray(db.bookings)) db.bookings = [];
  if (!Array.isArray(db.blogs)) db.blogs = [];
  if (!Array.isArray(db.gallery)) db.gallery = [];
  if (!Array.isArray(db.packages)) db.packages = [];

  // Upgrade legacy stock/off-topic package photos to verified real Odisha photos (never overwrites /uploads/ custom photos)
  const REAL_PKG_MEDIA = {
    'puri-konark-bhubaneswar-golden-triangle': {
      img: '/images/real/puri-jagannath-temple-real.jpg',
      gallery: [
        '/images/real/puri-jagannath-temple-real.jpg',
        '/images/real/bhubaneswar-dhauli-stupa-real.jpg',
        '/images/real/bhubaneswar-lingaraj-temple-real.jpg',
        '/images/real/puri-golden-beach-sunset-real.jpg',
        '/images/real/bhubaneswar-mukteswar-temple-real.jpg',
        '/images/real/puri-temple-golden-gate-real.jpg',
        '/images/real/pipili-applique-crafts-real.jpg',
        '/images/real/bhubaneswar-rajarani-temple-real.jpg',
        '/images/real/puri-golden-beach-cabanas-real.jpg',
        '/images/real/puri-sea-mouth-boating-real.jpg'
      ]
    },
    'chilika-lake-satapada-dolphin-cruise': {
      img: '/images/real/chilika-irrawaddy-dolphins-real.jpg',
      gallery: [
        '/images/real/chilika-irrawaddy-dolphins-real.jpg',
        '/images/real/chilika-sunset-boat-cruise-real.jpg',
        '/images/real/chilika-kalijai-island-seagulls-real.jpg',
        '/images/real/chilika-migratory-birds-real.jpg',
        '/images/real/chilika-boat-safari-real.jpg',
        '/images/real/chilika-satapada-boats-real.jpg',
        '/images/real/chilika-kalijai-temple-real.jpg',
        '/images/real/chilika-satapada-viewpoint-real.jpg',
        '/images/real/chilika-dolphin-surface-real.jpg',
        '/images/real/chilika-seagulls-flock-real.jpg'
      ]
    },
    'daringbadi-kashmir-of-odisha': {
      img: '/images/real/daringbadi-pine-mist-road-real.jpg',
      gallery: [
        '/images/real/daringbadi-pine-mist-road-real.jpg',
        '/images/real/daringbadi-midubanda-waterfall-real.jpg',
        '/images/real/daringbadi-valley-gorge-real.jpg',
        '/images/pkg-daringbadi.jpg'
      ]
    },
    'bhitarkanika-mangroves-crocodile-safari': {
      img: '/images/pkg-bhitarkanika-aerial.jpg',
      gallery: [
        '/images/pkg-bhitarkanika-aerial.jpg',
        '/images/real/bhitarkanika-national-park-gate-real.jpg',
        '/images/real/bhitarkanika-crocodile-board-real.jpg'
      ]
    },
    'similipal-national-park-tiger-reserve': {
      img: '/images/real/similipal-gaur-deer-safari-real.jpg',
      gallery: [
        '/images/real/similipal-gaur-deer-safari-real.jpg',
        '/images/real/similipal-barehipani-waterfall-real.jpg',
        '/images/real/similipal-welcome-arch-real.jpg'
      ]
    },
    'grand-odisha-heritage-spiritual-circuit': {
      img: '/images/real/bhubaneswar-lingaraj-temple-real.jpg',
      gallery: [
        '/images/real/bhubaneswar-lingaraj-temple-real.jpg',
        '/images/real/nandankanan-ropeway-real.jpg',
        '/images/real/puri-golden-beach-cabanas-real.jpg',
        '/images/real/odisha-temple-shikhar-real.jpg'
      ]
    },
    'koraput-deomali-tribal-heartland': {
      img: '/images/real/koraput-duduma-waterfall-real.jpg',
      gallery: [
        '/images/real/koraput-duduma-waterfall-real.jpg',
        '/images/real/koraput-deomali-night-camp-real.jpg',
        '/images/real/daringbadi-valley-gorge-real.jpg'
      ]
    },
    'complete-odisha-odyssey-coast-to-hills': {
      img: '/images/real/bhubaneswar-dhauli-stupa-real.jpg',
      gallery: [
        '/images/real/bhubaneswar-dhauli-stupa-real.jpg',
        '/images/real/daringbadi-pine-mist-road-real.jpg',
        '/images/real/chilika-sunset-boat-cruise-real.jpg',
        '/images/real/puri-jagannath-temple-real.jpg'
      ]
    },
    'puri-rath-yatra-special-darshan': {
      img: '/images/real/puri-rath-yatra-chariot-real.jpg',
      gallery: [
        '/images/real/puri-rath-yatra-chariot-real.jpg',
        '/images/real/puri-jagannath-rangoli-courtyard-real.jpg',
        '/images/real/puri-jagannath-blue-sky-real.jpg',
        '/images/real/puri-golden-beach-sunset-real.jpg'
      ]
    }
  };
  let migratedPhotos = false;
  db.packages.forEach(pkg => {
    const target = REAL_PKG_MEDIA[pkg?.slug];
    if (!target) return;
    const isLegacyImg = !pkg.img || (!pkg.img.startsWith('/uploads/') && !pkg.img.startsWith('/images/real/') && pkg.img !== target.img);
    if (isLegacyImg) {
      pkg.img = target.img;
      pkg.gallery = target.gallery;
      pkg.galleryDetails = target.gallery.map((url, idx) => ({
        url,
        title: pkg.title || 'Odisha Highlight',
        caption: `${pkg.title || 'Odisha Tour'} — Real Destination Photo #${idx + 1}`,
        tag: 'Real Photo'
      }));
      migratedPhotos = true;
    }
  });
  if (migratedPhotos) {
    try { fs.writeFileSync(dbFile, JSON.stringify(db, null, 2), 'utf8'); } catch {}
  }
  if (!Array.isArray(db.contacts)) db.contacts = [];
  if (!Array.isArray(db.leads)) db.leads = [];
  if (!Array.isArray(db.quotations)) db.quotations = [];
  if (!Array.isArray(db.vehicles)) {
    db.vehicles = [
      { id: 'veh-1', name: 'Maruti Suzuki Swift Dzire AC', category: 'Sedan', capacity: '4+1', ratePerKm: 12, baseFare: 1800, regNumber: 'OD-02-BT-4120', status: 'available' },
      { id: 'veh-2', name: 'Maruti Suzuki Ertiga AC', category: 'MUV', capacity: '6+1', ratePerKm: 15, baseFare: 2400, regNumber: 'OD-02-CK-7845', status: 'available' },
      { id: 'veh-3', name: 'Toyota Innova Crysta AC', category: 'Premium SUV', capacity: '7+1', ratePerKm: 19, baseFare: 3200, regNumber: 'OD-02-DM-9012', status: 'available' },
      { id: 'veh-4', name: 'Toyota Fortuner 4x4 VIP', category: 'Luxury SUV', capacity: '6+1', ratePerKm: 34, baseFare: 5500, regNumber: 'OD-02-VIP-0077', status: 'available' },
      { id: 'veh-5', name: 'Force Tempo Traveller AC', category: 'Tempo Traveller', capacity: '12+1', ratePerKm: 26, baseFare: 4200, regNumber: 'OD-02-TT-3318', status: 'available' },
      { id: 'veh-6', name: 'Force Urbania Luxury Van', category: 'Luxury Coach', capacity: '17+1', ratePerKm: 36, baseFare: 6200, regNumber: 'OD-02-UR-8877', status: 'available' },
      { id: 'veh-7', name: 'Volvo / BharatBenz AC Coach', category: 'Bus / Coach', capacity: '40+1', ratePerKm: 55, baseFare: 12500, regNumber: 'OD-02-VB-5501', status: 'available' }
    ];
  }
  if (!Array.isArray(db.drivers)) {
    db.drivers = [
      { id: 'drv-1', name: 'Bikash Chandra Nayak', phone: '+91 94370 11223', licenseNo: 'OD02-20160045123', experience: '10 Years', assignedVehicle: 'Toyota Innova Crysta AC', status: 'available' },
      { id: 'drv-2', name: 'Suresh Kumar Behera', phone: '+91 98610 44556', licenseNo: 'OD02-20180078910', experience: '8 Years', assignedVehicle: 'Maruti Suzuki Swift Dzire AC', status: 'available' },
      { id: 'drv-3', name: 'Prakash Mohanty', phone: '+91 99371 77889', licenseNo: 'OD02-20150032198', experience: '12 Years', assignedVehicle: 'Force Urbania Luxury Van', status: 'on_trip' }
    ];
  }
  if (!Array.isArray(db.hotels)) {
    db.hotels = [
      { id: 'htl-1', name: 'Mayfair Heritage Puri', city: 'Puri', stars: 4, roomType: 'Deluxe Sea-View', mealPlan: 'CP (Breakfast)', b2bRate: 4800, rackRate: 6500, phone: '+91 6752 227800', status: 'active' },
      { id: 'htl-2', name: 'Swosti Grand Bhubaneswar', city: 'Bhubaneswar', stars: 4, roomType: 'Executive Room', mealPlan: 'CP (Breakfast)', b2bRate: 3600, rackRate: 5200, phone: '+91 674 2535771', status: 'active' },
      { id: 'htl-3', name: 'Lotus Eco Resort Konark', city: 'Konark', stars: 3, roomType: 'Eco Cottage', mealPlan: 'MAP (Breakfast + Dinner)', b2bRate: 4200, rackRate: 5800, phone: '+91 6758 236888', status: 'active' },
      { id: 'htl-4', name: 'Deers Eco Home Daringbadi', city: 'Daringbadi', stars: 3, roomType: 'Pine Valley Suite', mealPlan: 'MAP (Breakfast + Dinner)', b2bRate: 2800, rackRate: 3900, phone: '+91 94370 55443', status: 'active' }
    ];
  }
  if (!Array.isArray(db.offers)) {
    db.offers = [
      { id: 'ofr-1', title: 'Early Bird Odisha Golden Triangle', code: 'ODISHA500', discountType: 'flat', discountValue: 500, minOrder: 8000, validUntil: '2027-03-31', active: true },
      { id: 'ofr-2', title: 'Family Group Holiday Saver', code: 'FAMILY10', discountType: 'percent', discountValue: 10, minOrder: 20000, validUntil: '2027-03-31', active: true }
    ];
  }
  if (!Array.isArray(db.pricing)) {
    db.pricing = [
      { id: 'prc-1', route: 'Bhubaneswar Airport → Puri Hotel (Drop)', vehicleType: 'Sedan (Dzire)', distanceKm: 65, oneWayRate: 1600, roundTripRate: 2600, driverBatta: 300, notes: 'Includes toll & parking' },
      { id: 'prc-2', route: 'Puri – Konark – Puri Sightseeing (Full Day)', vehicleType: 'Innova Crysta', distanceKm: 110, oneWayRate: 2800, roundTripRate: 3400, driverBatta: 400, notes: '8 hrs / 110 km limit' },
      { id: 'prc-3', route: 'Bhubaneswar – Chilika Satapada – Puri', vehicleType: 'Ertiga AC', distanceKm: 160, oneWayRate: 3200, roundTripRate: 3800, driverBatta: 350, notes: 'Boating extra at actuals' }
    ];
  }
  if (!Array.isArray(db.locations)) {
    db.locations = [
      { id: 'loc-1', name: 'Puri Jagannath Dham', district: 'Puri', state: 'Odisha', category: 'Spiritual & Beach', distanceFromBbsr: '60 km' },
      { id: 'loc-2', name: 'Konark Sun Temple', district: 'Puri', state: 'Odisha', category: 'UNESCO Heritage', distanceFromBbsr: '65 km' },
      { id: 'loc-3', name: 'Chilika Lake (Satapada)', district: 'Puri', state: 'Odisha', category: 'Lagoon & Dolphins', distanceFromBbsr: '105 km' },
      { id: 'loc-4', name: 'Daringbadi Hill Station', district: 'Kandhamal', state: 'Odisha', category: 'Hills & Pine Forests', distanceFromBbsr: '250 km' }
    ];
  }
  if (!Array.isArray(db.users)) {
    db.users = [
      { id: 'usr-1', name: 'Our Dream Trip Super Admin', username: 'odt_manager', email: 'ourdreamtrip1@gmail.com', phone: '+91 77900 08877', role: 'admin', status: 'active', createdAt: '2026-01-01T00:00:00.000Z' }
    ];
  }
  if (!Array.isArray(db.quotationPresets)) db.quotationPresets = [];
  if (!Array.isArray(db.quotationHotelPresets)) db.quotationHotelPresets = [];
  if (!db.admin) {
    db.admin = {
      id: 'admin-1',
      username: process.env.ADMIN_USER || 'odt_manager',
      email: 'ourdreamtrip1@gmail.com',
      passwordHash: process.env.ADMIN_PASS || 'Odishatrip@2026#Secure',
      name: 'Our Dream Trip Administrator',
      role: 'superadmin'
    };
  }

  return db;
}

// Save DB with dual redundancy: primary file + rolling backup + daily snapshot
export function saveDb(data) {
  try {
    const serialized = JSON.stringify(data, null, 2);
    // Write primary file
    fs.writeFileSync(dbFile, serialized, 'utf8');

    // Dual redundancy: update local backup
    fs.writeFileSync(backupFile, serialized, 'utf8');

    // Daily snapshot (once per day)
    try {
      const today = new Date().toISOString().split('T')[0];
      const dailyBackupPath = path.join(backupDir, `db-${today}.json`);
      if (!fs.existsSync(dailyBackupPath)) {
        fs.writeFileSync(dailyBackupPath, serialized, 'utf8');
      }
    } catch (_) {}

    return true;
  } catch (err) {
    console.error('Error saving db.json:', err);
    return false;
  }
}
