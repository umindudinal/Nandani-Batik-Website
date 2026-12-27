import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import saree_3_2 from '../../assets/images/sarees/saree 3.2.png';
import saree_4_1 from '../../assets/images/sarees/saree 4.1.png';

export default function FabricCollections({ setActivePage, setSelectedCategory }) {
  const { sarees, navigateTo } = useCart();

  const normalVoilCount = sarees.filter(
    (s) => s.category === 'normal-voil' || s.fabricType === 'Normal Voil Sarees'
  ).length;

  const superVoilCount = sarees.filter(
    (s) => s.category === 'super-voil' || s.fabricType === 'Super Voil Sarees'
  ).length;

  const collections = [
    {
      id: 'normal-voil',
      kicker: 'Everyday Breathable Weave',
      title: 'Normal Voil Sarees',
      description:
        'Lightweight, airy drapes crafted for effortless daily and office wear across tropical Sri Lanka.',
      count: normalVoilCount,
      image: saree_3_2,
    },
    {
      id: 'super-voil',
      kicker: 'Signature Soft Drape',
      title: 'Super Voil Sarees',
      description:
        'Ultra-soft, finely woven voile with rich artisan batik motifs designed for festive and special occasions.',
      count: superVoilCount,
      image: saree_4_1,
    },
  ];

  const handleSelectCollection = (catId) => {
    if (navigateTo) {
      navigateTo('shop', catId);
    } else {
      if (setSelectedCategory) setSelectedCategory(catId);
      if (setActivePage) setActivePage('shop');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="py-12 sm:py-16 bg-white border-b border-stone-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8 sm:mb-10">
          <div>
            <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.22em] text-amber-800 block mb-1">
              Curated Fabrics
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-stone-900">
              Shop by Fabric Collection
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-stone-500 font-light">
            Exclusively crafted in authentic Normal Voil & Super Voil
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-8">
          {collections.map((col) => (
            <div
              key={col.id}
              onClick={() => handleSelectCollection(col.id)}
              className="group relative bg-brand-cream border border-stone-200/90 hover:border-[#0b1a30]/50 rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-12 transition-all duration-300 cursor-pointer shadow-2xs hover:shadow-md"
            >
              {/* Left / Top Thumbnail */}
              <div className="sm:col-span-5 relative aspect-4/3 sm:aspect-3/4 bg-stone-100 overflow-hidden">
                <img
                  src={col.image}
                  alt={col.title}
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                />
              </div>

              {/* Right / Bottom Details */}
              <div className="sm:col-span-7 p-4 sm:p-7 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-amber-800 font-semibold">
                      {col.kicker}
                    </span>
                    {col.count > 0 && (
                      <span className="text-[10px] font-mono bg-white border border-stone-200 rounded-full px-2.5 py-0.5 text-stone-600 shrink-0">
                        {col.count} Designs
                      </span>
                    )}
                  </div>

                  <h3 className="font-serif text-xl sm:text-2xl font-medium text-[#0b1a30] group-hover:text-brand-blue-700 transition-colors">
                    {col.title}
                  </h3>

                  <p className="text-xs sm:text-xs text-stone-600 font-light leading-relaxed line-clamp-3">
                    {col.description}
                  </p>
                </div>

                <div className="pt-3.5 mt-3 border-t border-stone-200/80 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#0b1a30]">
                  <span>Explore {col.title.replace(' Sarees', '')}</span>
                  <ArrowRight className="w-4 h-4 text-amber-700 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
