import React from 'react';

export function Header() {
  return (
    <section className="bg-white py-2 px-2">
      <div className="max-w-full mx-auto flex items-center justify-center space-x-2 sm:space-x-4 scale-[0.75] sm:scale-100 origin-top">
        <a href="index.php">
          <img
            src="https://www.rgukt.in/images/Logonew.png"
            alt="logo"
            className="w-16 h-16 sm:w-20 sm:h-20 object-contain"
          />
        </a>
        <div className="text-center">
          <h1 className="text-base sm:text-xl md:text-2xl font-bold text-red-800 leading-tight">
            Rajiv Gandhi University of Knowledge Technologies-Andhra Pradesh
          </h1>

          {/* Hidden on mobile, visible on sm+ screens */}
          <p className="hidden sm:block text-sm md:text-base text-blue-800 font-semibold">
            Accredited by <strong>'NAAC'</strong> with <strong>'B+'</strong> Grade
          </p>
          <p className="hidden sm:block text-xs md:text-sm text-red-700 leading-snug">
            (Established by the Govt. of Andhra Pradesh and recognized as per Section 2(f), 12(B) of UGC Act, 1956)
          </p>
        </div>
      </div>
    </section>
  );
}
