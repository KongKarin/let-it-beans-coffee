"use client";

import { useEffect, useState } from "react";

export default function ScrollFadeWrapper({ children }: { children: React.ReactNode }) {
  const [opacity, setOpacity] = useState(1);

  useEffect(() => {
    const handleScroll = () => {
      // 50% of section up means when we've scrolled down by 50vh
      const maxScroll = window.innerHeight * 0.5;
      const currentScroll = window.scrollY;
      
      const newOpacity = Math.max(0, 1 - (currentScroll / maxScroll));
      setOpacity(newOpacity);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll(); // set initial state
    
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div style={{ opacity, willChange: 'opacity' }} className="w-full flex flex-col items-start gap-6">
      {children}
    </div>
  );
}
