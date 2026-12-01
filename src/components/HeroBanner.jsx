import React from 'react';
import { Sparkles, ArrowRight, ShieldCheck, HeartHandshake, Award } from 'lucide-react';

export default function HeroBanner({ onSelectCategory }) {
  return (
    <section className="bg-[#FFF2DF] pt-6 pb-4 sm:pb-8 border-b border-[#DFC8A8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Banner Card */}
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-[#5B1421] via-[#430E18] to-[#2C1810] text-[#FFF2DF] shadow-xl border border-[#D4AF37]/40">
          
          {/* Subtle ornate background overlay */}
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#D4AF37_1px,transparent_1px)] [background-size:16px_16px]" />

          <div className="relative z-10 px-6 py-10 sm:px-12 sm:py-16 md:py-20 flex flex-col md:flex-row items-center justify-between gap-8">
            
            {/* Left Content */}
            <div className="max-w-xl text-center md:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-[#D4AF37] text-xs font-semibold tracking-widest uppercase mb-4">
                <Sparkles className="w-3.5 h-3.5" />
                <span>The Festive Jamdani & Silk Edition</span>
              </div>

              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#FFF2DF] leading-tight">
                Elegance Woven in Every Thread
              </h2>

              <p className="mt-3 sm:mt-4 text-sm sm:text-base text-[#EAD1B2] leading-relaxed font-light">
                Inspired by the venerable artisan heritage of Aarong. Discover exquisite Jamdani sarees, Kantha stoles, tailored kotis, and artisanal kurtis lovingly woven across Bengal.
              </p>

              <div className="mt-6 sm:mt-8 flex flex-wrap items-center justify-center md:justify-start gap-3">
                <button
                  onClick={() => onSelectCategory('Saree')}
                  className="px-6 py-3 rounded-full bg-[#D4AF37] hover:bg-[#C59B27] text-[#430E18] font-serif font-bold text-sm tracking-wider uppercase transition-all duration-200 shadow-md hover:scale-105 active:scale-95 flex items-center gap-2"
                >
                  <span>Explore Sarees</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  onClick={() => onSelectCategory('Kurti')}
                  className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 text-[#FFF2DF] font-medium text-sm tracking-wide border border-[#DFC8A8]/40 transition-all duration-200 backdrop-blur-sm"
                >
                  View Kurtis & Kotis
                </button>
              </div>
            </div>

            {/* Right Highlights: 3 Heritage Badges */}
            <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-1 gap-3.5 w-full md:w-auto">
              <div className="bg-[#FFF2DF]/10 backdrop-blur-md rounded-2xl p-4 border border-[#D4AF37]/30 flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-[#5B1421] text-[#D4AF37]">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-serif text-xs font-bold text-[#FFF2DF]">Sonargaon Jamdani</h4>
                  <p className="text-[11px] text-[#EAD1B2]">UNESCO Intangible Heritage</p>
                </div>
              </div>

              <div className="bg-[#FFF2DF]/10 backdrop-blur-md rounded-2xl p-4 border border-[#D4AF37]/30 flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-[#5B1421] text-[#D4AF37]">
                  <HeartHandshake className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-serif text-xs font-bold text-[#FFF2DF]">Fair Trade Craft</h4>
                  <p className="text-[11px] text-[#EAD1B2]">Supporting 2,500+ Rural Artisans</p>
                </div>
              </div>

              <div className="bg-[#FFF2DF]/10 backdrop-blur-md rounded-2xl p-4 border border-[#D4AF37]/30 flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-[#5B1421] text-[#D4AF37]">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-serif text-xs font-bold text-[#FFF2DF]">Pure Mulberry Silk</h4>
                  <p className="text-[11px] text-[#EAD1B2]">Rajshahi Certified Quality</p>
                </div>
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
