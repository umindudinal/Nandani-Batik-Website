import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  ChevronDown,
  Check,
  ExternalLink,
  Truck,
  Send,
} from 'lucide-react';
import { faqs } from '../data/faqs';
import { CONTACT_INFO } from '../data/contactInfo';
import { FacebookIcon, WhatsAppIcon } from '../components/common/BrandIcons';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'General Saree Inquiry',
    message: '',
  });

  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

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
      {/* Sleek Editorial Header */}
      <section className="border-b border-stone-200/80 bg-white/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-9 sm:pt-14 sm:pb-12 text-center">

          <h1 className="font-serif text-3xl sm:text-5xl font-normal text-[#0b1a30] tracking-tight leading-[1.12] mb-3 max-w-2xl mx-auto">
            Get in Touch With Us
          </h1>

          <p className="max-w-xl mx-auto text-xs sm:text-sm text-stone-600 font-light leading-relaxed">
            Visit our Medirigiriya showroom or connect with us directly for Normal Voil & Super Voil batik saree inquiries and islandwide delivery orders.
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-12 sm:space-y-16">
        {/* 1 & 2. SPLIT CONTACT HUB: LEFT INFO PANEL + RIGHT CONTACT FORM */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* LEFT: Unified Dark Sapphire Contact Information Card */}
          <div className="lg:col-span-5 bg-[#0b1a30] text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -top-20 -right-20 w-56 h-56 rounded-full bg-amber-400/10 blur-3xl pointer-events-none" />

            <div className="space-y-7 relative z-10">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-amber-300 font-semibold block mb-1.5">
                  Contact Information
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-normal text-white">
                  {CONTACT_INFO.shopName}
                </h2>
                <p className="text-xs text-slate-300 font-light mt-1.5 leading-relaxed">
                  Reach our team directly by phone, WhatsApp, email, or visit us in person.
                </p>
              </div>

              <div className="space-y-5 text-xs">
                {/* Address */}
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-amber-300" />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 font-mono block">
                      Showroom Address
                    </span>
                    <p className="text-slate-100 leading-relaxed">
                      {CONTACT_INFO.address}
                    </p>
                  </div>
                </div>

                {/* WhatsApp & Voice */}
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4 text-amber-300" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 font-mono block">
                      WhatsApp & Voice Call
                    </span>
                    <p className="text-slate-100">
                      WhatsApp:{' '}
                      <a
                        href={`https://wa.me/${CONTACT_INFO.whatsappNumber}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-amber-200 hover:underline"
                      >
                        {CONTACT_INFO.whatsappDisplay}
                      </a>
                    </p>
                    <p className="text-slate-200">
                      Call:{' '}
                      <a href={`tel:${CONTACT_INFO.telPrimary}`} className="hover:text-white">
                        071 395 5066
                      </a>{' '}
                      /{' '}
                      <a href={`tel:${CONTACT_INFO.telSecondary}`} className="hover:text-white">
                        076 255 1977
                      </a>
                    </p>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4 text-amber-300" />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 font-mono block">
                      Email Address
                    </span>
                    <a
                      href={`mailto:${CONTACT_INFO.email}`}
                      className="text-slate-100 hover:text-amber-200 transition-colors break-all"
                    >
                      {CONTACT_INFO.email}
                    </a>
                  </div>
                </div>

                {/* Hours */}
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                    <Clock className="w-4 h-4 text-amber-300" />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 font-mono block">
                      Opening Hours
                    </span>
                    <p className="text-slate-100">{CONTACT_INFO.hoursOpen}</p>
                    <p className="text-amber-300 font-medium">{CONTACT_INFO.hoursClosed}</p>
                  </div>
                </div>

                {/* Delivery */}
                <div className="flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
                    <Truck className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 font-mono block">
                      Delivery Service
                    </span>
                    <p className="text-slate-100">Sri Lanka Islandwide Delivery (COD Available)</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Quick Action Links */}
            <div className="pt-6 mt-7 border-t border-white/10 flex flex-wrap items-center gap-2.5 relative z-10">
              <a
                href={`https://wa.me/${CONTACT_INFO.whatsappNumber}?text=${encodeURIComponent(
                  'Hello Nandani Batik, I have an inquiry regarding your sarees.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-w-36 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-full text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <WhatsAppIcon className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>

              <a
                href={CONTACT_INFO.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-w-36 bg-white/10 hover:bg-white/20 border border-white/20 text-white px-4 py-2.5 rounded-full text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <FacebookIcon className="w-3.5 h-3.5" />
                <span>Facebook</span>
              </a>
            </div>
          </div>

          {/* RIGHT: Clean Contact Inquiry Form Card */}
          <div className="lg:col-span-7 bg-white border border-stone-200/90 rounded-3xl p-5 sm:p-8 lg:p-10 shadow-xs flex flex-col justify-center">
            <div className="space-y-6">
              <div>
                <span className="text-[10px] uppercase tracking-[0.22em] text-amber-800 font-mono font-semibold block mb-1">
                  Send a Message
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#0b1a30]">
                  Quick Inquiry Form
                </h2>
                <p className="text-xs text-stone-500 font-light mt-1">
                  Write your message below and send it straight to our WhatsApp desk ({CONTACT_INFO.whatsappDisplay}).
                </p>
              </div>

              {submitted ? (
                <div className="p-6 sm:p-8 bg-brand-cream border border-stone-200 rounded-2xl text-center space-y-4">
                  <div className="w-12 h-12 rounded-full bg-[#0b1a30] text-white flex items-center justify-center mx-auto">
                    <Check className="w-6 h-6 stroke-2" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-serif text-lg text-stone-900 font-medium">
                      Thank You, {formData.name}
                    </h4>
                    <p className="text-xs text-stone-600 font-light max-w-md mx-auto leading-relaxed">
                      Your message has been prepared for WhatsApp. We will respond promptly during store hours.
                    </p>
                  </div>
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
                    className="px-5 py-2 rounded-full bg-white border border-stone-300 hover:border-stone-800 text-xs uppercase tracking-wider text-stone-800 font-medium transition-colors cursor-pointer"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-stone-600 font-medium mb-1.5">
                        Full Name <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="e.g. Dilini Samarasekara"
                        className="w-full bg-stone-50/70 focus:bg-white border border-stone-200 focus:border-[#0b1a30] rounded-xl px-4 py-3 text-stone-800 focus:outline-none transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-stone-600 font-medium mb-1.5">
                        Phone / WhatsApp <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="e.g. 071 395 5066"
                        className="w-full bg-stone-50/70 focus:bg-white border border-stone-200 focus:border-[#0b1a30] rounded-xl px-4 py-3 text-stone-800 focus:outline-none transition-colors"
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
                        className="w-full bg-stone-50/70 focus:bg-white border border-stone-200 focus:border-[#0b1a30] rounded-xl px-4 py-3 text-stone-800 focus:outline-none transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] uppercase tracking-wider text-stone-600 font-medium mb-1.5">
                        Subject
                      </label>
                      <select
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        className="w-full bg-stone-50/70 focus:bg-white border border-stone-200 focus:border-[#0b1a30] rounded-xl px-4 py-3 text-stone-800 focus:outline-none transition-colors cursor-pointer"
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
                      Message <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Tell us which Normal Voil or Super Voil saree you are interested in, or ask any question..."
                      className="w-full bg-stone-50/70 focus:bg-white border border-stone-200 focus:border-[#0b1a30] rounded-xl px-4 py-3 text-stone-800 focus:outline-none transition-colors resize-none"
                    />
                  </div>

                  <div className="pt-1">
                    <button
                      type="submit"
                      className="w-full bg-[#0b1a30] hover:bg-brand-blue-800 text-white py-3.5 px-6 rounded-full text-xs uppercase tracking-widest font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
                    >
                      <Send className="w-3.5 h-3.5 text-amber-300" />
                      <span>Send Inquiry via WhatsApp</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* 3. EMBEDDED GOOGLE MAP SHOWCASE */}
        <section className="bg-white border border-stone-200/90 rounded-3xl p-4 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-amber-800 font-semibold block">
                Store Location
              </span>
              <h2 className="font-serif text-xl sm:text-2xl font-normal text-[#0b1a30]">
                Visit {CONTACT_INFO.shopName} in Medirigiriya
              </h2>
            </div>
            <a
              href={CONTACT_INFO.mapDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brand-cream border border-stone-200 hover:border-[#0b1a30] text-xs font-medium text-[#0b1a30] transition-colors self-start sm:self-auto"
            >
              <span>Open in Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="rounded-2xl overflow-hidden border border-stone-200/80">
            <iframe
              title="Nandani Saree Center Location Map"
              src={CONTACT_INFO.mapEmbedUrl}
              className="w-full h-72 sm:h-96 border-0 block"
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        </section>

        {/* 4. FAQ SECTION */}
        <section className="space-y-6 sm:space-y-8">
          <div className="text-center max-w-xl mx-auto">
            <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-amber-800 font-semibold block mb-1">
              Helpful Answers
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-normal text-[#0b1a30]">
              Frequently Asked Questions
            </h2>
            <p className="text-xs text-stone-500 font-light mt-1">
              Common questions about our batik sarees, ordering, and islandwide delivery
            </p>
          </div>

          <div className="max-w-3xl mx-auto space-y-3">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className={`bg-white border rounded-2xl transition-colors overflow-hidden ${
                    isOpen ? 'border-[#0b1a30]/35 shadow-xs' : 'border-stone-200/90'
                  }`}
                >
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full p-4 sm:p-5 flex items-center justify-between text-left gap-4 cursor-pointer group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-7 h-7 rounded-full bg-brand-cream border border-stone-200/90 text-[10px] font-mono font-semibold text-amber-800 flex items-center justify-center shrink-0">
                        0{idx + 1}
                      </span>
                      <span className="font-serif text-sm sm:text-base text-stone-900 group-hover:text-[#0b1a30] transition-colors font-medium">
                        {faq.question}
                      </span>
                    </div>
                    <div className="w-7 h-7 rounded-full border border-stone-200 flex items-center justify-center shrink-0 text-stone-400 group-hover:text-[#0b1a30] transition-colors">
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-4 pb-5 sm:px-5 sm:pb-5 pl-14 sm:pl-15 text-xs sm:text-sm text-stone-600 font-light leading-relaxed animate-fadeIn">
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
