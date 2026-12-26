import React from 'react';
import HeroBanner from '../components/home/HeroBanner';
import FabricCollections from '../components/home/FabricCollections';
import BestsellerSection from '../components/home/BestsellerSection';
import FeaturesBar from '../components/home/FeaturesBar';

export default function HomePage({ setActivePage, setSelectedCategory }) {
  return (
    <div className="space-y-0">
      <HeroBanner
        setActivePage={setActivePage}
        setSelectedCategory={setSelectedCategory}
      />
      <FabricCollections
        setActivePage={setActivePage}
        setSelectedCategory={setSelectedCategory}
      />
      <BestsellerSection
        setActivePage={setActivePage}
        setSelectedCategory={setSelectedCategory}
      />
      <FeaturesBar />
    </div>
  );
}
