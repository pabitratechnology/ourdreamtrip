export interface Attraction {
  name: string;
  description: string;
  image?: string;
}

export interface Cuisine {
  name: string;
  description: string;
}

export interface Destination {
  id: string;
  title: string;
  subtitle: string;
  heroImage: string;
  history: string;
  category: 'City' | 'Heritage' | 'Nature' | 'Pilgrimage' | 'Beach';
  region: 'Coastal' | 'Western' | 'Central' | 'Northern' | 'Southern';
  attractions: Attraction[];
  cuisine: Cuisine[];
  bestTime: string;
  howToReach: {
    air: string;
    train: string;
    road: string;
  };
  gallery?: string[];
  localTips?: string[];
}

export const destinationsData: Record<string, Destination> = {
  bhubaneswar: {
    id: 'bhubaneswar',
    title: "Bhubaneswar: The Temple City",
    subtitle: "The capital city of Odisha, known for its ancient temples and modern infrastructure.",
    heroImage: "/img_788837012.jpg",
    history: "Bhubaneswar has a history spanning over 2,000 years. It was the ancient capital of the Kalinga Empire. Today, it is a bustling metropolis that seamlessly blends its rich architectural heritage with modern urban development.",
    category: 'City',
    region: 'Coastal',
    bestTime: 'October to March',
    howToReach: {
      air: "Biju Patnaik International Airport connects to major Indian cities.",
      train: "Bhubaneswar Railway Station is a major railhead on the East Coast Railway.",
      road: "Well connected by NH16 to Kolkata, Chennai, and other major cities."
    },
    gallery: [
      "/img_788837012.jpg",
      "/img_1276912281.jpg",
      "/img_740914748.jpg",
      "/img_131035159.jpg"
    ],
    localTips: [
      "Visit temples early in the morning to avoid crowds and heat.",
      "Try the street food at Sahid Nagar and Unit-4 market.",
      "Use the 'Mo Bus' service for affordable and convenient city travel."
    ],
    attractions: [
      { name: "Lingaraj Temple", description: "An 11th-century architectural marvel dedicated to Lord Shiva.", image: "/img_788837012.jpg" },
      { name: "Udayagiri & Khandagiri Caves", description: "Ancient rock-cut caves of Jain heritage.", image: "/hero image.png" },
      { name: "Nandankanan Zoological Park", description: "Famous for its white tiger safari and botanical garden." }
    ],
    cuisine: [
      { name: "Pakhala Bhata", description: "Fermented rice dish served with fried fish or vegetables." },
      { name: "Chhena Poda", description: "A classic Odia dessert made of baked cottage cheese." },
      { name: "Dahibara Aloodum", description: "A popular street food combining lentil dumplings with spicy potato curry." }
    ]
  },
  puri: {
    id: 'puri',
    title: "Puri: The Spiritual Capital",
    subtitle: "Home to the legendary Lord Jagannath Temple and the pristine Golden Beach.",
    heroImage: "/img_740914748.jpg",
    history: "Puri is one of the original Char Dham pilgrimage sites for Hindus. The city revolves around the 12th-century Jagannath Temple built by King Anantavarman Chodaganga Deva.",
    category: 'Pilgrimage',
    region: 'Coastal',
    bestTime: 'July (Rath Yatra) or October to March',
    howToReach: {
      air: "Nearest airport is Bhubaneswar (60 km).",
      train: "Puri Railway Station is the terminus for many express trains.",
      road: "Connected to Bhubaneswar via the scenic Marine Drive and NH316."
    },
    gallery: [
      "/hero image.png",
      "/hero image.png",
      "/img_131035159.jpg"
    ],
    localTips: [
      "Don't miss the evening Aarti at the beach.",
      "Hire a local guide to understand the temple's history.",
      "Try the Abadha (Mahaprasad) inside the temple complex."
    ],
    attractions: [
      { name: "Jagannath Temple", description: "The sacred abode of Lord Jagannath, famous for the annual Rath Yatra." },
      { name: "Golden Beach", description: "A Blue Flag certified beach perfect for surfing and relaxation." },
      { name: "Raghurajpur", description: "A heritage crafts village famous for Pattachitra art." }
    ],
    cuisine: [
      { name: "Mahaprasad", description: "The sacred food offered to Lord Jagannath, comprising 56 items." },
      { name: "Khaja", description: "A crispy, layered sweet pastry." },
      { name: "Chhena Jhili", description: "Fried cottage cheese dumplings soaked in syrup." }
    ]
  },
  konark: {
    id: 'konark',
    title: "Konark: The Sun Temple",
    subtitle: "A UNESCO World Heritage site and a masterpiece of ancient Indian architecture.",
    heroImage: "/img_131035159.jpg",
    history: "Built in the 13th century by King Narasimhadeva I, the Konark Sun Temple is designed as a colossal chariot for the Sun God, Surya. It is a pinnacle of Kalinga architecture.",
    category: 'Heritage',
    region: 'Coastal',
    bestTime: 'September to March',
    howToReach: {
      air: "Nearest airport is Bhubaneswar (65 km).",
      train: "Nearest major station is Puri (35 km).",
      road: "Accessible via the scenic Puri-Konark Marine Drive."
    },
    gallery: [
      "/hero image.png",
      "/img_788837012.jpg"
    ],
    localTips: [
      "Visit during the Konark Dance Festival in December.",
      "The light and sound show in the evening is a must-watch.",
      "Carry a hat and water as it can get quite hot during the day."
    ],
    attractions: [
      { name: "Sun Temple", description: "The iconic chariot-shaped temple with intricate stone carvings." },
      { name: "Chandrabhaga Beach", description: "A pristine beach known for its beautiful sunrise views." },
      { name: "ASI Museum", description: "Houses fallen sculptures and architectural fragments from the temple." }
    ],
    cuisine: [
      { name: "Seafood", description: "Fresh catches from the Bay of Bengal, prepared in local styles." },
      { name: "Dalma", description: "A nutritious lentil and vegetable dish." }
    ]
  },
  chilika: {
    id: 'chilika',
    title: "Chilika: The Brackish Lagoon",
    subtitle: "Asia's largest brackish water lagoon and a haven for migratory birds and dolphins.",
    heroImage: "/img_1276912281.jpg",
    history: "Chilika Lake has been a vital ecosystem for millennia. Historically, it served as a major harbor for maritime trade with Southeast Asia. Today, it is a Ramsar site of international importance.",
    category: 'Nature',
    region: 'Coastal',
    bestTime: 'November to February (for bird watching)',
    howToReach: {
      air: "Nearest airport is Bhubaneswar (100 km to Barkul).",
      train: "Balugaon is the nearest railhead for the Barkul side.",
      road: "Well connected by NH16."
    },
    gallery: [
      "/hero image.png",
      "/img_131035159.jpg"
    ],
    localTips: [
      "Take a boat ride from Satapada to see Irrawaddy dolphins.",
      "Visit the Kalijai Temple island for a spiritual experience.",
      "Carry binoculars for bird watching at Nalbana."
    ],
    attractions: [
      { name: "Kalijai Temple", description: "Located on an island, a major pilgrimage site." },
      { name: "Nalbana Bird Sanctuary", description: "The core area hosting millions of migratory birds." },
      { name: "Satapada", description: "Famous for Irrawaddy dolphin sightings." }
    ],
    cuisine: [
      { name: "Chilika Crab", description: "Freshly caught mud crabs prepared in a spicy curry." },
      { name: "Prawn Ghee Roast", description: "Succulent prawns roasted with aromatic spices." }
    ]
  },
  cuttack: {
    id: 'cuttack',
    title: "Cuttack: The Silver City",
    subtitle: "The former capital and the second largest city in Odisha, famous for its silver filigree work.",
    heroImage: "/img_1355916863.jpg",
    history: "Cuttack is one of the oldest cities in India, serving as the capital of Odisha for over nine centuries. It is situated at the apex of the Mahanadi delta.",
    category: 'City',
    region: 'Coastal',
    bestTime: 'October to March',
    howToReach: {
      air: "Nearest airport is Bhubaneswar (30 km).",
      train: "Cuttack Junction is a major railway station.",
      road: "Connected to Bhubaneswar via NH16."
    },
    gallery: [
      "/hero image.png",
      "/img_788837012.jpg"
    ],
    localTips: [
      "Explore the silver filigree (Tarakasi) workshops in the old city.",
      "Try the famous Dahibara Aloodum at various street stalls.",
      "Visit during Bali Jatra for a massive fair experience."
    ],
    attractions: [
      { name: "Barabati Fort", description: "A 14th-century fort built by the Ganga dynasty." },
      { name: "Netaji Birth Place Museum", description: "The ancestral home of Subhas Chandra Bose." },
      { name: "Dhabaleswar Island", description: "A scenic island temple dedicated to Lord Shiva." }
    ],
    cuisine: [
      { name: "Dahibara Aloodum", description: "Cuttack is the birthplace of this iconic street food." },
      { name: "Tarakasi Sweets", description: "Traditional sweets often adorned with silver foil." }
    ]
  },
  rourkela: {
    id: 'rourkela',
    title: "Rourkela: The Steel City",
    subtitle: "A major industrial city in northern Odisha, known for its steel plant and scenic surroundings.",
    heroImage: "/img_131035159.jpg",
    history: "Rourkela was developed as the first integrated steel plant in the public sector in India, set up with German collaboration in the 1950s.",
    category: 'City',
    region: 'Northern',
    bestTime: 'October to March',
    howToReach: {
      air: "Rourkela Airport connects to Bhubaneswar.",
      train: "Rourkela Junction is a major station on the Howrah-Mumbai line.",
      road: "Well connected by state highways."
    },
    gallery: [
      "/hero image.png",
      "/img_1355916863.jpg"
    ],
    localTips: [
      "Visit the Hanuman Vatika for its impressive statue.",
      "Plan a day trip to Khandadhar Waterfall.",
      "Explore the local markets for tribal handicrafts."
    ],
    attractions: [
      { name: "Hanuman Vatika", description: "A garden housing a 75-foot tall statue of Lord Hanuman." },
      { name: "Khandadhar Waterfall", description: "One of the highest waterfalls in Odisha, located nearby." },
      { name: "Vedvyas Temple", description: "The confluence of three rivers, believed to be where Sage Vyasa wrote the Mahabharata." }
    ],
    cuisine: [
      { name: "Mundi Kebab", description: "A local delicacy." },
      { name: "Street Food", description: "A mix of Odia and North Indian street food due to its cosmopolitan population." }
    ]
  },
  gopalpur: {
    id: 'gopalpur',
    title: "Gopalpur: The Beach Town",
    subtitle: "A serene coastal town known for its pristine beaches and colonial heritage.",
    heroImage: "/img_1355916863.jpg",
    history: "Once a bustling seaport during the British East India Company era, Gopalpur is now a quiet, relaxing beach destination.",
    category: 'Beach',
    region: 'Southern',
    bestTime: 'October to March',
    howToReach: {
      air: "Nearest airport is Bhubaneswar (170 km).",
      train: "Nearest major station is Brahmapur (15 km).",
      road: "Well connected from Brahmapur."
    },
    attractions: [
      { name: "Gopalpur-on-Sea", description: "A pristine beach ideal for surfing and sailing." },
      { name: "Lighthouse", description: "Offers panoramic views of the coastline." },
      { name: "Rambha (Chilika)", description: "A short drive away, offering boat rides in the lake." }
    ],
    cuisine: [
      { name: "Seafood", description: "Fresh prawns, crabs, and fish." }
    ]
  },
  sambalpur: {
    id: 'sambalpur',
    title: "Sambalpur: Western Gateway",
    subtitle: "Famous for its Sambalpuri sarees, Hirakud Dam, and rich cultural heritage.",
    heroImage: "/hero image.png",
    history: "Sambalpur is the cultural and commercial capital of Western Odisha, known for its unique handloom textiles and the massive Hirakud Dam.",
    category: 'City',
    region: 'Western',
    bestTime: 'September to March',
    howToReach: {
      air: "Nearest airport is Jharsuguda (60 km).",
      train: "Sambalpur Junction is well connected.",
      road: "Connected via NH53."
    },
    gallery: [
      "/hero image.png",
      "/img_1355916863.jpg"
    ],
    localTips: [
      "Buy authentic Sambalpuri sarees from government emporiums.",
      "Visit the Hirakud Dam during the monsoon for a majestic view.",
      "Experience the Sambalpuri folk dance and music."
    ],
    attractions: [
      { name: "Hirakud Dam", description: "One of the longest earthen dams in the world." },
      { name: "Samaleswari Temple", description: "The presiding deity of the region." },
      { name: "Huma Temple", description: "The famous leaning temple of Lord Shiva." }
    ],
    cuisine: [
      { name: "Kardi (Bamboo Shoot)", description: "A traditional Western Odisha delicacy." },
      { name: "Hendua", description: "Sun-dried bamboo shoots used in curries." }
    ]
  },
  jajpur: {
    id: 'jajpur',
    title: "Jajpur: Ancient Capital",
    subtitle: "An ancient city known for its rich history, Biraja Temple, and Buddhist sites.",
    heroImage: "/hero image.png",
    history: "Jajpur was the ancient capital of Odisha under the Bhauma-Kara dynasty. It is a major pilgrimage site and is often referred to as Biraja Khetra.",
    category: 'Heritage',
    region: 'Coastal',
    bestTime: 'October to March',
    howToReach: {
      air: "Nearest airport is Bhubaneswar (100 km).",
      train: "Jajpur Keonjhar Road is the nearest major railway station.",
      road: "Well connected by NH16."
    },
    attractions: [
      { name: "Biraja Temple", description: "One of the major Shakti Peethas in India." },
      { name: "Ratnagiri & Udayagiri", description: "Important Buddhist sites featuring ancient stupas and monasteries." },
      { name: "Dasashwamedh Ghat", description: "A sacred bathing ghat on the banks of the Vaitarani River." }
    ],
    cuisine: [
      { name: "Chhena Poda", description: "A classic Odia dessert." },
      { name: "Traditional Odia Thali", description: "A complete meal with rice, dalma, and various curries." }
    ]
  },
  brahmapur: {
    id: 'brahmapur',
    title: "Brahmapur: The Silk City",
    subtitle: "A major commercial hub in southern Odisha, famous for its silk sarees and temples.",
    heroImage: "/hero image.png",
    history: "Brahmapur, also known as Berhampur, is one of the oldest and largest cities in southern Odisha. It is famous for its intricately woven silk sarees (Berhampuri Patta).",
    category: 'City',
    region: 'Southern',
    bestTime: 'October to March',
    howToReach: {
      air: "Nearest airport is Bhubaneswar (170 km).",
      train: "Brahmapur Railway Station is a major railhead.",
      road: "Well connected by NH16."
    },
    attractions: [
      { name: "Taratarini Temple", description: "An ancient Shakti Peetha located on a hilltop." },
      { name: "Gopalpur Beach", description: "A serene beach town located just 15 km away." },
      { name: "Silk Markets", description: "Bustling markets offering authentic Berhampuri silk." }
    ],
    cuisine: [
      { name: "Achar", description: "Famous local pickles." },
      { name: "Papad", description: "Crispy lentil wafers." },
      { name: "Berhampuri Mixture", description: "A spicy, savory snack mix." }
    ]
  },
  angul: {
    id: 'angul',
    title: "Angul: Industrial Hub",
    subtitle: "A key industrial and educational center, surrounded by lush forests and wildlife.",
    heroImage: "/hero image.png",
    history: "Angul is a rapidly growing industrial city, known for its coal mines and power plants. Despite its industrial nature, it is surrounded by significant natural beauty.",
    category: 'City',
    region: 'Central',
    bestTime: 'October to March',
    howToReach: {
      air: "Nearest airport is Bhubaneswar (130 km).",
      train: "Angul Railway Station is well connected.",
      road: "Connected via NH55."
    },
    attractions: [
      { name: "Satkosia Tiger Reserve", description: "A stunning gorge and wildlife sanctuary along the Mahanadi River." },
      { name: "Tikarpada", description: "A scenic spot known for its Gharial crocodile sanctuary." },
      { name: "Budhi Thakurani Temple", description: "A revered local shrine." }
    ],
    cuisine: [
      { name: "Pakhala", description: "Traditional fermented rice." },
      { name: "Mutton Curry", description: "Spicy local meat preparation." }
    ]
  },
  balasore: {
    id: 'balasore',
    title: "Balasore: Coastal Gem",
    subtitle: "A coastal city known for its beaches, maritime history, and the Chandipur sea.",
    heroImage: "/hero image.png",
    history: "Balasore has a rich maritime history and was an important port during the British era. It is now famous for its unique beaches and missile testing facility.",
    category: 'Beach',
    region: 'Northern',
    bestTime: 'October to March',
    howToReach: {
      air: "Nearest airport is Bhubaneswar (200 km).",
      train: "Balasore Railway Station is a major stop on the East Coast Railway.",
      road: "Well connected by NH16."
    },
    attractions: [
      { name: "Chandipur Beach", description: "Unique for its receding tide, where the sea water retreats up to 5 km during low tide." },
      { name: "Panchalingeswar", description: "A scenic spot with five Shiva lingas surrounded by a stream." },
      { name: "Kshira Chora Gopinath Temple", description: "An ancient temple located in Remuna." }
    ],
    cuisine: [
      { name: "Seafood", description: "Fresh catches from the Bay of Bengal." },
      { name: "Chhena Jhili", description: "A popular sweet delicacy." }
    ]
  },
  baripada: {
    id: 'baripada',
    title: "Baripada: Cultural Hub",
    subtitle: "Known for its Rath Yatra, Chhau dance, and proximity to Similipal National Park.",
    heroImage: "/hero image.png",
    history: "Baripada is the cultural center of the Mayurbhanj district. It has a rich heritage of art, culture, and tradition, particularly the Chhau dance.",
    category: 'Heritage',
    region: 'Northern',
    bestTime: 'October to March',
    howToReach: {
      air: "Nearest airport is Bhubaneswar (250 km).",
      train: "Baripada Railway Station connects to major cities.",
      road: "Well connected by state highways."
    },
    attractions: [
      { name: "Similipal National Park", description: "A tiger reserve and biosphere reserve, home to diverse flora and fauna." },
      { name: "Jagannath Temple", description: "Known for its unique Rath Yatra where only women pull the chariot of Goddess Subhadra." },
      { name: "Jwala Mukhi Temple", description: "An ancient temple dedicated to Goddess Jwala Mukhi." }
    ],
    cuisine: [
      { name: "Mudhi Mangsa", description: "Puffed rice served with spicy mutton curry, a local favorite." },
      { name: "Chhau Sweets", description: "Traditional sweets from the region." }
    ]
  }
};
