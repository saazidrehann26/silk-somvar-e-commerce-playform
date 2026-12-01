import React from 'react';

export default function CategoryMenu({
  categories,
  selectedCategory,
  onSelectCategory
}) {
  return (
    <nav 
      aria-label="Category Navigation"
      className="bg-[#FFF2DF] border-b border-[#DFC8A8] sticky top-[73px] sm:top-[77px] z-30 shadow-sm"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
        {/* Clean, Centered Horizontal 4-Category Menu */}
        <div className="flex items-center justify-center gap-2.5 sm:gap-4 flex-wrap">
          {categories.map((category) => {
            const isActive = selectedCategory === category;

            return (
              <button
                key={category}
                onClick={() => onSelectCategory(category)}
                className={`
                  px-6 sm:px-8 py-2 sm:py-2.5 rounded-full text-sm sm:text-base font-serif font-semibold tracking-wider
                  transition-all duration-300 ease-out select-none cursor-pointer
                  ${isActive
                    ? 'bg-[#5B1421] text-[#FFF2DF] shadow-md border-2 border-[#D4AF37] scale-105'
                    : 'bg-[#FFFAF3] text-[#430E18] border border-[#DFC8A8] hover:border-[#5B1421] hover:text-[#5B1421] hover:bg-[#F5E4CB] hover:scale-105 hover:shadow-sm'
                  }
                `}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
