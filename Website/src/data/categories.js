import saree_1_1 from '../assets/images/sarees/saree 1.1.png';
import saree_2_1 from '../assets/images/sarees/saree 2.1.png';
import saree_3_2 from '../assets/images/sarees/saree 3.2.png';
import saree_4_1 from '../assets/images/sarees/saree 4.1.png';

// 4 Primary Fabric Types as requested
export const FABRIC_TYPES = [
  'Normal Voil Sarees',
  'Super Voil Sarees',
  'Cotton Batik Sarees',
  'Silk Batik Sarees',
];

// 7 Saree Design Types
export const DESIGN_TYPES = [
  'Floral Design',
  'Traditional Design',
  'Peacock Design',
  'Elephant Design',
  'Abstract Design',
  'Geometric Design',
  'Nature Design',
];

// 4 Colour Combination Types
export const COLOUR_TYPES = [
  'Single Colour',
  'Two Colour',
  'Three Colour',
  'Multi Colour',
];

// 12 Main Atelier Colours with hex codes
export const MAIN_COLOURS = [
  { name: 'Black', hex: '#000000' },
  { name: 'Red', hex: '#dc2626' },
  { name: 'Blue', hex: '#2563eb' },
  { name: 'Green', hex: '#16a34a' },
  { name: 'Purple', hex: '#9333ea' },
  { name: 'Pink', hex: '#ec4899' },
  { name: 'Yellow', hex: '#eab308' },
  { name: 'Brown', hex: '#78350f' },
  { name: 'White', hex: '#ffffff' },
  { name: 'Maroon', hex: '#800000' },
  { name: 'Orange', hex: '#ea580c' },
  { name: 'Navy Blue', hex: '#0b1a30' },
];

export const categories = [
  {
    id: 'all',
    name: 'All Sarees',
    fabricType: 'All',
    description: 'Explore the full bespoke Nandani Batik saree collection',
    image: '',
  },
  {
    id: 'normal-voil',
    name: 'Normal Voil Sarees',
    fabricType: 'Normal Voil Sarees',
    description: 'Lightweight, airy, everyday elegant voile batik sarees',
    image: saree_3_2,
  },
  {
    id: 'super-voil',
    name: 'Super Voil Sarees',
    fabricType: 'Super Voil Sarees',
    description: 'Premium ultra-soft voile sarees with refined artisan motifs',
    image: saree_4_1,
  },
  {
    id: 'cotton-batik',
    name: 'Cotton Batik Sarees',
    fabricType: 'Cotton Batik Sarees',
    description: '100% breathable pure cotton batik sarees crafted for all occasions',
    image: saree_1_1,
  },
  {
    id: 'silk-batik',
    name: 'Silk Batik Sarees',
    fabricType: 'Silk Batik Sarees',
    description: 'Luxurious authentic silk batik sarees with rich hand-waxed lustre',
    image: saree_2_1,
  },
];
