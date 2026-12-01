/* ============================================================
   TRIPJUGAADU — DATA LAYER
   Authoritative mock and seed data matching Phase 1 & Phase 2 specs
   ============================================================ */

export interface Destination {
  id: string;
  name: string;
  region: string;
  category: string;
  days: string;
  image: string;
  description: string;
  size?: 'featured' | 'wide' | 'medium' | 'small';
}

export interface Adventure {
  id: string;
  name: string;
  location: string;
  difficulty: 'Easy' | 'Easy–Moderate' | 'Moderate' | 'Moderate–Hard' | 'Extreme';
  duration: string;
  price: string;
  image: string;
  description: string;
}

export interface Stay {
  id: string;
  name: string;
  location: string;
  amenities: string[];
  rating: string;
  price: string;
  image: string;
  size?: 'large' | 'medium' | 'small';
  vibeTag?: string;
  description?: string;
  numericPrice?: number;
}

export interface Experience {
  id: string;
  name: string;
  location: string;
  duration: string;
  description: string;
  image: string;
  accent?: 'warm' | 'violet' | 'green' | 'default';
}

export const DESTINATIONS: Destination[] = [
  {
    id: 'himachal',
    name: 'Himachal Pradesh',
    region: 'Himachal Pradesh',
    category: 'Romantic / Adventure',
    days: '05 Days',
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=640&q=75',
    description: 'City of mountains — home to soaring deodar peaks, high passes, sacred rishis, and endless alpine trails.',
    size: 'featured'
  },
  {
    id: 'tehri',
    name: 'Tehri',
    region: 'Uttarakhand',
    category: 'Lake Watersports & Hills',
    days: '03 Days',
    image: 'https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?auto=format&fit=crop&w=640&q=75',
    description: 'Home to the turquoise Tehri Lake, floating eco-huts, Asia’s premier water sports marina, and the iconic Dobra Chanti bridge.',
    size: 'featured'
  },
  {
    id: 'rishikesh',
    name: 'Rishikesh',
    region: 'Uttarakhand',
    category: 'Adventure / Spiritual',
    days: '03 Days',
    image: 'https://images.unsplash.com/photo-1588083949404-c4f1ed1323b3?auto=format&fit=crop&w=640&q=75',
    description: 'The adventure capital of India, nestled in the foothills of the Himalayas along the sacred Ganges.',
    size: 'featured'
  },
  {
    id: 'manali',
    name: 'Manali',
    region: 'Himachal Pradesh',
    category: 'Adventure / Nature',
    days: '04 Days',
    image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=640&q=75',
    description: 'A valley of dreams surrounded by snow-capped peaks, pine forests, and rushing rivers.',
    size: 'medium'
  },
  {
    id: 'ladakh',
    name: 'Ladakh',
    region: 'Jammu & Kashmir',
    category: 'Adventure / Nature',
    days: '07 Days',
    image: 'https://images.unsplash.com/photo-1598091383021-15ddea10925d?auto=format&fit=crop&w=640&q=75',
    description: 'The land of high passes — raw, remote, and breathtaking beyond words.',
    size: 'wide'
  },
  {
    id: 'goa',
    name: 'Goa',
    region: 'Western India',
    category: 'Beach / Culture',
    days: '04 Days',
    image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=640&q=75',
    description: 'Golden beaches, Portuguese heritage, and sunsets that linger in memory.',
    size: 'medium'
  },
  {
    id: 'kasol',
    name: 'Kasol',
    region: 'Himachal Pradesh',
    category: 'Trekking / Nature',
    days: '03 Days',
    image: 'https://images.unsplash.com/photo-1494783367193-149034c05e8f?auto=format&fit=crop&w=640&q=75',
    description: 'A hidden gem in the Parvati Valley — trails, tranquility, and mountain magic.',
    size: 'small'
  },
  {
    id: 'mussoorie',
    name: 'Mussoorie',
    region: 'Uttarakhand',
    category: 'Nature / Heritage',
    days: '03 Days',
    image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=640&q=75',
    description: 'The Queen of Hills — misty mornings, colonial charm, and panoramic valley views.',
    size: 'small'
  }
];

export const ADVENTURES: Adventure[] = [
  {
    id: 'rafting',
    name: 'White Water Rafting',
    location: 'Rishikesh',
    difficulty: 'Moderate',
    duration: '3–4 Hours',
    price: '₹3,999',
    image: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?auto=format&fit=crop&w=640&q=75',
    description: 'Navigate thrilling Grade III & IV rapids on the sacred Ganges, surrounded by the towering Himalayan foothills.'
  },
  {
    id: 'trekking',
    name: 'Hampta Pass Trekking',
    location: 'Manali',
    difficulty: 'Moderate–Hard',
    duration: '1–5 Days',
    price: '₹8,499',
    image: 'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=640&q=75',
    description: 'Trail through dramatic alpine meadows, pine forests, and high-altitude desert passes in Himachal.'
  },
  {
    id: 'bungee',
    name: 'Bungee Jumping (83m)',
    location: 'Rishikesh',
    difficulty: 'Extreme',
    duration: '1–2 Hours',
    price: '₹5,200',
    image: 'https://images.unsplash.com/photo-1586348943529-beaae6c28db9?auto=format&fit=crop&w=640&q=75',
    description: 'Leap from 83 meters above a rocky riverbed — India’s highest fixed-platform bungee jump.'
  },
  {
    id: 'paragliding',
    name: 'Tandem Paragliding',
    location: 'Bir Billing',
    difficulty: 'Easy–Moderate',
    duration: '30–45 Min',
    price: '₹3,200',
    image: 'https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?auto=format&fit=crop&w=640&q=75',
    description: 'Soar above the Dhauladhar range from Bir Billing — the paragliding capital of India.'
  },
  {
    id: 'camping',
    name: 'Parvati Riverside Camping',
    location: 'Kasol',
    difficulty: 'Easy',
    duration: 'Overnight',
    price: '₹2,499',
    image: 'https://images.unsplash.com/photo-1504851149312-7a075b496cc7?auto=format&fit=crop&w=640&q=75',
    description: 'Sleep under a canopy of stars next to the whispering Parvati river with bonfire & local meals.'
  },
  {
    id: 'scuba',
    name: 'Scuba Diving at Grande Island',
    location: 'Goa',
    difficulty: 'Easy–Moderate',
    duration: '2–3 Hours',
    price: '₹4,500',
    image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=640&q=75',
    description: 'Discover vibrant coral reefs, shipwrecks, and exotic marine life off the Arabian Sea.'
  },
  {
    id: 'zipline',
    name: 'Over-The-River Zipline',
    location: 'Rishikesh',
    difficulty: 'Easy',
    duration: '1 Hour',
    price: '₹1,999',
    image: 'https://images.unsplash.com/photo-1530374036894-16864fb63b8e?auto=format&fit=crop&w=640&q=75',
    description: 'Fly across the river valley at 60 km/h on one of the longest and highest ziplines in Asia.'
  }
];

export const STAYS: Stay[] = [
  {
    id: 'riverside-retreat',
    name: 'Riverside Luxury Retreat & Glass Spa',
    location: 'Tapovan, Rishikesh',
    amenities: ['Ganges Infinity Deck', 'Ayurvedic Spa', 'Heated Pool', 'Riverside Dining'],
    rating: '4.8',
    price: '₹6,499/night',
    numericPrice: 6499,
    vibeTag: 'River Facing ✨',
    description: 'Perched over the turquoise bend of the Ganges with private cliff balconies, sunrise yoga, and heated spa pools.',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=640&q=75',
    size: 'large'
  },
  {
    id: 'tehri-floating-huts',
    name: 'Tehri Floating Eco Huts & Houseboats',
    location: 'Tehri Lake, Uttarakhand',
    amenities: ['Floating Water Balcony', 'Speedboat Transfers', 'Stargazing Deck', 'Trout Dining'],
    rating: '4.8',
    price: '₹5,500/night',
    numericPrice: 5500,
    vibeTag: 'Lake Floating 🚤',
    description: 'Wake up floating directly on the calm emerald waters of Tehri Lake, surrounded by towering Himalayan reflections.',
    image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=640&q=75',
    size: 'medium'
  },
  {
    id: 'mountain-lodge',
    name: 'Snow Pine Mountain Lodge & Hearth',
    location: 'Old Manali, Himachal',
    amenities: ['Stone Fireplace', 'Deodar Timber Rooms', 'Himalayan Views', 'Barbeque Yard'],
    rating: '4.6',
    price: '₹4,999/night',
    numericPrice: 4999,
    vibeTag: 'Cozy Hearth 🔥',
    description: 'Traditional wood-and-stone alpine chalets with crackling fireplaces and sweeping vistas of the Rohtang peaks.',
    image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=640&q=75',
    size: 'medium'
  },
  {
    id: 'heritage-villa',
    name: 'Portuguese Heritage Villa & Courtyard',
    location: 'Assagao, Goa',
    amenities: ['Private Plunge Pool', 'Verandah Bar', 'Chef on Call', 'Beach Access'],
    rating: '4.7',
    price: '₹9,200/night',
    numericPrice: 9200,
    vibeTag: 'Colonial Luxury 🌴',
    description: 'Restored 18th-century Portuguese manor in peaceful Assagao with red-oxide floors and lush garden courtyards.',
    image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=640&q=75',
    size: 'medium'
  },
  {
    id: 'pangong-stargazer',
    name: 'Pangong Tso Stargazer Glamping Domes',
    location: 'Spangmik, Ladakh',
    amenities: ['Lakefront Pods', 'Oxygen Enriched', 'Panoramic Skylights', 'Buffet Meals'],
    rating: '4.9',
    price: '₹4,200/night',
    numericPrice: 4200,
    vibeTag: 'Milky Way Domes 🌌',
    description: 'Insulated geodesic domes perched on the shoreline of Pangong Tso at 14,270 ft for world-class Milky Way stargazing.',
    image: 'https://images.unsplash.com/photo-1504851149312-7a075b496cc7?auto=format&fit=crop&w=640&q=75',
    size: 'small'
  },
  {
    id: 'whispering-deodars',
    name: 'Whispering Deodars Glass Chalet',
    location: 'Solang Valley, Manali',
    amenities: ['Glass Ceiling Skylight', 'Jacuzzi with Valley View', 'Private Butler', 'Heated Floors'],
    rating: '4.9',
    price: '₹7,200/night',
    numericPrice: 7200,
    vibeTag: 'Stargazer Chalet ✨',
    description: 'Floor-to-ceiling glass chalets nestled deep within private deodar woods with uninterrupted mountain stargazing.',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=640&q=75',
    size: 'medium'
  },
  {
    id: 'alpine-camp',
    name: 'Kasol Alpine Eco Camp & Bonfire',
    location: 'Chalal, Kasol',
    amenities: ['Riverside Bonfire', 'Acoustic Jam Yard', 'Organic Meals', 'Trek Guides'],
    rating: '4.5',
    price: '₹2,800/night',
    numericPrice: 2800,
    vibeTag: 'Acoustic Bonfire 🌲',
    description: 'Riverside wooden cabins nestled between ancient pine groves across the cable suspension bridge in Chalal.',
    image: 'https://images.unsplash.com/photo-1618767689160-da3fb810aad7?auto=format&fit=crop&w=640&q=75',
    size: 'small'
  },
  {
    id: 'savoy-palace',
    name: 'The Savoy Heritage Palace & Spa',
    location: 'Library Chowk, Mussoorie',
    amenities: ['Victorian Ballroom', 'Heated Suites', 'Historic Library Bar', 'Panoramic Valley Views'],
    rating: '4.8',
    price: '₹8,500/night',
    numericPrice: 8500,
    vibeTag: 'Colonial Elegance 👑',
    description: 'Historic 1902 luxury palace hosting royalty with antique chandeliers, manicured lawns, and timeless Doon valley views.',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=640&q=75',
    size: 'large'
  }
];

export const EXPERIENCES: Experience[] = [
  {
    id: 'local-food',
    name: 'Varanasi Street Food & Chaat Crawl',
    location: 'Varanasi',
    duration: '3–4 Hours',
    description: 'Explore narrow alleyways and savor authentic kachori-sabzi, malaiyo, and legendary Banarasi paan.',
    image: 'https://images.unsplash.com/photo-1567337710282-00832b415979?auto=format&fit=crop&w=640&q=75',
    accent: 'warm'
  },
  {
    id: 'culture',
    name: 'Royal Heritage & Crafts Walk',
    location: 'Jaipur',
    duration: 'Half Day',
    description: 'Immerse yourself in royal traditions with private haveli access, block printing artisans, and folk musicians.',
    image: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=640&q=75',
    accent: 'violet'
  },
  {
    id: 'nature',
    name: 'Munnar Tea Plantation Trek & Tasting',
    location: 'Munnar',
    duration: 'Full Day',
    description: 'Trek through emerald tea hills, discover spice orchards, and taste single-estate artisanal teas.',
    image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=640&q=75',
    accent: 'green'
  },
  {
    id: 'wellness',
    name: 'Riverside Yoga & Sound Healing',
    location: 'Rishikesh',
    duration: '3–7 Days',
    description: 'Rejuvenate mind, body, and soul with sunrise Ganga meditation and Tibetan singing bowl sessions.',
    image: 'https://images.unsplash.com/photo-1545389336-cf090694435e?auto=format&fit=crop&w=640&q=75',
    accent: 'violet'
  },
  {
    id: 'photography',
    name: 'High-Altitude Astrophotography',
    location: 'Leh Ladakh',
    duration: '4–5 Days',
    description: 'Capture the Milky Way arches over Pangong Tso and ancient Tibetan monasteries with expert astrophotographers.',
    image: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=640&q=75',
    accent: 'default'
  },
  {
    id: 'local-guides',
    name: 'Tribal Village & Folk Lore Exploration',
    location: 'Across India',
    duration: 'Varies',
    description: 'Gain unfiltered insights into indigenous cultures, local culinary arts, and oral folklore with certified local guides.',
    image: 'https://images.unsplash.com/photo-1530789253388-582c481c54b0?auto=format&fit=crop&w=640&q=75',
    accent: 'warm'
  }
];

export const ITINERARY = {
  destination: 'Rishikesh',
  days: '03 Days',
  nights: '02 Nights',
  schedule: [
    {
      day: 1,
      label: 'Day 01',
      items: [
        { name: 'Arrival in Rishikesh & Check-in', time: '12:00 PM', duration: '1 hr', status: 'confirmed', price: '₹6,499' },
        { name: 'Relaxation at Riverside Cafe', time: '2:00 PM', duration: '2 hrs', status: 'confirmed', price: '₹800' },
        { name: 'Parmarth Niketan Ganga Aarti', time: '6:00 PM', duration: '1.5 hrs', status: 'pending', price: 'Free' }
      ]
    },
    {
      day: 2,
      label: 'Day 02',
      items: [
        { name: 'White Water Rafting (Shivpuri to NIM Beach)', time: '8:00 AM', duration: '3–4 hrs', status: 'confirmed', price: '₹3,999' },
        { name: 'Lunch & Beatles Ashram Exploration', time: '1:30 PM', duration: '2.5 hrs', status: 'pending', price: '₹600' },
        { name: 'Sunset Over-The-River Zipline', time: '5:00 PM', duration: '1 hr', status: 'confirmed', price: '₹1,999' }
      ]
    },
    {
      day: 3,
      label: 'Day 03',
      items: [
        { name: 'Mohanchatti Bungee Jumping (83m)', time: '9:00 AM', duration: '2 hrs', status: 'confirmed', price: '₹5,200' },
        { name: 'Local Handicrafts Souvenir Shopping', time: '1:00 PM', duration: '2 hrs', status: 'pending', price: 'Self' },
        { name: 'Departure to Dehradun Airport', time: '4:30 PM', duration: '1.5 hrs', status: 'pending', price: '₹1,200' }
      ]
    }
  ]
};

export const BOOKING_ITEMS = [
  { name: 'White Water Rafting (Grade III/IV)', detail: '13 Oct, 8:00 AM – 12:00 PM · 2 Adults', price: '₹3,999', image: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=200&q=80' },
  { name: 'Riverside Luxury Retreat', detail: '12–15 Oct, 3 Nights · Deluxe Room', price: '₹19,497', image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=200&q=80' },
  { name: 'Mohanchatti Bungee Jump (83m)', detail: '14 Oct, 9:00 AM · 2 Jumpers', price: '₹10,400', image: 'https://images.unsplash.com/photo-1586348943529-beaae6c28db9?w=200&q=80' }
];
