/* ============================================================
   TRIPJUGAADU — DESTINATION PROFILES
   Authoritative rich city profiles:
   1. History & Heritage (Origin story, cultural significance, milestones, folklore)
   2. Stays (River chalets, mountain lodges, boutique retreats)
   3. Adventure (Rafting, bungee, paragliding, high passes, scuba)
   4. Nearby Places to Visit (Sightseeing, secret waterfalls, sacred spots)
   ============================================================ */

export interface HistoryMilestone {
  period: string;
  title: string;
  description: string;
}

export interface CityHistory {
  tagline: string;
  originStory: string;
  culturalSignificance: string;
  architectureAndCulture: string;
  milestones: HistoryMilestone[];
  funFact: string;
}

export interface VisualFact {
  icon: string;
  label: string;
}

export interface CityMunicipality {
  id: string;
  name: string;
  region: string;
  image: string;
  description?: string;
  tag?: string;
  category?: string;
}

export interface CityStay {
  id: string;
  name: string;
  location: string;
  category?: 'hotel' | 'camp' | 'homestay' | 'resort' | 'hostel';
  pricePerNight: number;
  priceDisplay: string;
  rating: number;
  reviewsCount: number;
  image: string;
  vibeTag: string;
  amenities: string[];
  description: string;
  availability?: string; // e.g. 'Available this weekend' | 'Fast Filling'
}

export interface CityAdventure {
  id: string;
  name: string;
  location: string;
  difficulty: 'Easy' | 'Moderate' | 'Extreme';
  duration: string;
  pricePerPerson: number;
  priceDisplay: string;
  rating: number;
  reviewsCount: number;
  image: string;
  vibeTag: string;
  highlights: string[];
  description: string;
}

export interface NearbyPlace {
  id: string;
  name: string;
  distance: string;
  travelTime: string;
  bestTime: string;
  category: 'Waterfall' | 'Heritage' | 'Viewpoint' | 'Valley' | 'Sacred' | 'Nature';
  image: string;
  rating: number;
  vibeTag: string;
  highlights: string[];
  description: string;
  entryFee?: string;
  numericPrice?: number;
  size?: 'featured' | 'standard';
}

export interface HiddenGemItem {
  id: string;
  name: string;
  tag: string;
  category: string;
  image: string;
  description: string;
  tip: string;
  distance: string;
}

export interface TimelineSlot {
  time: string;
  title: string;
  subtitle: string;
  icon: string;
  description: string;
  tag: string;
  highlightImage?: string;
}

export interface LocalExperienceItem {
  id: string;
  title: string;
  category: string;
  duration: string;
  image: string;
  price: string;
  rating: number;
  description: string;
}

export interface FoodSpot {
  id: string;
  name: string;
  cuisine: string;
  priceRange: string;
  rating: number;
  location: string;
  image: string;
  mustTry: string;
  description: string;
}

export interface MapMarkerItem {
  id: string;
  name: string;
  type: 'adventure' | 'stay' | 'must_visit' | 'food';
  categoryLabel: string;
  latRatio: number; // 0 to 100 percentage inside stylized map
  lngRatio: number; // 0 to 100 percentage inside stylized map
  rating: number;
  price: string;
  distance: string;
  image: string;
  shortDesc: string;
}

export interface DestinationReview {
  id: string;
  userName: string;
  userCity: string;
  rating: number;
  tripType: string;
  comment: string;
  avatar: string;
  date: string;
}

export interface RelatedDestination {
  id: string;
  name: string;
  state: string;
  vibe: string;
  image: string;
  distanceFromHere: string;
}

export interface CityProfileData {
  id: string;
  name: string;
  state: string;
  tagline?: string;
  heroSubtitle?: string;
  elevation: string;
  bestSeason: string;
  weather?: string;
  heroImage: string;
  intro: string;
  theme?: string;
  area?: string;
  population?: string;
  currency?: string;
  timezone?: string;
  temperature?: string;
  nickname?: string;
  stats?: {
    adventuresCount: string;
    staysCount: string;
    mustVisitCount: string;
  };
  visualFacts?: VisualFact[];
  municipalities?: CityMunicipality[];
  history: CityHistory;
  stays: CityStay[];
  adventures: CityAdventure[];
  nearbyPlaces: NearbyPlace[];
  mustVisit?: NearbyPlace[];
  hiddenGems?: HiddenGemItem[];
  timeline?: {
    heading: string;
    slots: TimelineSlot[];
  };
  localExperiences?: LocalExperienceItem[];
  food?: FoodSpot[];
  mapMarkers?: MapMarkerItem[];
  reviews?: DestinationReview[];
  relatedDestinations?: RelatedDestination[];
}

export const CITY_PROFILES: Record<string, CityProfileData> = {
  tehri: {
    id: 'tehri',
    name: 'Tehri',
    state: 'Uttarakhand',
    elevation: '1,750 m (5,740 ft)',
    bestSeason: 'March to June & September to December',
    weather: '🌙 12° Clear',
    heroImage: 'https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?w=1600&q=85',
    intro:
      'Home to the colossal emerald Tehri Lake and Asia’s premier freshwater water sports haven. Enclosed by snow-clad peaks, pine ridges, and the iconic Dobra Chanti suspension bridge.',
    history: {
      tagline: 'Sunken Royal Capital & The Emerald Lake of New Tehri',
      originStory:
        'The historic town of Old Tehri was founded in 1815 by Raja Sudarshan Shah as the royal capital of the Tehri Garhwal kingdom after the Gurkhas were repelled. It sat at the sacred confluence of the Bhagirathi and Bhilangna rivers. In the early 2000s, the construction of the colossal Tehri Dam submerged the ancient city beneath an 850-meter-deep reservoir. New Tehri was conceived and built atop a panoramic mountain ridge at 1,750 meters, reborn as India’s foremost lake adventure sanctuary.',
      culturalSignificance:
        'Tehri holds deep spiritual reverence as the gateway to the sacred Gangotri and Yamunotri shrines. Today, Tehri fuses Garhwali folklore and hill farming rhythms with international sailing regattas, jet-ski championships, and high-altitude paragliding above the glittering emerald waters.',
      architectureAndCulture:
        'New Tehri features modern hillside terraced town-planning with sweeping views of the 42-square-kilometer artificial lake. The lake is bridged by the majestic Dobra Chanti suspension bridge, an engineering marvel illuminated by neon nighttime light shows.',
      milestones: [
        {
          period: '1815 CE',
          title: 'Founding of Old Tehri Capital',
          description:
            'Raja Sudarshan Shah establishes the princely kingdom capital of Tehri Garhwal at the river confluence.',
        },
        {
          period: '1949',
          title: 'Accession to Independent India',
          description:
            'Tehri Garhwal officially merges with the Indian Union as a district of Uttar Pradesh (later Uttarakhand).',
        },
        {
          period: '2005–2006',
          title: 'Tehri Dam Reservoir Submersion',
          description:
            'The 260m rock-fill mega dam impounds the Bhagirathi, creating the 42 sq km Tehri Lake and relocating the populace to New Tehri.',
        },
        {
          period: '2020',
          title: 'Dobra Chanti Bridge Opens',
          description:
            'Inauguration of India’s longest motorable single-lane suspension bridge (440m), connecting Pratap Nagar to New Tehri across the reservoir.',
        },
        {
          period: 'Present',
          title: 'Global Lake Water Sports Epicenter',
          description:
            'Host to the Tehri Lake Festival, paragliding soaring cups, and Asia’s premier freshwater jet-skiing tracks.',
        },
      ],
      funFact:
        'The submerged Old Tehri town clock tower and palace ruins still rest intact over 800 feet beneath the emerald surface of the lake!',
    },
    stays: [
      {
        id: 'thr-stay-1',
        name: 'Tehri Floating Eco Huts & Houseboats',
        location: 'Tehri Lake Marina, Uttarakhand',
        pricePerNight: 5500,
        priceDisplay: '₹5,500',
        rating: 4.8,
        reviewsCount: 132,
        image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
        vibeTag: 'Lake Floating 🚤',
        amenities: ['Floating lake balcony', 'Speedboat transfers', 'Fresh Garhwali trout meals', 'Stargazing deck'],
        description:
          'Wake up floating on the calm emerald waters of Tehri Lake. Step out onto your private wooden deck surrounded by mountain reflections.',
      },
      {
        id: 'thr-stay-2',
        name: 'Himalayan Lakeview Chalet & Spa',
        location: 'Koti Colony, New Tehri',
        pricePerNight: 4200,
        priceDisplay: '₹4,200',
        rating: 4.7,
        reviewsCount: 95,
        image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80',
        vibeTag: 'Panoramic Views 🏔️',
        amenities: ['Terrace overlooking Tehri dam', 'Heated rooms', 'Bonfire yard', 'Breakfast buffet'],
        description:
          'Perched high above the lake on the Koti ridge, offering 180-degree vistas of the reservoir and snow-clad Garhwal peaks.',
      },
    ],
    adventures: [
      {
        id: 'thr-adv-1',
        name: 'Tehri Lake Jet Skiing & Speedboat Safari',
        location: 'Tehri Water Sports Marina',
        difficulty: 'Easy',
        duration: '1 Hour',
        pricePerPerson: 2200,
        priceDisplay: '₹2,200',
        rating: 4.9,
        reviewsCount: 290,
        image: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?w=800&q=80',
        vibeTag: 'Water Thrill 🌊',
        highlights: ['High-powered Yamaha jet skis', 'Life jacket & certified lake guides', 'Scenic spin around Dobra bridge'],
        description:
          'Carve through the deep emerald waters of Tehri Lake at 60 km/h with the Himalayan hills towering on all sides.',
      },
      {
        id: 'thr-adv-2',
        name: 'High-Altitude Paragliding over Tehri Lake',
        location: 'Pratap Nagar to Lake Shore',
        difficulty: 'Moderate',
        duration: '25–35 Mins',
        pricePerPerson: 3800,
        priceDisplay: '₹3,800',
        rating: 4.9,
        reviewsCount: 215,
        image: 'https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?w=800&q=80',
        vibeTag: 'Sky Glide 🪂',
        highlights: ['Launch from 2,100m ridge', 'Aerial view of Tehri Dam & Dobra Bridge', 'GoPro HD flight recording'],
        description:
          'Launch from the mountain cliffs of Pratap Nagar and glide effortlessly above the colossal turquoise lake with views of Chaukhamba peak.',
      },
      {
        id: 'thr-adv-3',
        name: 'Lake Kayaking & Stand-Up Paddleboarding',
        location: 'Koti Colony Bay, Tehri',
        difficulty: 'Easy',
        duration: '2 Hours',
        pricePerPerson: 1499,
        priceDisplay: '₹1,499',
        rating: 4.7,
        reviewsCount: 140,
        image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&q=80',
        vibeTag: 'Silent Waters 🛶',
        highlights: ['Tandem or solo sit-on-top kayaks', 'Explore quiet mountain coves', 'Paddleboard balance coaching'],
        description:
          'Glide across glassy water coves where the silence of the Garhwal mountains is broken only by the gentle splash of your paddle.',
      },
    ],
    nearbyPlaces: [
      {
        id: 'thr-near-1',
        name: 'Dobra Chanti Suspension Bridge',
        distance: '12 km from New Tehri',
        travelTime: '25 mins scenic lakeside drive',
        bestTime: '06:00 PM for the neon illumination show',
        category: 'Heritage',
        image: 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=800&q=80',
        rating: 4.9,
        vibeTag: 'Neon Wonder 🌉',
        highlights: ['India’s longest motorable single-lane suspension bridge (440m)', 'Suspended 100m over deep water', 'Spectacular multicolored night LED lighting'],
        description:
          'An awe-inspiring 440-meter suspension marvel spanning across Tehri Lake. By night, thousands of dynamic LED lights turn the bridge into a glowing ribbon across the dark waters.',
        entryFee: 'Free public crossing',
        numericPrice: 0,
      },
      {
        id: 'thr-near-2',
        name: 'Tehri Dam Viewpoint & Mega Spillway',
        distance: '15 km from New Tehri',
        travelTime: '30 mins drive',
        bestTime: '10:00 AM – 04:00 PM',
        category: 'Viewpoint',
        image: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&q=80',
        rating: 4.8,
        vibeTag: 'Mega Engineering 🏗️',
        highlights: ['260-meter towering dam wall (tallest in India)', 'Massive hydroelectric spillways', 'Breathtaking reservoir vista'],
        description:
          'Gaze down from the official viewpoint of India’s tallest dam, holding back billions of cubic meters of emerald water with gigantic curved spillways.',
        entryFee: 'Free viewpoint access',
        numericPrice: 0,
      },
      {
        id: 'thr-near-3',
        name: 'Surkanda Devi Hilltop Temple',
        distance: '32 km from Tehri (near Dhanaulti)',
        travelTime: '1 hr drive + 1.5 km scenic uphill walk',
        bestTime: 'Morning for panoramic Himalayan views',
        category: 'Sacred',
        image: 'https://images.unsplash.com/photo-1598091383021-15ddea10925d?w=800&q=80',
        rating: 4.9,
        vibeTag: 'Shakti Peeth ⛰️',
        highlights: ['2,757m altitude summit', 'Ropeway cable car available', '360° views of Kedarnath & Chaukhamba'],
        description:
          'A sacred Shakti Peeth temple perched atop the highest peak on the ridge at 2,757 meters, commanding jaw-dropping views of snowy Himalayan ranges.',
        entryFee: 'Free entry (Ropeway ₹180 roundtrip optional)',
        numericPrice: 0,
      },
    ],
  },
  rishikesh: {
    id: 'rishikesh',
    name: 'Rishikesh',
    state: 'Uttarakhand',
    elevation: '340 m (1,115 ft)',
    bestSeason: 'September to May',
    weather: '🌙 16° Clear',
    heroImage: 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=1600&q=85',
    theme: 'Romantic / Adventure',
    area: '340 m (1,115 ft)',
    population: '102,000 residents',
    currency: 'Indian Rupee',
    timezone: 'GMT+5.30 hours',
    temperature: '28 C',
    nickname: 'City of mountains & rapids',
    intro:
      'Where the turquoise Ganges cascades from the jagged Shivalik foothills onto the northern plains. Revered for millennia as the world yoga sanctuary and revered launchpad for Himalayan whitewater expeditions.',
    municipalities: [
      {
        id: 'rsh-muni-1',
        name: 'Tapovan & Upper Heights',
        region: 'REGION TEHRI GARHWAL',
        image: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?w=800&q=80',
        description: 'Bustling hillside enclave with cliffside cafes, yoga studios, and panoramic river overlooks.',
      },
      {
        id: 'rsh-muni-2',
        name: 'Shivpuri Rapids Canyon',
        region: 'REGION RIVER RAPIDS',
        image: 'https://images.unsplash.com/photo-1530866495561-507c9faab2ed?w=800&q=80',
        description: 'The premier whitewater launchpad, beach glamping, and exhilarating Grade III–IV rapids.',
      },
      {
        id: 'rsh-muni-3',
        name: 'Laxman Jhula & Ghats',
        region: 'REGION PAURI GARHWAL',
        image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80',
        description: 'Iconic suspension bridges, riverside ashrams, sunset temple bells, and bustling bazaars.',
      },
      {
        id: 'rsh-muni-4',
        name: 'Mohanchatti Gorge',
        region: 'REGION ADRENALINE ZONE',
        image: 'https://images.unsplash.com/photo-1519904981063-b0cf448d479e?w=800&q=80',
        description: 'India’s premier 83-meter fixed bungee platform, giant canyon swing, and Asia’s longest flying fox.',
      },
      {
        id: 'rsh-muni-5',
        name: 'Ram Jhula & Swarg Ashram',
        region: 'REGION SACRED CONFLUENCE',
        image: 'https://images.unsplash.com/photo-1596701062351-8c2c14d1fdd0?w=800&q=80',
        description: 'Peaceful sacred corridors, Beatles Ashram ruins in Rajaji National Park, and evening aartis.',
      },
      {
        id: 'rsh-muni-6',
        name: 'Byasi & Marine Drive',
        region: 'REGION DEEP GANGA',
        image: 'https://images.unsplash.com/photo-1504851149312-7a075b496cc7?w=800&q=80',
        description: 'Steep canyon cliffs, wild sandy beaches, roller-coaster rapids, and wilderness camping.',
      },
      {
        id: 'rsh-muni-7',
        name: 'Neelkanth Foothills',
        region: 'REGION SACRED RIDGE',
        image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80',
        description: 'Ancient mountain temple at 1,330 m surrounded by dense valleys of the Manikoot and Brahmakoot peaks.',
      },
    ],
    history: {
      tagline: 'Gateway to the Garhwal Himalayas & Ancient Sanctuary of Sages',
      originStory:
        'The name "Rishikesh" is derived from Hrishikesha, an ancient Sanskrit epithet of Lord Vishnu meaning "Lord of the Senses." According to mythological lore, the revered Sage Raibhya performed intense austerities on the banks of the Ganges. Pleased by his devotion, Vishnu appeared in his divine form as Hrishikesha. In the Ramayana epic, Lord Rama performed penance here after slaying the demon king Ravana, while his brother Lakshmana crossed the roaring river on a jute rope bridge—the sacred site of today’s iconic Lakshman Jhula.',
      culturalSignificance:
        'For thousands of years, Rishikesh has served as the sacred threshold to the Char Dham pilgrimage (Badrinath, Kedarnath, Gangotri, Yamunotri). The town is renowned globally as the Yoga Capital of the World, attracting masters, seekers, and yogis from across continents. By municipal ordinance, the holy quarters are strictly vegetarian and alcohol-free, maintaining a spiritual sanctuary alongside high-adrenaline river sports.',
      architectureAndCulture:
        'Ashram spires and ancient stone ghats line both riverbanks, connected by iconic suspension bridges. Evenings are transformed by the synchronized resonance of temple bells, conch shells, and the flickering brass lamps of the Triveni Ghat Maha Aarti.',
      milestones: [
        {
          period: 'Ancient Vedic Era',
          title: 'Forest Hermitages on Ganga',
          description:
            'Vedic rishis established gurukuls and meditation caves along the pristine rapids of the Ganges.',
        },
        {
          period: '8th Century CE',
          title: 'Bharat Mandir Consecrated',
          description:
            'Adi Shankaracharya consecrated the historic Bharat Mandir temple, consolidating Rishikesh as a prime Vedic pilgrimage hub.',
        },
        {
          period: '1929',
          title: 'Erection of Lakshman Jhula',
          description:
            'British colonial engineers rebuilt the historic rope crossing into the 450-foot iron suspension bridge, connecting Pauri Garhwal to Tehri Garhwal.',
        },
        {
          period: '1968',
          title: 'The Beatles Transcendental Session',
          description:
            'The Beatles stayed at Maharishi Mahesh Yogi’s Chaurasi Kutia ashram, composing 48 legendary tracks for the White Album and catapulting Rishikesh to worldwide fame.',
        },
        {
          period: '2000s–Present',
          title: 'Adventure Capital Revolution',
          description:
            'Pioneered India’s premier Grade IV rafting runs, cliff jumps, and Asia’s leading fixed-platform bungee jump, seamlessly blending spirituality with extreme sports.',
        },
      ],
      funFact:
        'The Beatles wrote nearly all songs on the "White Album" in Rishikesh during their spring 1968 retreat at the hillside Chaurasi Kutia ashram.',
    },
    stays: [
      {
        id: 'rsh-stay-1',
        name: 'Riverside Luxury Retreat & Glass Spa',
        location: 'Tapovan, Rishikesh',
        pricePerNight: 6499,
        priceDisplay: '₹6,499',
        rating: 4.8,
        reviewsCount: 142,
        image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80',
        vibeTag: 'River Facing ✨',
        amenities: ['Ganges infinity deck', 'Heated pool', 'Free breakfast buffet', 'Ayurvedic Spa'],
        description:
          'Set directly over the emerald bend of the Ganges with panoramic balcony views, silent morning yoga sessions, and sound bath therapies.',
      },
      {
        id: 'rsh-stay-2',
        name: 'Camp Ganga Valley Stargazer Domes',
        location: 'Shivpuri, Rishikesh',
        pricePerNight: 2200,
        priceDisplay: '₹2,200',
        rating: 4.6,
        reviewsCount: 98,
        image: 'https://images.unsplash.com/photo-1504851149312-7a075b496cc7?w=800&q=80',
        vibeTag: 'Acoustic Bonfire 🔥',
        amenities: ['Riverside bonfire & music', 'All meals included', 'Geodesic star domes', 'Volleyball sand pit'],
        description:
          'Riverside glamping nestled under pine-covered cliffs. Gather around night bonfires with live acoustic guitars and wake up to river rapids.',
      },
      {
        id: 'rsh-stay-3',
        name: 'Aloha Boutique Ganges Suites',
        location: 'Tapovan By-Pass, Rishikesh',
        pricePerNight: 5800,
        priceDisplay: '₹5,800',
        rating: 4.7,
        reviewsCount: 210,
        image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800&q=80',
        vibeTag: 'Luxury Suites 🌊',
        amenities: ['Private cliff balconies', 'Infinity pool', 'High-speed Wi-Fi', 'Artisanal cafe'],
        description:
          'Perched upon the hills overlooking the river gorge, Aloha offers contemporary comfort with direct foothill trail access.',
      },
    ],
    adventures: [
      {
        id: 'rsh-adv-1',
        name: 'Grade IV White Water Rafting (16 KM)',
        location: 'Shivpuri to NIM Beach',
        difficulty: 'Moderate',
        duration: '3–4 Hours',
        pricePerPerson: 3999,
        priceDisplay: '₹3,999',
        rating: 4.9,
        reviewsCount: 318,
        image: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800&q=80',
        vibeTag: 'High Adrenaline 🌊',
        highlights: ['GoPro 4K footage included', 'Cliff jump & body surf', 'Certified IRF river guides'],
        description:
          'Tackle legendary rapids like Roller Coaster, Golf Course, and Club House along the surging waters of the sacred Ganges.',
      },
      {
        id: 'rsh-adv-2',
        name: 'India’s Highest Bungee Jump (83M)',
        location: 'Mohan Chatti, Rishikesh',
        difficulty: 'Extreme',
        duration: '1–2 Hours',
        pricePerPerson: 5200,
        priceDisplay: '₹5,200',
        rating: 4.9,
        reviewsCount: 245,
        image: 'https://images.unsplash.com/photo-1586348943529-beaae6c28db9?w=800&q=80',
        vibeTag: 'Bucket List 🚀',
        highlights: ['83m cantilever drop', 'Jump certificate & badge', 'New Zealand safety standards'],
        description:
          'Leap off a steel cantilever fixed 83 meters above the rocky Hyul river bed. India’s undisputed holy grail of adrenaline.',
      },
      {
        id: 'rsh-adv-3',
        name: 'Giant Over-The-River Zipline',
        location: 'Shivpuri Valley',
        difficulty: 'Easy',
        duration: '1 Hour',
        pricePerPerson: 1999,
        priceDisplay: '₹1,999',
        rating: 4.7,
        reviewsCount: 160,
        image: 'https://images.unsplash.com/photo-1530374036894-16864fb63b8e?w=800&q=80',
        vibeTag: 'Valley Flight 🦅',
        highlights: ['Fly at 60 km/h', 'Dual tandem cables', 'Stunning bird’s-eye river canyon views'],
        description:
          'Soar 70 meters above the frothing white water rapids strapped into an aerodynamic harness with panoramic foothill vistas.',
      },
    ],
    nearbyPlaces: [
      {
        id: 'rsh-near-1',
        name: 'The Beatles Ashram (Chaurasi Kutia)',
        distance: '4 km from Ram Jhula',
        travelTime: '15 mins drive / scenic forest walk',
        bestTime: 'Morning or late afternoon (09:00 AM – 04:00 PM)',
        category: 'Heritage',
        image: 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=800&q=80',
        rating: 4.8,
        vibeTag: 'Psychedelic Domes 🎶',
        highlights: ['84 stone meditation caverns', 'Vibrant global street art', 'Beatles Cathedral gallery', 'Quiet jungle atmosphere'],
        description:
          'Hidden inside Rajaji Tiger Reserve, this mystic ashram features stone egg-shaped meditation pods where John, Paul, George, and Ringo composed legendary melodies.',
        entryFee: '₹150 for Indians / ₹600 for foreigners',
        numericPrice: 150,
      },
      {
        id: 'rsh-near-2',
        name: 'Neer Garh Multi-Tiered Waterfall',
        distance: '6 km uphill from Tapovan',
        travelTime: '20 mins scooter / cab + 20 min hike',
        bestTime: 'Early morning for crystal turquoise pools',
        category: 'Waterfall',
        image: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=800&q=80',
        rating: 4.7,
        vibeTag: 'Natural Plunge Pool 💦',
        highlights: ['3 tiered freshwater falls', 'Bamboo footbridges', 'Wild jungle trails', 'Refreshing natural dip'],
        description:
          'A three-tiered cascading mountain torrent crashing into natural rock pools. Ideal for cool dips, butterfly watching, and hillside Maggie stops.',
        entryFee: '₹30 Forest department pass',
        numericPrice: 30,
      },
      {
        id: 'rsh-near-3',
        name: 'Kunjapuri Devi Sunrise Temple',
        distance: '26 km from Rishikesh',
        travelTime: '55 mins drive through pine ridges',
        bestTime: '05:00 AM for dramatic Himalayan sunrise',
        category: 'Sacred',
        image: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&q=80',
        rating: 4.9,
        vibeTag: '360° Mountain Dawn ☀️',
        highlights: ['1,665m altitude vantage point', 'Snow peaks: Chaukhamba & Swargarohini', 'Sacred Shakti Peeth'],
        description:
          'Perched upon a jagged Himalayan ridge, Kunjapuri offers a 360-degree spectacle of morning sunlight illuminating the snow-clad Garhwal peaks and the shimmering Ganges.',
        entryFee: 'Free entry (Parking ₹50)',
        numericPrice: 0,
      },
      {
        id: 'rsh-near-4',
        name: 'Vashishta Guha (Ancient Subterranean Cave)',
        distance: '21 km on Badrinath Highway',
        travelTime: '35 mins drive',
        bestTime: 'Afternoon for profound silence',
        category: 'Sacred',
        image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80',
        rating: 4.8,
        vibeTag: 'Absolute Stillness 🧘',
        highlights: ['3,000-year-old subterranean chamber', 'Aroma of burning dhoop', 'Private white sand river beach'],
        description:
          'The sacred subterranean cave where Sage Vashishta, one of the Saptarishis, is believed to have meditated. The utter silence inside is revered by meditators worldwide.',
        entryFee: 'Free admission',
        numericPrice: 0,
      },
      {
        id: 'rsh-near-5',
        name: 'Triveni Ghat Evening Maha Aarti',
        distance: 'In City Center',
        travelTime: 'Walking distance / 10 mins auto',
        bestTime: '06:00 PM – 07:15 PM daily',
        category: 'Sacred',
        image: 'https://images.unsplash.com/photo-1588083949404-c4f1ed1323b3?w=800&q=80',
        rating: 4.9,
        vibeTag: 'Flames & Chants 🔥',
        highlights: ['Synchronized multi-tiered brass diyas', 'Vedic chants and conch horns', 'Floating leaf lamps on Ganga'],
        description:
          'The holy confluence of three sacred subterranean rivers where hundreds gather every sunset as priests swing giant fiery lamps to Vedic hymns.',
        entryFee: 'Free (Donations optional)',
        numericPrice: 0,
      },
    ],
    hiddenGems: [
      {
        id: 'rsh-gem-1',
        name: 'Goa Beach on the Ganges',
        category: 'Secret Beach',
        tag: 'Secret Cliff Bay',
        image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
        distance: '4.5 km from Laxman Jhula',
        description: 'A secluded powdery white sand beach nestled behind rocky cliff faces. Turquoise calm waters and no commercial stalls.',
        tip: 'Take the narrow dirt trail behind the old ashram. Best visited at sunset with a notebook.'
      },
      {
        id: 'rsh-gem-2',
        name: 'Vashishta Guha Silence Cave',
        category: 'Ancient Sanctuary',
        tag: '3,000-Year Cave',
        image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80',
        distance: '21 km uphill on Badrinath Rd',
        description: 'A dark subterranean cave filled with burning dhoop and absolute deafening silence where ancient sages meditated.',
        tip: 'Remove shoes at the banyan tree. The private rocky riverbank below is pure paradise.'
      },
      {
        id: 'rsh-gem-3',
        name: 'Patna Waterfall Limestone Caverns',
        category: 'Hidden Trail',
        tag: 'Limestone Trail',
        image: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=800&q=80',
        distance: '5 km past Garud Chatti',
        description: 'A hidden cascade pouring over porous limestone formations with shallow secret rock pools deep within Rajaji forest.',
        tip: 'Wear sturdy grip sandals. Trek takes 20 mins through dense forest canopy.'
      }
    ],
    timeline: {
      heading: 'Your Rishikesh Day',
      slots: [
        {
          time: '07:00 AM',
          title: 'Ganga Sunrise Yoga',
          subtitle: 'Tapovan Ghats',
          icon: '🧘',
          tag: 'Mindfulness',
          highlightImage: 'https://images.unsplash.com/photo-1545389336-cf090694435e?w=800&q=80',
          description: 'Awaken with riverside pranayama and sunrise meditation.'
        },
        {
          time: '10:00 AM',
          title: 'Shivpuri Grade IV Rafting',
          subtitle: 'White Water Rapids',
          icon: '🌊',
          tag: 'Adrenaline',
          highlightImage: 'https://images.unsplash.com/photo-1530866495561-508c9777148f?w=800&q=80',
          description: 'Conquer Golf Course and Roller Coaster rapids with certified river captains.'
        },
        {
          time: '02:00 PM',
          title: 'Riverside Treehouse Cafe',
          subtitle: 'Little Buddha Cafe',
          icon: '🥗',
          tag: 'Culinary Break',
          highlightImage: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80',
          description: 'Wood-fired pizzas, fresh cold-pressed juice, and mountain river views.'
        },
        {
          time: '05:00 PM',
          title: 'Jhula Sunset Walk',
          subtitle: 'Suspension Bridges',
          icon: '🌅',
          tag: 'Golden Hour',
          highlightImage: 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=800&q=80',
          description: 'Golden hour stroll across the iron suspension bridge above the emerald river.'
        },
        {
          time: '07:00 PM',
          title: 'Triveni Maha Aarti',
          subtitle: 'Sacred Fire Ritual',
          icon: '🔥',
          tag: 'Sacred Ritual',
          highlightImage: 'https://images.unsplash.com/photo-1588083949404-c4f1ed1323b3?w=800&q=80',
          description: 'Reverberating conch horns and giant multi-tiered brass flame lamps.'
        }
      ]
    },
    localExperiences: [
      {
        id: 'rsh-exp-1',
        title: 'Sunrise Ganga Meditation & Sound Healing',
        category: 'Spiritual Wellness',
        duration: '2 Hours',
        image: 'https://images.unsplash.com/photo-1545389336-cf090694435e?w=800&q=80',
        price: '₹799',
        rating: 4.9,
        description: 'Tibetan singing bowls and silent riverside meditation on white sand.'
      },
      {
        id: 'rsh-exp-2',
        title: 'Vashishta Cave Ancient Silence Walk',
        category: 'Vedic Immersion',
        duration: '3 Hours',
        image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80',
        price: '₹999',
        rating: 4.8,
        description: '3,000-year-old subterranean meditation cave followed by river shore walk.'
      },
      {
        id: 'rsh-exp-3',
        title: 'Ganga Maha Aarti VIP Lamp Ritual',
        category: 'Sacred Ritual',
        duration: '2 Hours',
        image: 'https://images.unsplash.com/photo-1588083949404-c4f1ed1323b3?w=800&q=80',
        price: '₹599',
        rating: 4.9,
        description: 'Reserved front-row ghat seating with temple priests swinging fiery brass lamps.'
      },
      {
        id: 'rsh-exp-4',
        title: 'Himalayan Herbal Tea & Garhwali Cooking',
        category: 'Culinary Heritage',
        duration: '3.5 Hours',
        image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80',
        price: '₹1,499',
        rating: 4.7,
        description: 'Harvest mountain greens and learn authentic Mandua roti and local recipes.'
      }
    ],
    food: [
      {
        id: 'rsh-food-1',
        name: 'Little Buddha Cafe',
        cuisine: 'Riverside Treehouse & Continental',
        priceRange: '₹₹ (₹400 for two)',
        rating: 4.8,
        location: 'Tapovan, Rishikesh',
        image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&q=80',
        mustTry: 'Wood-fired Pizza & Herbal Masala Chai',
        description: 'Leafy multi-level treehouse directly overlooking whitewater rafters on the Ganges.'
      },
      {
        id: 'rsh-food-2',
        name: 'The 60’s Beatles Cafe',
        cuisine: 'Vegan Bakery & Coffee',
        priceRange: '₹₹ (₹500 for two)',
        rating: 4.7,
        location: 'Paonta Sahib Rd, Tapovan',
        image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80',
        mustTry: 'Banoffee Pie & Cold Brew Shake',
        description: 'Vinyl records, Beatles memorabilia on brick walls, and breezy balcony tables.'
      },
      {
        id: 'rsh-food-3',
        name: 'Chotiwala Heritage Restaurant',
        cuisine: 'Authentic 1958 Pure Veg Thali',
        priceRange: '₹ (₹300 for two)',
        rating: 4.6,
        location: 'Swarg Ashram, Ram Jhula',
        image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&q=80',
        mustTry: 'Special Royal Thali & Gulab Jamun',
        description: 'Legendary institution serving pilgrims and foodies since 1958.'
      },
      {
        id: 'rsh-food-4',
        name: 'Pahadi Rasoi & Garhwali Dhaba',
        cuisine: 'Mountain Herbal Cuisine',
        priceRange: '₹ (₹250 for two)',
        rating: 4.9,
        location: 'Near Geeta Bhawan, Rishikesh',
        image: 'https://images.unsplash.com/photo-1567337710282-00832b415979?w=800&q=80',
        mustTry: 'Kafli, Chainsoo & Mandua Roti',
        description: 'Slow-cooked lentils in iron pots with wild Himalayan herb seasonings.'
      }
    ],
    mapMarkers: [
      {
        id: 'rsh-map-1',
        name: 'Shivpuri Whitewater Rafting Launch',
        type: 'adventure',
        categoryLabel: 'Adventure 🌊',
        latRatio: 28,
        lngRatio: 35,
        rating: 4.9,
        price: '₹1,499',
        distance: '16 km upstream',
        image: 'https://images.unsplash.com/photo-1530866495561-508c9777148f?w=600&q=75',
        shortDesc: 'Grade III & IV rapids starting point down the turquoise Ganga.'
      },
      {
        id: 'rsh-map-2',
        name: 'Mohanchatti Fixed Bungee Platform',
        type: 'adventure',
        categoryLabel: 'Adrenaline 🧗',
        latRatio: 20,
        lngRatio: 75,
        rating: 4.9,
        price: '₹3,700',
        distance: '24 km deep valley',
        image: 'https://images.unsplash.com/photo-1586348943529-beaae6c28db9?w=600&q=75',
        shortDesc: '83m cantilever drop above the rocky Hyul riverbed.'
      },
      {
        id: 'rsh-map-3',
        name: 'Riverside Luxury Retreat & Glass Spa',
        type: 'stay',
        categoryLabel: 'Boutique Stay 🏨',
        latRatio: 52,
        lngRatio: 42,
        rating: 4.8,
        price: '₹6,499 / night',
        distance: 'Tapovan hillside',
        image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=75',
        shortDesc: 'Infinity pool and balcony views directly over the turquoise river bend.'
      },
      {
        id: 'rsh-map-4',
        name: 'Camp Ganga Valley Stargazer Domes',
        type: 'stay',
        categoryLabel: 'Riverside Camp 🏕️',
        latRatio: 38,
        lngRatio: 22,
        rating: 4.6,
        price: '₹2,200 / night',
        distance: 'Shivpuri riverbank',
        image: 'https://images.unsplash.com/photo-1504851149312-7a075b496cc7?w=600&q=75',
        shortDesc: 'Glamping domes under starry mountain skies with acoustic bonfires.'
      },
      {
        id: 'rsh-map-5',
        name: 'The Beatles Ashram (Chaurasi Kutia)',
        type: 'must_visit',
        categoryLabel: 'Must Visit 📍',
        latRatio: 65,
        lngRatio: 68,
        rating: 4.8,
        price: '₹150 entry',
        distance: 'Rajaji Tiger Reserve',
        image: 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=75',
        shortDesc: '84 stone meditation caves covered with graffiti art in dense jungle.'
      },
      {
        id: 'rsh-map-6',
        name: 'Triveni Ghat Evening Maha Aarti',
        type: 'must_visit',
        categoryLabel: 'Sacred 🪔',
        latRatio: 80,
        lngRatio: 48,
        rating: 4.9,
        price: 'Free',
        distance: 'Rishikesh Town',
        image: 'https://images.unsplash.com/photo-1588083949404-c4f1ed1323b3?w=600&q=75',
        shortDesc: 'Daily sunset fire ritual with rhythmic Vedic chanting and floating lamps.'
      },
      {
        id: 'rsh-map-7',
        name: 'Little Buddha Treehouse Cafe',
        type: 'food',
        categoryLabel: 'Cafe 🥗',
        latRatio: 56,
        lngRatio: 48,
        rating: 4.8,
        price: '₹400 for two',
        distance: 'Laxman Jhula',
        image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&q=75',
        shortDesc: 'Floor seating over the river serving fresh pizzas, shakes, and herbal tea.'
      }
    ],
    reviews: [
      {
        id: 'rsh-rev-1',
        userName: 'Aarav Malhotra',
        userCity: 'Bengaluru',
        rating: 5,
        tripType: 'Group of Friends 🎒',
        date: 'October 2026',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80',
        comment: 'The Grade IV rafting through Golf Course rapid was insane! TripJugaadu booked our riverside camp in Shivpuri and connected our whole trip into one checkout.'
      },
      {
        id: 'rsh-rev-2',
        userName: 'Meera Sengupta',
        userCity: 'Kolkata',
        rating: 5,
        tripType: 'Solo Traveler 🧘',
        date: 'November 2026',
        avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&q=80',
        comment: 'Waking up to the sunrise meditation on Tapovan ghats and attending the Triveni Maha Aarti gave me goosebumps. Utterly magical.'
      },
      {
        id: 'rsh-rev-3',
        userName: 'Kabir & Sanjana',
        userCity: 'Mumbai',
        rating: 5,
        tripType: 'Adventure Couple 🧗',
        date: 'September 2026',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80',
        comment: 'We did the 83-meter bungee jump at Mohanchatti followed by sunset at The Beatles Ashram. The itinerary flow suggested was seamless!'
      }
    ],
    relatedDestinations: [
      {
        id: 'tehri',
        name: 'Tehri',
        state: 'Uttarakhand',
        vibe: 'Emerald Lake & Jet Skiing 🚤',
        image: 'https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?w=800&q=80',
        distanceFromHere: '75 km (2.5 hrs scenic drive)'
      },
      {
        id: 'manali',
        name: 'Manali',
        state: 'Himachal Pradesh',
        vibe: 'Pine Valleys & High Passes 🏔️',
        image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=800&q=80',
        distanceFromHere: '480 km (Overnight mountain bus)'
      },
      {
        id: 'kasol',
        name: 'Kasol',
        state: 'Himachal Pradesh',
        vibe: 'Parvati River & Hippie Cafes 🌲',
        image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80',
        distanceFromHere: '450 km (Parvati Valley)'
      },
      {
        id: 'mussoorie',
        name: 'Mussoorie',
        state: 'Uttarakhand',
        vibe: 'Queen of Hills & Mist 👑',
        image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=800&q=80',
        distanceFromHere: '78 km (2 hrs drive)'
      }
    ]
  },

  manali: {
    id: 'manali',
    name: 'Manali',
    state: 'Himachal Pradesh',
    elevation: '2,050 m (6,726 ft)',
    bestSeason: 'October to June',
    weather: '❄️ 4° Chilly',
    heroImage: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=1600&q=85',
    intro:
      'A sanctuary of soaring cedar forests, apple orchards, and glacier-carved peaks. From the cobblestone bohemian alleys of Old Manali to the high passes of Rohtang, Manali is the crown jewel of Himachal.',
    history: {
      tagline: 'The Mythological Valley of the Gods & Ancient Himalayan Silk Haven',
      originStory:
        'Manali is named after the ancient sage and lawgiver Manu. According to Hindu mythology, after a celestial deluge submerged the entire planet, Manu’s ark safely came to rest atop the peaks of the Kullu Valley. Manu stepped off the vessel in Manali to recreate human civilization, sanctifying the region as "Manu-Alaya" (The Abode of Manu). Old Manali still preserves the ancient wood-and-stone temple dedicated solely to Sage Manu.',
      culturalSignificance:
        'Strategically situated along the ancient trans-Himalayan caravan route connecting Punjab to Ladakh, Tibet, and Yarkand through the Karakoram passes. Kullu kings ruled from nearby Naggar, while mountain communities developed rich Kathkuni earthquake-resistant cedar-and-slate architecture and vibrant folk dance traditions centered around village deities (Devtas).',
      architectureAndCulture:
        'Famous for multi-tiered pagoda temples like Hadimba Devi, constructed without nails from massive deodar trunks. Manali’s culture blends centuries-old Himachali agrarian rhythms with a thriving contemporary backpacking and winter sports lifestyle.',
      milestones: [
        {
          period: 'Pre-Historic Era',
          title: 'Legend of Manu’s Ark',
          description:
            'Sage Manu lands his divine ark in the valley after the great cosmic deluge to restore mortal humanity.',
        },
        {
          period: '1553 CE',
          title: 'Hadimba Temple Erected',
          description:
            'Raja Bahadur Singh commissioned the 4-tiered pagoda temple dedicated to Goddess Hadimba in the Dhungri deodar forest.',
        },
        {
          period: '1890s',
          title: 'British Apple Orchards Planted',
          description:
            'Captain R.C. Lee introduced the first British Royal Delicious apple saplings, turning the valley into the apple capital of India.',
        },
        {
          period: '1970s–1990s',
          title: 'Bohemian Backpacking Mecca',
          description:
            'Old Manali emerged as an international artists haven and trailhead for trans-Himalayan expeditions to Spiti and Ladakh.',
        },
        {
          period: '2020',
          title: 'Inauguration of Atal Tunnel',
          description:
            'The 9.02 km engineering wonder opened year-round high-speed access beneath the Rohtang Pass into the surreal valley of Lahaul.',
        },
      ],
      funFact:
        'The Atal Tunnel under Rohtang Pass is the longest highway tunnel above 10,000 feet in the world, shaving 4–5 hours off the journey to Lahaul!',
    },
    stays: [
      {
        id: 'mnl-stay-1',
        name: 'Snow Pine Mountain Lodge & Fireplace',
        location: 'Old Manali, Himachal',
        pricePerNight: 4999,
        priceDisplay: '₹4,999',
        rating: 4.8,
        reviewsCount: 175,
        image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80',
        vibeTag: 'Cozy Hearth 🔥',
        amenities: ['Stone wood-burning hearth', 'Apple orchard garden', 'High-speed fiber Wi-Fi', 'Breakfast included'],
        description:
          'Traditional deodar timber construction with sweeping views of the snow-clad Rohtang range and evening acoustic bonfires.',
      },
      {
        id: 'mnl-stay-2',
        name: 'Whispering Deodars Glass Chalet',
        location: 'Solang Valley Road',
        pricePerNight: 7200,
        priceDisplay: '₹7,200',
        rating: 4.9,
        reviewsCount: 112,
        image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80',
        vibeTag: 'Stargazer Chalet ✨',
        amenities: ['Glass ceiling for night skies', 'Jacuzzi with valley view', 'Private butler', 'Heated floors'],
        description:
          'Floor-to-ceiling glass chalets nestled deep within private deodar woods with uninterrupted stargazing and heated comforts.',
      },
    ],
    adventures: [
      {
        id: 'mnl-adv-1',
        name: 'Hampta Pass Alpine Trekking (14,100 FT)',
        location: 'Manali to Spiti Valley',
        difficulty: 'Extreme',
        duration: '4–5 Days',
        pricePerPerson: 8499,
        priceDisplay: '₹8,499',
        rating: 4.9,
        reviewsCount: 220,
        image: 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=800&q=80',
        vibeTag: 'High Altitude 🏔️',
        highlights: ['Dramatic transition from green Kullu to desert Spiti', 'Campsites at Balu Ka Ghera', 'Chandra Taal lake visit'],
        description:
          'One of India’s most dramatic crossover treks, shifting rapidly from lush pine meadows to the stark, barren rockscapes of Spiti.',
      },
      {
        id: 'mnl-adv-2',
        name: 'Tandem Paragliding at Solang Valley',
        location: 'Solang Valley, Manali',
        difficulty: 'Moderate',
        duration: '30–45 Mins',
        pricePerPerson: 3200,
        priceDisplay: '₹3,200',
        rating: 4.8,
        reviewsCount: 280,
        image: 'https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?w=800&q=80',
        vibeTag: 'Glider Flight 🪂',
        highlights: ['Launch from 8,500 ft ridge', 'GoPro HD video capture', 'Thermal soaring over pine canopy'],
        description:
          'Catch mountain thermals with an experienced tandem pilot and soar like a golden eagle with 360-degree views of Himalayan glaciers.',
      },
    ],
    nearbyPlaces: [
      {
        id: 'mnl-near-1',
        name: 'Atal Tunnel & Sissu Glacial Waterfall',
        distance: '28 km from Manali',
        travelTime: '45 mins via Atal Tunnel',
        bestTime: '10:00 AM – 03:00 PM',
        category: 'Waterfall',
        image: 'https://images.unsplash.com/photo-1598091383021-15ddea10925d?w=800&q=80',
        rating: 4.9,
        vibeTag: 'Lahaul Magic ❄️',
        highlights: ['Pass under 9km engineering wonder', '50m glacial waterfall dropping into river', 'Stark willow-lined valley of Lahaul'],
        description:
          'Drive through the mountain belly to emerge in the dramatic barren wonder of Lahaul, where Sissu’s giant waterfall drops from hanging glaciers.',
        entryFee: 'Free (Green Tax applicable for outstation vehicles)',
        numericPrice: 0,
      },
      {
        id: 'mnl-near-2',
        name: 'Jogini Waterfall Alpine Hike',
        distance: '4 km from Old Manali',
        travelTime: '15 mins drive to Vashisht + 40 min pine hike',
        bestTime: 'Morning before midday sunshine',
        category: 'Waterfall',
        image: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=800&q=80',
        rating: 4.8,
        vibeTag: 'Pine Forest Trail 🌲',
        highlights: ['Trek through ancient deodars & apple orchards', 'Natural mist shower', 'Vashisht hot sulfur springs at base'],
        description:
          'A scenic mountain trail starting from the sulfur springs of Vashisht village, winding through apple groves to a breathtaking 150-foot waterfall cascade.',
        entryFee: 'Free entry',
        numericPrice: 0,
      },
      {
        id: 'mnl-near-3',
        name: 'Solang Valley Thrill Bowl',
        distance: '14 km from Manali Mall',
        travelTime: '30 mins drive',
        bestTime: 'Morning for quad biking, paragliding, & zorbing',
        category: 'Valley',
        image: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&q=80',
        rating: 4.7,
        vibeTag: 'Adrenaline Bowl ⚡',
        highlights: ['Giant zorbing downhill spheres', 'All-terrain quad bike tracks', 'Ropeway cable car to mountain viewpoint'],
        description:
          'A massive mountain meadow enclosed by snow-capped peaks that serves as the adventure hub for paragliding, zorbing, and winter skiing.',
        entryFee: 'Free entry (Activities priced individually)',
        numericPrice: 0,
      },
      {
        id: 'mnl-near-4',
        name: 'Naggar Castle & Roerich Estate',
        distance: '21 km south of Manali',
        travelTime: '45 mins along the left bank road',
        bestTime: '11:00 AM – 04:00 PM',
        category: 'Heritage',
        image: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?w=800&q=80',
        rating: 4.8,
        vibeTag: 'Ancient Timber Palace 🏰',
        highlights: ['500-year-old Kathkuni wood-and-stone palace', 'Panoramic Beas valley views', 'Famous Russian mystic painter museum'],
        description:
          'Built by Raja Sidh Singh in 1460, this magnificent medieval castle withstood major earthquakes thanks to traditional interlocking timber craftsmanship.',
        entryFee: '₹30 Palace entry / ₹50 Roerich museum',
        numericPrice: 30,
      },
    ],
  },

  goa: {
    id: 'goa',
    name: 'Goa',
    state: 'Goa',
    elevation: '0 – 1,022 m (Sea Level to Sahyadris)',
    bestSeason: 'October to April',
    weather: '☀️ 28° Sunny',
    heroImage: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=1600&q=85',
    intro:
      'Where golden Arabian Sea sands meet 450 years of Portuguese architecture, spicy coastal curries, and the laid-back coastal philosophy of sussegado.',
    history: {
      tagline: 'Sun-Kissed Coast, Indo-Portuguese Heritage & Sussegado',
      originStory:
        'In Hindu mythology, Sage Parashurama (the sixth avatar of Vishnu) stood atop the Western Ghats and shot a sacred arrow into the Arabian Sea. The ocean receded up to where the arrow struck, creating the fertile coastal Eden of Govapuri or Gomantak. In ancient times, Goa was celebrated as a wealthy merchant harbor known to Sumerians, Phoenicians, and Greeks.',
      culturalSignificance:
        'Captured by Portuguese commander Afonso de Albuquerque in 1510 from the Adil Shahi Sultanate of Bijapur, Goa became the capital of the Portuguese Empire in the East for 451 years until liberated in 1961. This long Latin chapter gave birth to a singular Indo-Portuguese culture: baroque cathedrals, Konkani fado ballads, azulejo hand-painted tiles, and fiery vindaloo.',
      architectureAndCulture:
        'Goa is divided between the bustling, energetic beaches of the North and the serene, pastel-colored colonial towns and virgin coastlines of the South. Sussegado—a Portuguese-derived term for a peaceful, unhurried enjoyment of life—remains the beating heart of local culture.',
      milestones: [
        {
          period: '3rd Century BCE',
          title: 'Mauryan & Buddhist Roots',
          description:
            'Emperor Ashoka brought Buddhism to the coast; ancient rock-cut caves and trade outposts flourished at Rivona.',
        },
        {
          period: '1510 CE',
          title: 'Portuguese Conquest',
          description:
            'Afonso de Albuquerque captures Goa, making it the opulent "Rome of the East" and hub of the global spice trade.',
        },
        {
          period: '1605 CE',
          title: 'Basilica of Bom Jesus Built',
          description:
            'Consecrated as a masterpiece of baroque Jesuit architecture, enshrining the mortal remains of St. Francis Xavier.',
        },
        {
          period: '1961',
          title: 'Operation Vijay & Liberation',
          description:
            'Indian armed forces ended 451 years of Portuguese colonial rule, seamlessly integrating Goa into the Indian Republic.',
        },
        {
          period: '2000s–Present',
          title: 'Global Gastronomy & Surf Sanctuary',
          description:
            'Evolved into a world-renowned destination for artisanal coffee, farm-to-table dining, kitesurfing, and boutique heritage stays.',
        },
      ],
      funFact:
        'Goa has more than 7,000 licensed heritage taverns and distilleries that produce Feni, an indigenous spirit distilled from cashew apples and coconut toddy!',
    },
    stays: [
      {
        id: 'goa-stay-1',
        name: 'Portuguese Heritage Villa & Private Pool',
        location: 'Assagao, North Goa',
        pricePerNight: 9200,
        priceDisplay: '₹9,200',
        rating: 4.8,
        reviewsCount: 160,
        image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=800&q=80',
        vibeTag: 'Colonial Luxury 🌴',
        amenities: ['Private courtyard pool', 'High ceilings & red oxide floors', 'Chef on call', 'Lush garden bar'],
        description:
          'A restored 18th-century Portuguese estate set in sleepy Assagao with antique oyster-shell windows, verandahs, and private plunge pool.',
      },
      {
        id: 'goa-stay-2',
        name: 'Bayfront Beach Cabanas & Sunset Lounge',
        location: 'Morjim Beach, Goa',
        pricePerNight: 4500,
        priceDisplay: '₹4,500',
        rating: 4.6,
        reviewsCount: 190,
        image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
        vibeTag: 'Barefoot Beach 🏖️',
        amenities: ['Direct sand access', 'Olive Ridley turtle nesting zone', 'Sunset cocktail deck', 'Free daily yoga'],
        description:
          'Step directly from your wooden cabana onto the golden sands of Morjim. Enjoy candle-lit beach dinners and ocean breezes.',
      },
    ],
    adventures: [
      {
        id: 'goa-adv-1',
        name: 'Scuba Diving & Dolphin Cruise at Grande Island',
        location: 'Grande Island, Arabian Sea',
        difficulty: 'Easy',
        duration: '3–4 Hours',
        pricePerPerson: 4500,
        priceDisplay: '₹4,500',
        rating: 4.7,
        reviewsCount: 310,
        image: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&q=80',
        vibeTag: 'Coral Reefs 🐠',
        highlights: ['PADI certified dive master', 'Underwater video recording included', 'Dolphin spotting cruise on the way'],
        description:
          'Explore shallow coral formations, shipwrecks, and vibrant schools of angel fish and parrot fish in the warm waters off Grande Island.',
      },
      {
        id: 'goa-adv-2',
        name: 'Kitesurfing & Stand-Up Paddleboard Course',
        location: 'Morjim & Chapora Estuary',
        difficulty: 'Moderate',
        duration: '2 Hours',
        pricePerPerson: 3800,
        priceDisplay: '₹3,800',
        rating: 4.8,
        reviewsCount: 145,
        image: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?w=800&q=80',
        vibeTag: 'Wind & Waves 🏄',
        highlights: ['Wind theory & harness control', 'Calm estuary training waters', 'IKO certified safety gear'],
        description:
          'Harness the coastal crosswinds of the Chapora river estuary for high-speed kitesurfing and serene paddleboarding through mangroves.',
      },
    ],
    nearbyPlaces: [
      {
        id: 'goa-near-1',
        name: 'Dudhsagar Four-Tiered Waterfalls',
        distance: '65 km from Panaji',
        travelTime: '1 hr 45 min drive + 4x4 jungle jeep safari',
        bestTime: '08:30 AM – 02:00 PM (Oct – May)',
        category: 'Waterfall',
        image: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=800&q=80',
        rating: 4.9,
        vibeTag: 'Sea of Milk 🌊',
        highlights: ['310-meter cascading spectacle', 'Train bridge over misty roaring falls', 'Bhagwan Mahaveer Wildlife Sanctuary safari'],
        description:
          'One of India’s tallest and most majestic waterfalls, cascading down a sheer vertical cliff face looking like streams of frothing white milk.',
        entryFee: '₹50 entry + shared jeep fee (approx ₹500/person)',
        numericPrice: 550,
      },
      {
        id: 'goa-near-2',
        name: 'Fontainhas Latin Heritage Quarter',
        distance: 'In Panaji City',
        travelTime: 'Walking tour in heart of capital',
        bestTime: '04:00 PM – 06:30 PM for sunset golden hour photography',
        category: 'Heritage',
        image: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?w=800&q=80',
        rating: 4.8,
        vibeTag: 'Pastel Streetscape 🎨',
        highlights: ['Mustard yellow & indigo Portuguese villas', 'Traditional azulejo street plaques', 'Historic bakeries & fado cafes'],
        description:
          'Asia’s only Latin Quarter, maintaining original 18th-century Portuguese architecture with red-tiled roofs, wrought-iron balconies, and cobblestone lanes.',
        entryFee: 'Free walking district',
        numericPrice: 0,
      },
      {
        id: 'goa-near-3',
        name: 'Chapora Fort & Vagator Clifftop',
        distance: '18 km from Panaji',
        travelTime: '35 mins drive',
        bestTime: '05:30 PM for legendary sunset views',
        category: 'Viewpoint',
        image: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=800&q=80',
        rating: 4.7,
        vibeTag: 'Dil Chahta Hai Sunset 🌅',
        highlights: ['1717 Portuguese red-laterite ramparts', 'Panoramic views of Ozran & Morjim beaches', 'Iconic Indian cinema location'],
        description:
          'Perched high above the Chapora River mouth, the sweeping stone ramparts offer breathtaking ocean views and unforgettable sunsets.',
        entryFee: 'Free entry',
        numericPrice: 0,
      },
      {
        id: 'goa-near-4',
        name: 'Divar Island & Mangrove Ferry Cruise',
        distance: '10 km from Panaji',
        travelTime: '15 mins drive to Ribandar + 5 min government ferry',
        bestTime: 'Morning for peaceful bicycle exploration',
        category: 'Nature',
        image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80',
        rating: 4.8,
        vibeTag: 'Timeless Island Life 🚲',
        highlights: ['Free scenic car ferry crossing', 'Pitiable old world Portuguese mansions', 'Dense mangrove waterways & migratory birds'],
        description:
          'A quiet, untouched river island completely separated from the mainland rush. Pedal through sleepy hamlets, ancient baroque churches, and paddy fields.',
        entryFee: 'Free (Ferry is free for foot passengers)',
        numericPrice: 0,
      },
    ],
  },

  kasol: {
    id: 'kasol',
    name: 'Kasol',
    state: 'Himachal Pradesh',
    elevation: '1,580 m (5,180 ft)',
    bestSeason: 'March to June & September to November',
    weather: '🌙 8° Misty',
    heroImage: 'https://images.unsplash.com/photo-1494783367193-149034c05e8f?w=1600&q=85',
    intro:
      'The mystic jewel of the Parvati Valley. Where the crystal-clear Parvati river thunders past towering deodar groves, wooden footbridges, and bohemian backpacker cafes.',
    history: {
      tagline: 'The Mystical Hippie Haven of the Parvati Valley',
      originStory:
        'Deeply intertwined with Shaivite lore. Hindu mythology recounts that Lord Shiva meditated in this secluded Himalayan pocket for nearly three thousand years. Captivated by the wild, untamed splendor of the river and forested gorges, he named the roaring waterway "Parvati" in honor of his divine consort. Nearby Manikaran is said to be where Goddess Parvati lost her precious gemstone (Mani) in the waters, causing Shiva to unleash his third eye and bring boiling mineral springs bubbling from the ground.',
      culturalSignificance:
        'Until the late 1980s, Kasol was a sleepy, secluded Himachali shepherd village. Nomadic backpackers and Israeli youth completing post-military journeys discovered its serene beauty, creating a unique cross-cultural enclave dubbed "Mini Israel." Hebrew menus, shakshuka, fresh hummus, and psychedelic chill-out tunes merge effortlessly with local Himachali hospitality.',
      architectureAndCulture:
        'Centuries-old wooden chalets built on stone stilts to withstand alpine snowfall line the valley. Life here is dictated by trail walking, riverside bonfires, acoustic jam sessions, and the sound of glacial waters.',
      milestones: [
        {
          period: 'Mythological Times',
          title: 'Sanctification by Lord Shiva',
          description:
            'Lord Shiva meditates for 3,000 years in the valley; geothermal springs burst forth at Manikaran.',
        },
        {
          period: '1574 CE',
          title: 'Guru Nanak Dev at Manikaran',
          description:
            'Guru Nanak Dev visits Manikaran Sahib; Bhai Mardana cooks food in the boiling natural springs, establishing the historic Gurudwara.',
        },
        {
          period: '1990s',
          title: 'The Counter-Culture Awakening',
          description:
            'International travelers and artists establish bohemian riverside cafes, transforming Kasol into India’s favorite psychedelic mountain hamlet.',
        },
        {
          period: 'Present',
          title: 'Trekking Epicenter of Parvati',
          description:
            'The foremost launchpad for high-altitude Himalayan treks including Kheerganga, Sar Pass, and the trans-Himalayan Pin Parvati Pass.',
        },
      ],
      funFact:
        'The natural hot springs at Manikaran, just 4 km from Kasol, are hot enough to cook rice, lentils, and potatoes in cotton bags without any fire!',
    },
    stays: [
      {
        id: 'ksl-stay-1',
        name: 'Parvati Riverside Wooden Chalet',
        location: 'Old Kasol, Himachal',
        pricePerNight: 2800,
        priceDisplay: '₹2,800',
        rating: 4.7,
        reviewsCount: 130,
        image: 'https://images.unsplash.com/photo-1618767689160-da3fb810aad7?w=800&q=80',
        vibeTag: 'River Balcony 🌊',
        amenities: ['River-facing wooden deck', 'Nightly campfire', 'Authentic Israeli kitchen', 'Trek gear rental'],
        description:
          'Wake up to the thunderous roar of the Parvati River. Cozy wooden rooms with balconies overlooking the pine-covered cliffs.',
      },
      {
        id: 'ksl-stay-2',
        name: 'Nomad Forest Eco Pods',
        location: 'Chalal Trail, Kasol',
        pricePerNight: 1950,
        priceDisplay: '₹1,950',
        rating: 4.6,
        reviewsCount: 88,
        image: 'https://images.unsplash.com/photo-1504851149312-7a075b496cc7?w=800&q=80',
        vibeTag: 'Deep Forest 🌲',
        amenities: ['Solar heated showers', 'Hammock lounge', 'Starry night skies', 'Acoustic jam area'],
        description:
          'Located across the cable bridge in peaceful Chalal village, these eco pods are entirely surrounded by giant mossy pine trees.',
      },
    ],
    adventures: [
      {
        id: 'ksl-adv-1',
        name: 'Kheerganga Hot Springs Alpine Trek (9,700 FT)',
        location: 'Barshaini to Kheerganga',
        difficulty: 'Moderate',
        duration: '2 Days / 1 Night',
        pricePerPerson: 2999,
        priceDisplay: '₹2,999',
        rating: 4.9,
        reviewsCount: 340,
        image: 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=800&q=80',
        vibeTag: 'Hot Spring Soak ♨️',
        highlights: ['Natural hot sulfur pool atop mountain', 'Trek through waterfalls & oak forests', 'Overnight stargazing tent camp'],
        description:
          'A classic 12 km hike ending at the natural hot sulfur spring of Kheerganga, where you can soak while gazing at snow-clad Himalayan peaks.',
      },
      {
        id: 'ksl-adv-2',
        name: 'Malana Ancient Village Trail & Heritage Walk',
        location: 'Malana Gorge, Parvati Valley',
        difficulty: 'Moderate',
        duration: 'Full Day',
        pricePerPerson: 2499,
        priceDisplay: '₹2,499',
        rating: 4.7,
        reviewsCount: 165,
        image: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&q=80',
        vibeTag: 'Living Antiquity 🏛️',
        highlights: ['One of world’s oldest democracies', 'Unique Kanashi language', 'Strict indigenous social customs'],
        description:
          'Trek into the legendary isolated settlement of Malana, an autonomous community claiming descent from Alexander the Great’s soldiers.',
      },
    ],
    nearbyPlaces: [
      {
        id: 'ksl-near-1',
        name: 'Manikaran Sahib Gurudwara & Thermal Springs',
        distance: '4 km from Kasol Market',
        travelTime: '10 mins bus / taxi',
        bestTime: 'Morning 08:00 AM – 12:00 PM for holy dip & langar',
        category: 'Sacred',
        image: 'https://images.unsplash.com/photo-1588083949404-c4f1ed1323b3?w=800&q=80',
        rating: 4.9,
        vibeTag: 'Sacred Steam ♨️',
        highlights: ['Geothermal boiling springs', 'Famous free Guru Ka Langar', 'Revered Hindu Shiva & Ram temples'],
        description:
          'A revered pilgrimage hub built directly over steaming geothermal pools along the roaring Parvati River. Rice and tea are cooked directly in boiling spring water.',
        entryFee: 'Free (Donations welcome)',
        numericPrice: 0,
      },
      {
        id: 'ksl-near-2',
        name: 'Chalal Village & Suspension Bridge Walk',
        distance: '1.5 km scenic trail from Kasol',
        travelTime: '25 mins walking trail along river',
        bestTime: 'Afternoon for cafe hopping & music',
        category: 'Nature',
        image: 'https://images.unsplash.com/photo-1494783367193-149034c05e8f?w=800&q=80',
        rating: 4.8,
        vibeTag: 'Bohemian Woods 🌲',
        highlights: ['Wooden cable suspension bridge', 'Trance cafes hidden in apple orchards', 'Untouched pine forest trails'],
        description:
          'Cross the swaying river footbridge into Chalal, a peaceful hamlet famous for bohemian garden cafes, falafel platters, and quiet riverside reading spots.',
        entryFee: 'Free access',
        numericPrice: 0,
      },
      {
        id: 'ksl-near-3',
        name: 'Tosh Village & Cliffside Glacial Amphitheatre',
        distance: '21 km from Kasol',
        travelTime: '50 mins drive to Barshaini + 15 min village hike',
        bestTime: 'Sunset hour for panoramic valley views',
        category: 'Viewpoint',
        image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=800&q=80',
        rating: 4.8,
        vibeTag: 'Edge of Valley 🏔️',
        highlights: ['2,400m altitude cliff settlement', 'Direct views of Tosh glacier', 'Traditional wooden mountain homes'],
        description:
          'Perched at the head of the Tosh Valley, this traditional village commands breathtaking panoramic vistas of glacier-capped peaks and tumbling streams.',
        entryFee: 'Free entry',
        numericPrice: 0,
      },
      {
        id: 'ksl-near-4',
        name: 'Pulga Fairy Forest',
        distance: '18 km from Kasol',
        travelTime: '45 mins drive to Barshaini + 30 min forest hike',
        bestTime: 'Morning for misty sunrays through trees',
        category: 'Nature',
        image: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=800&q=80',
        rating: 4.9,
        vibeTag: 'Enchanted Woods 🧚',
        highlights: ['Giant ancient deodars carpeted in moss', 'Silent forest streams & wooden bridges', 'Traditional wooden homestays'],
        description:
          'A deeply mystical woodland where colossal deodars are covered in emerald moss and wooden walkways lead over gurgling natural brooks.',
        entryFee: 'Free entry',
        numericPrice: 0,
      },
    ],
  },

  ladakh: {
    id: 'ladakh',
    name: 'Ladakh',
    state: 'Ladakh (UT)',
    elevation: '3,000 – 5,700 m (9,800 – 18,700 ft)',
    bestSeason: 'May to September',
    weather: '🌙 -2° Crisp',
    heroImage: 'https://images.unsplash.com/photo-1598091383021-15ddea10925d?w=1600&q=85',
    intro:
      'The Land of High Passes. A surreal high-altitude cold desert surrounded by the Karakoram and Great Himalaya ranges, featuring cobalt-blue lakes, ancient Tibetan monasteries, and the highest motorable roads on Earth.',
    history: {
      tagline: 'The Land of High Passes, Ancient Monasteries & Starlit Plateaus',
      originStory:
        'Geologically forged 50 million years ago when the Indian tectonic plate collided violently with Eurasia, thrusting up the highest peaks on Earth. Known historically as "Maryam-yul" (Lowland of Mother Earth) and "La-dwags" (Land of Passes), Ladakh was the vital crossroads of the Silk Route connecting China, Tibet, Central Asia, and India for centuries. Caravans carrying pashmina wool, silk, tea, and turquoise traversed its treacherous passes.',
      culturalSignificance:
        'Heavily influenced by Tibetan Mahayana Buddhism and ancient Bon traditions. Centuries-old cliff-hanging monasteries (Gompas) like Hemis, Thiksey, and Lamayuru preserve priceless thangkas, golden statues, and sacred Buddhist manuscripts. The Ladakhi people have thrived in this arid cold desert with remarkable wisdom: community water distribution, barley terracing, and sustainable mud-brick architecture.',
      architectureAndCulture:
        'Dominated by multi-tiered Tibetan mud-brick fortresses like the 9-storey Leh Palace. Masked Cham dances during monastery festivals, butter lamps glowing in dark prayer halls, and fluttering colorful prayer flags on high mountain passes define the soul of Ladakh.',
      milestones: [
        {
          period: '10th Century CE',
          title: 'Kingdom of Maryul Established',
          description:
            'King Skyid Lde Nyimagon divides Western Tibet among his three sons, founding the independent First Ladakhi Dynasty.',
        },
        {
          period: '1600s',
          title: 'Golden Age of King Sengge Namgyal',
          description:
            'The "Lion King" Sengge Namgyal builds the monumental Leh Palace and patronizes magnificent monasteries across the Indus.',
        },
        {
          period: '1834',
          title: 'Dogra Invasion & Integration',
          description:
            'General Zorawar Singh marches Dogra armies across snowy passes, incorporating Ladakh into the Jammu and Kashmir princely state.',
        },
        {
          period: '1974',
          title: 'Opening to Global Explorers',
          description:
            'Ladakh opened its doors to international travelers, unveiling its otherworldly lunar landscapes and living Buddhist culture.',
        },
        {
          period: '2019',
          title: 'Union Territory Creation',
          description:
            'Ladakh was officially established as a distinct Union Territory of India, preserving its distinct geopolitical and cultural heritage.',
        },
      ],
      funFact:
        'Umling La pass in Ladakh, at 19,024 feet above sea level, is officially certified by Guinness World Records as the highest motorable road in the world!',
    },
    stays: [
      {
        id: 'ldk-stay-1',
        name: 'The Grand Dragon Ladakh Luxury Resort',
        location: 'Old Road, Leh',
        pricePerNight: 9800,
        priceDisplay: '₹9,800',
        rating: 4.9,
        reviewsCount: 210,
        image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80',
        vibeTag: 'Palatial Comfort 🏔️',
        amenities: ['Oxygen-enriched suites', 'Solar radiant heating', 'Boutique Tibetan art gallery', 'Heated bathroom floors'],
        description:
          'The premier luxury sanctuary in Leh with views of the Stok Kangri range, centrally heated luxury, and certified acclimatization medical support.',
      },
      {
        id: 'ldk-stay-2',
        name: 'Pangong Tso Stargazer Glamping Domes',
        location: 'Spangmik, Pangong Lake',
        pricePerNight: 4200,
        priceDisplay: '₹4,200',
        rating: 4.8,
        reviewsCount: 140,
        image: 'https://images.unsplash.com/photo-1504851149312-7a075b496cc7?w=800&q=80',
        vibeTag: 'Milky Way Domes 🌌',
        amenities: ['Direct lakefront position', 'Insulated dome interior', 'Clear skylight window', 'Buffet dining tent'],
        description:
          'Witness the Milky Way arch over the shifting turquoise waters of Pangong Tso from your cozy, insulated geodesic dome tent.',
      },
    ],
    adventures: [
      {
        id: 'ldk-adv-1',
        name: 'Indus & Zanskar River Confluence Rafting',
        location: 'Chilling to Sangam (Grade III+)',
        difficulty: 'Moderate',
        duration: '3 Hours',
        pricePerPerson: 3800,
        priceDisplay: '₹3,800',
        rating: 4.9,
        reviewsCount: 180,
        image: 'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800&q=80',
        vibeTag: 'High Altitude Rapids 🌊',
        highlights: ['Rafting through towering rock canyons', 'Confluence of muddy Zanskar & blue Indus', 'Wetsuits & pro river guides'],
        description:
          'Paddle through the steep, dramatic gorges of the Zanskar River before joining the historic Indus at the colorful Sangam confluence.',
      },
      {
        id: 'ldk-adv-2',
        name: 'Khardung La Downhill Mountain Biking (17,982 FT)',
        location: 'Khardung La Top to Leh',
        difficulty: 'Extreme',
        duration: '4 Hours',
        pricePerPerson: 4200,
        priceDisplay: '₹4,200',
        rating: 4.9,
        reviewsCount: 195,
        image: 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=800&q=80',
        vibeTag: 'Roof of the World 🚵',
        highlights: ['Drive to 17,982 ft pass', '39 km continuous descent into Leh valley', 'Hydraulic disc brake mountain bikes'],
        description:
          'One of the ultimate cycling bucket lists on Earth: descend nearly 6,000 vertical feet over 39 km of winding Himalayan switchbacks.',
      },
    ],
    nearbyPlaces: [
      {
        id: 'ldk-near-1',
        name: 'Pangong Tso High Altitude Salt Lake',
        distance: '140 km from Leh via Chang La',
        travelTime: '4.5 hrs scenic high pass drive',
        bestTime: 'Midday to sunset for color shifts from turquoise to indigo',
        category: 'Nature',
        image: 'https://images.unsplash.com/photo-1598091383021-15ddea10925d?w=800&q=80',
        rating: 4.9,
        vibeTag: 'Azure Wonder 💎',
        highlights: ['134 km long lake spanning India and Tibet', 'Dramatic color transitions', 'Surrounded by barren brown peaks'],
        description:
          'A landlocked endorheic lake perched at 14,270 feet. The hyper-saline waters reflect the sky like a colossal sapphire mirror.',
        entryFee: 'Inner Line Permit (₹400 green fee + ₹20/day)',
        numericPrice: 420,
      },
      {
        id: 'ldk-near-2',
        name: 'Nubra Valley & Hunder Sand Dunes',
        distance: '125 km from Leh via Khardung La',
        travelTime: '4 hrs drive over Khardung La',
        bestTime: 'Late afternoon for Bactrian camel rides in golden dunes',
        category: 'Valley',
        image: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&q=80',
        rating: 4.9,
        vibeTag: 'High Desert Dunes 🐪',
        highlights: ['Double-humped Bactrian camels', '106-foot golden Maitreya Buddha at Diskit', 'Lush sea buckthorn valleys'],
        description:
          'Known as the "Valley of Flowers" of Ladakh, Nubra features white cold-desert sand dunes framed by snow-capped jagged peaks.',
        entryFee: 'Covered under Ladakh Inner Line Permit',
        numericPrice: 0,
      },
      {
        id: 'ldk-near-3',
        name: 'Thiksey Monastery (Mini Potala Palace)',
        distance: '19 km south of Leh',
        travelTime: '25 mins drive on Leh-Manali highway',
        bestTime: '06:00 AM for morning monk prayers and horn blowing',
        category: 'Heritage',
        image: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?w=800&q=80',
        rating: 4.9,
        vibeTag: 'Sacred Hilltop 🛕',
        highlights: ['12-storey hilltop monastic complex', '49-foot statue of Future Buddha', 'Breathtaking view of Indus valley'],
        description:
          'Resembling the legendary Potala Palace of Lhasa, Thiksey cascades down a hill with white, red, and yellow monk residences and prayer halls.',
        entryFee: '₹50 entry fee',
        numericPrice: 50,
      },
      {
        id: 'ldk-near-4',
        name: 'Magnetic Hill & Indus-Zanskar Sangam',
        distance: '30 km west of Leh',
        travelTime: '35 mins smooth drive on Srinagar highway',
        bestTime: 'Midday for optical illusion & river colors',
        category: 'Viewpoint',
        image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80',
        rating: 4.7,
        vibeTag: 'Gravity Defiance 🧲',
        highlights: ['Vehicles roll uphill in neutral gear', 'Confluence of muddy brown Zanskar & blue Indus', 'Dramatic lunar desert landscape'],
        description:
          'Experience the famed gravity-defying optical illusion hill where cars appear to roll upward in neutral, followed by the majestic two-tone river confluence.',
        entryFee: 'Free roadside viewpoint',
        numericPrice: 0,
      },
    ],
  },

  mussoorie: {
    id: 'mussoorie',
    name: 'Mussoorie',
    state: 'Uttarakhand',
    elevation: '2,005 m (6,578 ft)',
    bestSeason: 'March to June & September to November',
    weather: '🌙 10° Clear',
    heroImage: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=1600&q=85',
    intro:
      'The Queen of the Hills. Perched on a horseshoe ridge overlooking the Doon Valley and the snow-clad peaks of the Garhwal Himalayas. Celebrated for colonial architecture, pine-scented promenades, and literary nostalgia.',
    history: {
      tagline: 'The Queen of the Hills & Misty Garhwal Vistas',
      originStory:
        'Established in 1823 by Captain Young of the British army alongside FJ Shore, superintendent of the Doon Valley, as a quiet hunting sanctuary from the blistering heat of the northern plains. The name "Mussoorie" is derived from the indigenous shrub "Mansoor", which still blankets the surrounding limestone ridges.',
      culturalSignificance:
        'During colonial times, Mussoorie developed a reputation as a fashionable, bohemian retreat distinct from the stuffy imperial bureaucracy of Shimla. Renowned author Ruskin Bond has lived in Landour for decades, weaving the mist, deodars, and ghost stories of the hills into beloved literature. In 1959, the 14th Dalai Lama arrived here to set up the first Tibetan Government-in-Exile before moving to Dharamshala.',
      architectureAndCulture:
        'Victorian stone cottages with bay windows, wooden steeples, and ornate lamp-posts line Camel’s Back Road and the Mall. The peaceful cantonment hamlet of Landour retains 19th-century tranquility with bakeries, bookshops, and silent deodar forests.',
      milestones: [
        {
          period: '1823',
          title: 'Founding by Captain Young',
          description:
            'Captain Young built the first shooting lodge on Camel’s Back Ridge, initiating European settlement.',
        },
        {
          period: '1832',
          title: 'Sir George Everest Observatory',
          description:
            'The Surveyor-General of India established his geodesic observatory and estate at the edge of the Hathipaon cliff.',
        },
        {
          period: '1900',
          title: 'The Savoy Hotel Opens',
          description:
            'The legendary Savoy opened its doors, hosting kings, maharajas, and Nobel laureates, later inspiring Agatha Christie’s first mystery novel.',
        },
        {
          period: '1959',
          title: 'Tibetan Exile Headquarters',
          description:
            'The 14th Dalai Lama sought refuge in Mussoorie following his flight from Tibet, holding his first international press conference at Birla House.',
        },
      ],
      funFact:
        'Mussoorie experiences the rare atmospheric phenomenon known as the "Winterline" — a sharp, glowing multicolored false horizon seen in only two places on Earth: Switzerland and Mussoorie!',
    },
    stays: [
      {
        id: 'msr-stay-1',
        name: 'The Savoy Heritage Palace & Spa',
        location: 'Library Chowk, Mussoorie',
        pricePerNight: 8500,
        priceDisplay: '₹8,500',
        rating: 4.8,
        reviewsCount: 160,
        image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80',
        vibeTag: 'Colonial Elegance 👑',
        amenities: ['Victorian ballroom', 'Heated suites', 'Historic library bar', 'Panoramic valley views'],
        description:
          'Step back into the golden age of royalty in this historic 1902 palace featuring antique chandeliers, manicured lawns, and timeless charm.',
      },
      {
        id: 'msr-stay-2',
        name: 'Rokeby Manor Heritage Stone Hotel',
        location: 'Landour Cantonment',
        pricePerNight: 6800,
        priceDisplay: '₹6,800',
        rating: 4.9,
        reviewsCount: 185,
        image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800&q=80',
        vibeTag: 'English Countryside 🍂',
        amenities: ['Open stone hearth', 'Outdoor jacuzzis under pines', 'Emily’s tea salon', 'Whispering deodars'],
        description:
          'Perched at 7,500 ft in tranquil Landour, Rokeby Manor features fieldstone walls, timber beams, and breathtaking views of the snow peaks.',
      },
    ],
    adventures: [
      {
        id: 'msr-adv-1',
        name: 'George Everest Peak Trek & Sunset Ridge',
        location: 'Hathipaon, Mussoorie',
        difficulty: 'Easy',
        duration: '2–3 Hours',
        pricePerPerson: 1499,
        priceDisplay: '₹1,499',
        rating: 4.8,
        reviewsCount: 190,
        image: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&q=80',
        vibeTag: 'Valley Vista 🌄',
        highlights: ['Walk past historic Everest observatory', '360-degree views of snow range & Doon plains', 'Spectacular sunset skyline'],
        description:
          'A ridge walk up to the rocky summit above Sir George Everest’s estate, offering unobstructed vistas of the Aglar valley and the Great Himalayas.',
      },
    ],
    nearbyPlaces: [
      {
        id: 'msr-near-1',
        name: 'Landour Hamlet & Sister’s Bazaar',
        distance: '4 km from Mussoorie Mall',
        travelTime: '15 mins drive / 45 min pine walk',
        bestTime: 'Morning or late afternoon for bakery treats',
        category: 'Heritage',
        image: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?w=800&q=80',
        rating: 4.9,
        vibeTag: 'Literary Haven 📚',
        highlights: ['Historic 1836 St. Paul’s Church', 'Prakash & Co homemade cheese & jams', 'Ruskin Bond’s quiet walking tracks'],
        description:
          'A tranquil colonial military cantonment sheltered beneath ancient deodars, famous for quaint stone churches, bakehouses, and literary nostalgia.',
        entryFee: 'Free entry',
        numericPrice: 0,
      },
      {
        id: 'msr-near-2',
        name: 'Kempty Falls & Secret Rock Basin',
        distance: '15 km on Yamunotri road',
        travelTime: '35 mins drive',
        bestTime: 'Early morning to beat the afternoon crowd',
        category: 'Waterfall',
        image: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=800&q=80',
        rating: 4.6,
        vibeTag: 'Mountain Splash 💦',
        highlights: ['40-foot waterfall stream', 'Surrounding canyon tea stalls', 'Cable car access'],
        description:
          'Discovered by British officer John Mekinan in the 1830s for tea parties, this perennial cascade crashes into a natural rock bathing pool.',
        entryFee: 'Free (Ropeway ₹150 optional)',
        numericPrice: 0,
      },
      {
        id: 'msr-near-3',
        name: 'Lal Tibba Historic Viewpoint',
        distance: '5 km from Library Chowk',
        travelTime: '20 mins drive up Landour ridge',
        bestTime: '06:00 AM – 08:30 AM for clear telescope views',
        category: 'Viewpoint',
        image: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?w=800&q=80',
        rating: 4.7,
        vibeTag: 'Telescope Vistas 🔭',
        highlights: ['Highest point in Mussoorie (7,500 ft)', 'High-powered optical telescopes', 'Views of Kedarnath & Badrinath peaks'],
        description:
          'The highest peak in Mussoorie, equipped with powerful binoculars to survey the snow peaks of Badrinath, Kedarnath, and Bandarpoonch.',
        entryFee: '₹50 viewing deck pass',
        numericPrice: 50,
      },
    ],
  },
  himachal: {
    id: 'himachal',
    name: 'Himachal Pradesh',
    state: 'Himachal Pradesh',
    nickname: 'City of mountains',
    theme: 'Romantic / Adventure',
    area: '55673 km²',
    population: '6.856 million',
    currency: 'Indian Rupee',
    temperature: '28 C',
    timezone: 'GMT+5.30 hours',
    elevation: '2,050 m (6,726 ft)',
    bestSeason: 'March to June & September to December',
    weather: '☀️ 28 C / GMT+5.30 hours',
    heroImage: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1600&q=85',
    intro:
      'Himachal Pradesh is a dramatic northern Indian Himalayan state renowned for majestic snow peaks, pine-scented deodar valleys, and vibrant high-altitude trails. A paradise where serenity meets high mountain thrills.',
    municipalities: [
      {
        id: 'hmc-muni-1',
        name: 'Manali & Old Manali',
        region: 'REGION KULLU VALLEY',
        image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=800&q=80',
        description: 'Pine-fringed cedar trails, bohemian cafes, and traditional Kathkuni wooden architecture.',
      },
      {
        id: 'hmc-muni-2',
        name: 'Kasol & Tosh',
        region: 'REGION PARVATI VALLEY',
        image: 'https://images.unsplash.com/photo-1596701062351-8c2c14d1fdd0?w=800&q=80',
        description: 'Vibrant riverside chill spots, Israeli bakeries, and roaring glacial Parvati rapids.',
      },
      {
        id: 'hmc-muni-3',
        name: 'Bir Billing',
        region: 'REGION KANGRA VALLEY',
        image: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?w=800&q=80',
        description: 'Asia’s premier paragliding capital, Tibetan monasteries, and sunset landing grounds.',
      },
      {
        id: 'hmc-muni-4',
        name: 'Dharamshala & McLeodGanj',
        region: 'REGION DHAULADHAR',
        image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=800&q=80',
        description: 'Spiritual residence of the Dalai Lama, prayer flags, and dramatic snow ridge backdrops.',
      },
      {
        id: 'hmc-muni-5',
        name: 'Jibhi & Tirthan Valley',
        region: 'REGION BANJAR VALLEY',
        image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80',
        description: 'Untouched trout streams, cozy cedarwood cottages, and peaceful waterfall trails.',
      },
      {
        id: 'hmc-muni-6',
        name: 'Kaza & Key Monastery',
        region: 'REGION SPITI VALLEY',
        image: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?w=800&q=80',
        description: 'High-altitude moonscapes, 1,000-year-old cliffside gompas, and crystal clear night skies.',
      },
      {
        id: 'hmc-muni-7',
        name: 'Sethan & Hampta Ridge',
        region: 'REGION PIR PANJAL',
        image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80',
        description: 'Restricted Buddhist hamlet at 9,000 ft, winter igloo stays, and boulder fields.',
      },
    ],
    history: {
      tagline: 'Dev Bhoomi — The Land of Gods & High Mountain Valleys',
      originStory:
        'Revered as "Dev Bhoomi" or the Abode of the Gods, Himachal Pradesh has ancient ties to the Mahabharata and Vedic rishis who established sacred hermitages along the Beas, Sutlej, and Ravi rivers. Rich Kathkuni architecture, ancient wooden temples, and Tibetan Buddhist monasteries dot the mist-shrouded ridges.',
      culturalSignificance:
        'From the colonial summer capitals of Shimla to the apple valleys of Manali and the spiritual heights of Dharamshala, Himachal is a mosaic of indigenous mountain folk culture, Himachali hospitality, and world-class alpine adventures.',
      architectureAndCulture:
        'Distinctive earthquake-resilient Kathkuni slate and cedar wood craftsmanship, celebrated local apple orchards, and colorful Kullu shawls woven by mountain artisans.',
      milestones: [
        {
          period: 'Vedic Era',
          title: 'Abode of Sages & Devtas',
          description: 'Rishis established ancient mountain hermitages across Parvati and Kullu valleys.',
        },
        {
          period: '1864',
          title: 'British Summer Capital',
          description: 'Shimla is declared the official summer capital of British India amidst rhododendron forests.',
        },
        {
          period: '1971',
          title: 'Full Statehood of Himachal Pradesh',
          description: 'Himachal Pradesh becomes the 18th state of the Indian Republic.',
        },
        {
          period: 'Present',
          title: 'Global Himalayan Hub',
          description: 'India’s premier hub for high-altitude trekking, paragliding, skiing, and eco-tourism.',
        },
      ],
      funFact:
        'Himachal Pradesh is home to the world’s highest motorable villages, world’s highest cricket ground at Chail, and Asia’s premier paragliding site at Bir Billing!',
    },
    stays: [
      {
        id: 'hmc-stay-1',
        name: 'The Himalayan Cedar Chateau & Spa',
        location: 'Old Manali Ridge, Himachal',
        pricePerNight: 5800,
        priceDisplay: '₹5,800',
        rating: 4.9,
        reviewsCount: 160,
        image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80',
        vibeTag: 'Cedar Vistas 🌲',
        amenities: ['Snow Peak Balconies', 'Heated Wooden Suites', 'Apple Orchard Lawn', 'Fireplace Lounge'],
        description: 'Set amidst century-old deodars with sweeping views of the Pir Panjal range and crackling stone hearths.',
      },
      {
        id: 'hmc-stay-2',
        name: 'Solang Valley Alpine Glamping Domes',
        location: 'Solang Valley, Himachal',
        pricePerNight: 3500,
        priceDisplay: '₹3,500',
        rating: 4.8,
        reviewsCount: 110,
        image: 'https://images.unsplash.com/photo-1504851149312-7a075b496cc7?w=800&q=80',
        vibeTag: 'Stargazer Domes ✨',
        amenities: ['Panoramic Star Domes', 'Bonfire & Acoustic Guitars', 'All Meals Included', 'Private Deck'],
        description: 'Geodesic luxury domes nestled at 8,500 feet under the Milky Way with panoramic valley views.',
      },
    ],
    adventures: [
      {
        id: 'hmc-adv-1',
        name: 'Bir Billing World-Class Paragliding',
        location: 'Bir Billing, Himachal',
        difficulty: 'Moderate',
        duration: '35–45 Mins Soaring',
        pricePerPerson: 3200,
        priceDisplay: '₹3,200',
        rating: 4.9,
        reviewsCount: 420,
        image: 'https://images.unsplash.com/photo-1502680390469-be75c86b636f?w=800&q=80',
        vibeTag: 'High Flight 🦅',
        highlights: ['Takeoff from 8,000 ft', 'Thermal soaring over tea gardens', 'GoPro HD flight video'],
        description: 'Tandem paragliding at Asia’s highest and world’s second highest paragliding takeoff site.',
      },
      {
        id: 'hmc-adv-2',
        name: 'Hampta Pass High Alpine Trek',
        location: 'Manali to Spiti Valley',
        difficulty: 'Extreme',
        duration: '4 Days',
        pricePerPerson: 8500,
        priceDisplay: '₹8,500',
        rating: 4.9,
        reviewsCount: 290,
        image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80',
        vibeTag: 'Glacier Pass 🏔️',
        highlights: ['Crossover from lush Kullu to barren Spiti', 'Camp beside Chandratal emerald lake', '14,000 ft summit'],
        description: 'One of the most dramatic crossover treks in the Himalayas passing through lush river meadows and barren moonscapes.',
      },
    ],
    nearbyPlaces: [
      {
        id: 'hmc-near-1',
        name: 'Hadimba Devi Ancient Cedar Temple',
        distance: '2.5 km from Mall Road',
        travelTime: '10 mins drive',
        bestTime: 'Morning (08:00 AM – 11:00 AM)',
        category: 'Heritage',
        image: 'https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?w=800&q=80',
        rating: 4.8,
        vibeTag: 'Ancient Pagoda 🌲',
        highlights: ['1553 CE four-tiered pagoda', 'Carved deodar wood facade', 'Sacred Dhungri forest'],
        description: 'Built around a natural rock cave in 1553 CE, this multi-tiered wooden pagoda temple is nestled in giant deodar woods.',
        entryFee: 'Free',
        numericPrice: 0,
      },
      {
        id: 'hmc-near-2',
        name: 'Solang Valley Adventure Bowl',
        distance: '14 km from Manali',
        travelTime: '30 mins drive',
        bestTime: 'All day (09:00 AM – 05:00 PM)',
        category: 'Valley',
        image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&q=80',
        rating: 4.7,
        vibeTag: 'Snow & Thrills ⛷️',
        highlights: ['Zorbing & quad biking', 'Ski slopes in winter', 'Ropeway to Mt Phatru'],
        description: 'A colossal natural amphitheater valley framed by glaciers, offering year-round adventure sports and cable cars.',
        entryFee: 'Free entry',
        numericPrice: 0,
      },
    ],
  },
};

export function getCityProfile(cityKey: string): CityProfileData {
  const normalized = cityKey.toLowerCase().trim();
  if (CITY_PROFILES[normalized]) {
    return CITY_PROFILES[normalized];
  }

  // Matching aliases
  if (normalized.includes('himachal')) return CITY_PROFILES.himachal;
  if (normalized.includes('tehri')) return CITY_PROFILES.tehri;
  if (normalized.includes('rishi')) return CITY_PROFILES.rishikesh;
  if (normalized.includes('manali')) return CITY_PROFILES.manali;
  if (normalized.includes('goa')) return CITY_PROFILES.goa;
  if (normalized.includes('kasol') || normalized.includes('parvati')) return CITY_PROFILES.kasol;
  if (normalized.includes('ladakh') || normalized.includes('leh')) return CITY_PROFILES.ladakh;
  if (normalized.includes('mussoorie') || normalized.includes('landour')) return CITY_PROFILES.mussoorie;

  // Default to Rishikesh if unmatched
  return CITY_PROFILES.rishikesh;
}
