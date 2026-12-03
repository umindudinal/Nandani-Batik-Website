import React from 'react';
import { Palette, Layers, Sparkles, Truck } from 'lucide-react';

export default function FeaturesBar() {
  const features = [
    {
      title: 'Handcrafted Wax Batik',
      description: 'Drawn with molten beeswax and canting pens by master Sri Lankan artisans. Zero digital prints.',
    },
    {
      title: 'Pure Silk & Ceylon Handloom',
      description: 'Lustrous mulberry silks and breathable combed cottons dyed in rich, colorfast reactive baths.',
    },
    {
      title: 'Colorfast Artisan Dyeing',
      description: 'Immersion-dyed in temperature-controlled baths to ensure vibrant, lasting shades that resist fading.',
    },
    {
      title: 'Doorstep Islandwide Delivery',
      description: 'Fast, secure parcel dispatch with Cash on Delivery (COD) available across all 25 districts.',
    },
  ];

  return (
    <section className="bg-brand-cream border-y border-stone-200/80 py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-0 sm:gap-8 lg:gap-12 divide-y sm:divide-y-0 sm:divide-x divide-stone-200/80">
          {features.map((f, i) => (
            <div
              key={i}
              className={`flex flex-col justify-start ${i !== 0 ? 'pt-5 sm:pt-0 sm:pl-8 lg:pl-10' : ''} ${i !== features.length - 1 ? 'pb-5 sm:pb-0' : ''}`}
            >
              <div className="text-[10px] font-mono tracking-widest text-amber-700 uppercase mb-1">
                0{i + 1}
              </div>
              <h4 className="font-serif text-base font-semibold text-stone-900 leading-snug mb-2">
                {f.title}
              </h4>
              <p className="text-xs text-stone-600 leading-relaxed">
                {f.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
