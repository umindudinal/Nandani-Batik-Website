import saree_3_2 from '../assets/images/sarees/saree 3.2.png';
import saree_4_1 from '../assets/images/sarees/saree 4.1.png';
import saree_2_1 from '../assets/images/sarees/saree 2.1.png';

// Primary Saree Types (Normal Voil, Super Voil & Handloom)
export const FABRIC_TYPES = [
  'Normal Voil Sarees',
  'Super Voil Sarees',
  'Handloom Sarees',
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

export function isHandloomSaree(saree) {
  if (!saree) return false;
  const cat = String(saree.category || '').toLowerCase();
  const fabricType = String(saree.fabricType || '').toLowerCase();
  const label = String(saree.categoryLabel || '').toLowerCase();
  return (
    cat === 'handloom' ||
    fabricType.includes('handloom') ||
    label.includes('handloom')
  );
}

export const batikCategories = [
  {
    id: 'all',
    name: 'All Batik Sarees',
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
];

export const categories = [
  ...batikCategories,
  {
    id: 'handloom',
    name: 'Handloom Sarees',
    fabricType: 'Handloom Sarees',
    description: 'Authentic handwoven Sri Lankan cotton handloom sarees with artisanal borders',
    image: saree_2_1,
  },
];
