import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  ChevronDown,
  Check,
  ArrowRight,
  ExternalLink,
  Truck,
} from 'lucide-react';
import { faqs } from '../data/faqs';
import { CONTACT_INFO } from '../data/contactInfo';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'General Saree Inquiry',
    message: '',
  });

  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);

    const msg = encodeURIComponent(
      `Hello Nandani Batik! 🌸\n\n` +
        `New Inquiry from Website:\n` +
        `• Name: ${formData.name}\n` +
        `• Phone / WhatsApp: ${formData.phone}\n` +
        (formData.email ? `• Email: ${formData.email}\n` : '') +
        `• Inquiry Type: ${formData.subject}\n` +
        `• Message: ${formData.message}\n\n` +
        `Please assist me when convenient.`
    );

    window.open(`https://wa.me/${CONTACT_INFO.whatsappNumber}?text=${msg}`, '_blank');
  };

  return (
    <div className="bg-brand-cream min-h-screen text-stone-800 antialiased selection:bg-[#0b1a30] selection:text-white">
      {/* Page Header */}
      <section className="border-b border-stone-200/80 bg-white/70">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-10 sm:pt-14 sm:pb-14 text-center">
          <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-stone-500 font-medium mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-600 inline-block" />
            <span>{CONTACT_INFO.brandName} • {CONTACT_INFO.shopName}</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl font-normal text-stone-900 tracking-tight leading-[1.15] mb-3 max-w-2xl mx-auto">
            Contact Us
          </h1>

          <p className="max-w-xl mx-auto text-xs sm:text-sm text-stone-600 font-light leading-relaxed">
            Visit our showroom in Medirigiriya or reach out via WhatsApp, phone, or email for saree inquiries and islandwide delivery orders.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-14 sm:space-y-20">
        {/* 1. CONTACT INFORMATION */}
        <section className="space-y-6">
          <div className="text-center max-w-xl mx-auto">
            <span className="text-[10px] uppercase tracking-[0.25em] text-stone-400 font-semibold block mb-1">
              Get In Touch
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-normal text-stone-900">
              Contact Information
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {/* Store Address */}
            <div className="bg-white p-5 sm:p-7 border border-stone-200/90 rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.02)] flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase tracking-widest text-amber-800 font-medium bg-amber-50/80 px-3 py-1 rounded-full border border-amber-200/60">
                    Showroom Address
                  </span>
                  <div className="w-9 h-9 rounded-full bg-stone-50 border border-stone-200/80 flex items-center justify-center text-stone-700">
                    <MapPin className="w-4 h-4" />
                  </div>
                </div>
                <h3 className="font-serif text-lg text-stone-900 font-medium">
                  {CONTACT_INFO.shopName}
                </h3>
                <p className="text-xs text-stone-600 font-light leading-relaxed">
                  Track 09 Junction, Medirigiriya, Sri Lanka
                </p>
              </div>
              <div className="pt-4 border-t border-stone-100">
                <a
                  href={CONTACT_INFO.mapDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-stone-900 hover:text-amber-800 font-medium transition-colors"
                >
                  <span>View on Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Phone & WhatsApp */}
            <div className="bg-white p-5 sm:p-7 border border-stone-200/90 rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.02)] flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase tracking-widest text-amber-800 font-medium bg-amber-50/80 px-3 py-1 rounded-full border border-amber-200/60">
                    Phone & WhatsApp
                  </span>
                  <div className="w-9 h-9 rounded-full bg-stone-50 border border-stone-200/80 flex items-center justify-center text-stone-700">
                    <Phone className="w-4 h-4" />
                  </div>
                </div>
                <h3 className="font-serif text-lg text-stone-900 font-medium">
                  Direct Hotlines
                </h3>
                <div className="space-y-1.5 text-xs text-stone-600 font-light">
                  <p>
                    <strong className="font-medium text-stone-800">WhatsApp:</strong>{' '}
                    <a
                      href={`https://wa.me/${CONTACT_INFO.whatsappNumber}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-stone-900 underline decoration-stone-300"
                    >
                      {CONTACT_INFO.whatsappDisplay}
                    </a>
                  </p>
                  <p>
                    <strong className="font-medium text-stone-800">Voice Call:</strong>{' '}
                    <a href={`tel:${CONTACT_INFO.telPrimary}`} className="hover:text-stone-900">
                      071 395 5066
                    </a>{' '}
                    /{' '}
                    <a href={`tel:${CONTACT_INFO.telSecondary}`} className="hover:text-stone-900">
                      076 255 1977
                    </a>
                  </p>
                </div>
              </div>
              <div className="pt-4 border-t border-stone-100">
                <a
                  href={`https://wa.me/${CONTACT_INFO.whatsappNumber}?text=${encodeURIComponent(
                    'Hello Nandani Batik, I have an inquiry regarding your sarees.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-stone-900 hover:text-amber-800 font-medium transition-colors"
                >
                  <span>Chat on WhatsApp</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Email & Facebook */}
            <div className="bg-white p-5 sm:p-7 border border-stone-200/90 rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.02)] flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase tracking-widest text-amber-800 font-medium bg-amber-50/80 px-3 py-1 rounded-full border border-amber-200/60">
                    Email & Social
                  </span>
                  <div className="w-9 h-9 rounded-full bg-stone-50 border border-stone-200/80 flex items-center justify-center text-stone-700">
                    <Mail className="w-4 h-4" />
                  </div>
                </div>
                <h3 className="font-serif text-lg text-stone-900 font-medium">
                  Online Channels
                </h3>
                <div className="space-y-1.5 text-xs text-stone-600 font-light">
                  <p>
                    <strong className="font-medium text-stone-800">Email:</strong>{' '}
                    <a
                      href={`mailto:${CONTACT_INFO.email}`}
                      className="hover:text-stone-900 underline decoration-stone-300"
                    >
                      {CONTACT_INFO.email}
                    </a>
                  </p>
                  <p>Follow us on Facebook for new Voile Batik arrivals and updates.</p>
                </div>
              </div>
              <div className="pt-4 border-t border-stone-100">
                <a
                  href={CONTACT_INFO.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-stone-900 hover:text-amber-800 font-medium transition-colors"
                >
                  <span>Visit Facebook Page</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Opening Hours & Delivery */}
            <div className="bg-white p-5 sm:p-7 border border-stone-200/90 rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.02)] flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase tracking-widest text-amber-800 font-medium bg-amber-50/80 px-3 py-1 rounded-full border border-amber-200/60">
                    Opening Hours & Delivery
                  </span>
                  <div className="w-9 h-9 rounded-full bg-stone-50 border border-stone-200/80 flex items-center justify-center text-stone-700">
                    <Clock className="w-4 h-4" />
                  </div>
                </div>
                <h3 className="font-serif text-lg text-stone-900 font-medium">
                  Store Hours & Service
                </h3>
                <div className="space-y-1.5 text-xs text-stone-600 font-light">
                  <p>{CONTACT_INFO.hoursOpen}</p>
                  <p className="text-rose-700 font-medium">{CONTACT_INFO.hoursClosed}</p>
                </div>
              </div>
              <div className="pt-4 border-t border-stone-100 flex items-center gap-2 text-xs text-stone-700 font-medium">
                <Truck className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Sri Lanka Islandwide Delivery (COD Available)</span>
              </div>
            </div>
          </div>
        </section>

        {/* 2. CONTACT FORM */}
        <section className="bg-white border border-stone-300/80 rounded-2xl p-5 sm:p-10 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
          <div className="max-w-2xl mx-auto space-y-7">
            <div className="text-center space-y-2">
              <span className="text-[10px] uppercase tracking-[0.25em] text-stone-400 font-semibold block">
                Direct Message
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-normal text-stone-900">
                Send Us an Inquiry
              </h2>
              <p className="font-serif italic text-xs sm:text-sm text-amber-900/80">
                Fill in your details below to send your message directly to our WhatsApp desk
              </p>
            </div>

            {submitted ? (
              <div className="p-6 sm:p-8 bg-stone-50 border border-stone-200 rounded-2xl text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-[#0b1a30] text-white flex items-center justify-center mx-auto">
                  <Check className="w-6 h-6 stroke-2" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-serif text-lg text-stone-900 font-medium">
                    Thank You, {formData.name}
                  </h4>
                  <p className="text-xs text-stone-600 font-light max-w-md mx-auto leading-relaxed">
                    Your inquiry has been prepared for WhatsApp ({CONTACT_INFO.whatsappDisplay}). We will get back to you promptly.
                  </p>
                </div>
                <div className="pt-2">
                  <button
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({
                        name: '',
                        email: '',
                        phone: '',
                        subject: 'General Saree Inquiry',
                        message: '',
                      });
                    }}
                    className="text-xs uppercase tracking-widest text-stone-700 hover:text-stone-900 underline font-medium cursor-pointer"
                  >
                    Submit Another Inquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-stone-600 font-medium mb-1.5">
                      Your Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. Dilini Samarasekara"
                      className="w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-stone-800 focus:outline-none focus:border-stone-800"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-stone-600 font-medium mb-1.5">
                      Phone / WhatsApp Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="e.g. 071 395 5066"
                      className="w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-stone-800 focus:outline-none focus:border-stone-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-stone-600 font-medium mb-1.5">
                      Email Address (Optional)
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="e.g. name@example.com"
                      className="w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-stone-800 focus:outline-none focus:border-stone-800"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-wider text-stone-600 font-medium mb-1.5">
                      Subject
                    </label>
                    <select
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      className="w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-stone-800 focus:outline-none focus:border-stone-800"
                    >
                      <option value="General Saree Inquiry">General Saree Inquiry</option>
                      <option value="Custom Colorway Request">Custom Colorway & Design Request</option>
                      <option value="Group or Bulk Orders">Group or Bulk Saree Inquiry</option>
                      <option value="Islandwide Delivery Inquiry">Islandwide Delivery & Order Status</option>
                      <option value="Saree Care Guidance">Saree Care & Maintenance</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider text-stone-600 font-medium mb-1.5">
                    Your Message <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Tell us which Normal Voil or Super Voil saree you are interested in, or ask any question..."
                    className="w-full bg-white border border-stone-300 rounded-xl px-3.5 py-2.5 text-stone-800 focus:outline-none focus:border-stone-800 resize-none"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full bg-[#0b1a30] hover:bg-stone-800 text-white py-3.5 rounded-full text-xs uppercase tracking-widest font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-400" />
                    <span>Send Message via WhatsApp</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>

        {/* 3. EMBEDDED GOOGLE MAP */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <span className="text-[10px] uppercase tracking-[0.25em] text-stone-400 font-semibold block mb-1">
                Location Map
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-normal text-stone-900">
                Find {CONTACT_INFO.shopName}
              </h2>
              <p className="text-xs text-stone-500 font-light mt-1">
                {CONTACT_INFO.shortAddress}
              </p>
            </div>
            <a
              href={CONTACT_INFO.mapDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-stone-900 hover:text-amber-800 font-medium transition-colors self-start sm:self-auto"
            >
              <span>Open in Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="bg-white p-2 sm:p-3 border border-stone-200/90 rounded-2xl shadow-xs">
            <iframe
              title="Nandani Saree Center Location Map"
              src={CONTACT_INFO.mapEmbedUrl}
              className="w-full h-72 sm:h-96 border-0 rounded-xl block"
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        </section>

        {/* 4. FAQ SECTION */}
        <section className="space-y-8">
          <div className="text-center max-w-xl mx-auto">
            <span className="text-[10px] uppercase tracking-[0.25em] text-stone-400 font-semibold block mb-1">
              Frequently Asked Questions
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-normal text-stone-900">
              FAQ
            </h2>
            <p className="text-xs text-stone-500 font-light mt-1">
              Quick answers about our sarees, ordering, and islandwide delivery
            </p>
          </div>

          <div className="bg-white border border-stone-200/90 rounded-2xl divide-y max-w-3xl mx-auto shadow-[0_1px_4px_rgba(0,0,0,0.02)] overflow-hidden">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="p-4 sm:p-6 transition-colors">
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-start justify-between text-left gap-4 cursor-pointer group"
                  >
                    <span className="font-serif text-sm sm:text-base text-stone-900 group-hover:text-stone-600 transition-colors font-medium">
                      {faq.question}
                    </span>
                    <div className="w-6 h-6 rounded-full border border-stone-200 flex items-center justify-center shrink-0 mt-0.5 text-stone-400 group-hover:text-stone-800 transition-colors">
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                  </button>

                  {isOpen && (
                    <div className="pt-4 text-xs sm:text-sm text-stone-600 font-light leading-relaxed border-t border-stone-100 mt-4 animate-fadeIn">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
