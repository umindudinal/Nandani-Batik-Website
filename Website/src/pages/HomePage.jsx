import React from 'react';
import HeroBanner from '../components/home/HeroBanner';
import FeaturesBar from '../components/home/FeaturesBar';
import BestsellerSection from '../components/home/BestsellerSection';

export default function HomePage({ setActivePage, setSelectedCategory }) {
  return (
    <div className="space-y-0">
      <HeroBanner
        setActivePage={setActivePage}
        setSelectedCategory={setSelectedCategory}
      />
      <FeaturesBar />
      
      <BestsellerSection
        setActivePage={setActivePage}
        setSelectedCategory={setSelectedCategory}
      />
    </div>
  );
}
