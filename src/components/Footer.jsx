import React from 'react';
import { Mail, Phone, MapPin } from 'lucide-react';

export default function Footer({ 
  onSelectCategory, 
  categories = ['Saree', 'Scarf', 'Koti', 'Kurti'] 
}) {
  return (
    <footer className="bg-[#2C1810] text-[#FFF2DF] border-t-4 border-[#D4AF37] mt-auto">
      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-8 lg:gap-12">
          
          {/* Brand Heritage Story & Contact */}
          <div className="space-y-4 max-w-lg">
            <div className="flex items-center gap-3">
              <img 
                src={`${import.meta.env.BASE_URL}logo.jpeg`} 
                alt="Silk Somvar" 
                className="h-11 w-auto object-contain rounded-lg bg-[#FFFAF3]/90 p-1"
              />
              <div>
                <h4 className="font-serif text-xl font-bold tracking-wider text-[#D4AF37] leading-none">
                  SILK SOMVAR
                </h4>
                <span className="text-[13px] font-bold tracking-[0.18em] uppercase text-[#DFC8A8] block mt-1">
                  AND HANDYCRAFTS
                </span>
              </div>
            </div>

            <p className="text-xs text-[#DFC8A8] leading-relaxed max-w-sm">
              A commitment to creativity and innovation
            </p>

            <div className="pt-2 text-xs text-[#DFC8A8] space-y-1">
              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#D4AF37]" />
                <span>Dhaka, Bangladesh</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#D4AF37]" />
                <a href="tel:+8801768762300" className="hover:text-[#FFF2DF] transition-colors">
                  +8801768762300
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#D4AF37]" />
                <a href="mailto:sohelysharmin85@gmail.com" className="hover:text-[#FFF2DF] transition-colors">
                  sohelysharmin85@gmail.com
                </a>
              </p>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h5 className="font-serif text-sm font-bold text-[#D4AF37] uppercase tracking-wider mb-4">
              Categories
            </h5>
            <ul className="space-y-2.5 text-xs text-[#DFC8A8]">
              {categories.map((cat) => (
                <li key={cat}>
                  <button
                    onClick={() => {
                      onSelectCategory(cat);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-[#FFF2DF] hover:underline transition-colors cursor-pointer"
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

        </div>

        {/* Bottom copyright & legal */}
        <div className="mt-10 pt-6 border-t border-[#430E18] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8C6D58]">
          <p>© {new Date().getFullYear()} SILK SOMVAR.</p>
          <div className="flex gap-4">
            <a href="#privacy" onClick={(e) => e.preventDefault()} className="hover:text-[#DFC8A8]">Privacy Policy</a>
            <span>•</span>
            <a href="#terms" onClick={(e) => e.preventDefault()} className="hover:text-[#DFC8A8]">Terms of Service</a>
          </div>
        </div>

      </div>
    </footer>
  );
}
