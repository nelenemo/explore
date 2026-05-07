import type { Destination } from '../types/destination';

/**
 * Static destination data. Coordinates are taken from the corresponding
 * Wikipedia articles (city centre, park centre, or main landmark).
 * Image credits are listed in CREDITS.md.
 */
export const destinations: Destination[] = [
  {
    id: 'pokhara',
    name: 'Pokhara',
    location: 'Gandaki Province',
    category: 'Adventure',
    tagline: 'Lakeside calm beneath the Annapurnas',
    description:
      'Nepal’s adventure capital sits on the shore of Phewa Lake with the fishtail peak of Machapuchare rising behind it. Paraglide from Sarangkot, paddle across the lake to Tal Barahi Temple, or use the city as the gateway to the Annapurna treks.',
    image: require('../../assets/images/pokhara.jpg'),
    coordinate: { latitude: 28.2083, longitude: 83.9889 },
    featured: true,
  },
  {
    id: 'kathmandu',
    name: 'Kathmandu',
    location: 'Bagmati Province',
    category: 'Culture',
    tagline: 'Temples, stupas and living heritage',
    description:
      'The capital of Nepal is a dense tapestry of courtyards, shrines and markets. Walk around the great Boudhanath Stupa at dusk, explore the palaces of Kathmandu Durbar Square, and climb to Swayambhunath for views across the valley.',
    image: require('../../assets/images/kathmandu.jpg'),
    coordinate: { latitude: 27.7172, longitude: 85.324 },
    featured: true,
  },
  {
    id: 'chitwan',
    name: 'Chitwan National Park',
    location: 'Bagmati & Gandaki Provinces',
    category: 'Nature',
    tagline: 'Rhinos, jungle and river safaris',
    description:
      'A UNESCO World Heritage Site in the subtropical lowlands, Chitwan protects one of the largest populations of greater one-horned rhinoceros. Jungle walks, canoe trips on the Rapti River and birdwatching are the highlights.',
    image: require('../../assets/images/chitwan.jpg'),
    coordinate: { latitude: 27.5, longitude: 84.3333 },
    featured: true,
  },
  {
    id: 'mustang',
    name: 'Lo Manthang',
    location: 'Upper Mustang, Gandaki Province',
    category: 'Mountains',
    tagline: 'The walled city of a hidden kingdom',
    description:
      'Beyond the Annapurna range lies the high desert of Upper Mustang. Its medieval walled capital, Lo Manthang, preserves Tibetan-style monasteries, cave dwellings and dramatic eroded cliffs coloured red, ochre and grey.',
    image: require('../../assets/images/mustang.jpg'),
    coordinate: { latitude: 29.1831, longitude: 83.9567 },
    featured: false,
  },
  {
    id: 'lumbini',
    name: 'Lumbini',
    location: 'Lumbini Province',
    category: 'Culture',
    tagline: 'Birthplace of the Buddha',
    description:
      'The Maya Devi Temple marks the birthplace of Siddhartha Gautama. Around it, a peaceful garden of monasteries built by Buddhist communities from around the world surrounds the Ashoka Pillar and the sacred pond.',
    image: require('../../assets/images/lumbini.jpg'),
    coordinate: { latitude: 27.4696, longitude: 83.2759 },
    featured: false,
  },
  {
    id: 'nagarkot',
    name: 'Nagarkot',
    location: 'Bagmati Province',
    category: 'Mountains',
    tagline: 'Himalayan sunrise above the valley',
    description:
      'Perched on the rim of the Kathmandu Valley, Nagarkot is famous for sunrise views that on clear days stretch along the Himalaya. Short hikes through pine forest and terraced villages make it an easy escape from the city.',
    image: require('../../assets/images/nagarkot.jpg'),
    coordinate: { latitude: 27.7236, longitude: 85.5247 },
    featured: false,
  },
];

export function getDestinationById(id: string): Destination | undefined {
  return destinations.find((destination) => destination.id === id);
}

export const featuredDestinations = destinations.filter((destination) => destination.featured);
