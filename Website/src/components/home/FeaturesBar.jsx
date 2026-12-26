import React from 'react';
import { ShieldCheck, Feather, Truck, MapPin } from 'lucide-react';
import { CONTACT_INFO } from '../../data/contactInfo';

export default function FeaturesBar() {
  const features = [
    {
      icon: ShieldCheck,
      title: '100% Authentic Wax Batik',
      description: 'Genuine hand-drawn wax-resist batik artistry crafted in Sri Lanka.',
    },
    {
      icon: Feather,
      title: 'Normal Voil & Super Voil',
      description: 'Breathable everyday Normal Voil and ultra-soft Super Voil weaves with vibrant fast colours.',
    },
    {
      icon: Truck,
      title: 'Islandwide Delivery & COD',
      description: 'Reliable parcel dispatch across all 25 districts with Cash on Delivery.',
    },
    {
      icon: MapPin,
      title: 'Medirigiriya Showroom',
      description: `Visit ${CONTACT_INFO.shortAddress}. Open Mon–Sat (Closed Sundays & Poya Days).`,
    },
  ];

  return (
    <section className="bg-white py-10 sm:py-14 border-b border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <div
                key={i}
                className="bg-brand-cream/70 border border-stone-200/80 rounded-2xl p-5 flex items-start gap-3.5"
              >
                <div className="w-9 h-9 rounded-xl bg-white border border-stone-200 flex items-center justify-center text-[#0b1a30] shrink-0">
                  <Icon className="w-4 h-4 text-amber-700" />
                </div>
                <div>
                  <h4 className="font-serif text-sm sm:text-base font-semibold text-[#0b1a30] leading-snug mb-1">
                    {f.title}
                  </h4>
                  <p className="text-xs text-stone-600 font-light leading-relaxed">
                    {f.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
