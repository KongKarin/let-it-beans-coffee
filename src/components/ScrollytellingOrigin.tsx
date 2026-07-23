"use client";

import { useEffect, useRef, useState } from "react";

import { Link } from '@/i18n/routing';

export interface Product {
  name: string;
  subtitle: string;
  btnColor: string;
  tasteNotes: string;
  process: string;
  roast: string;
  imageUrl: string;
}

interface Props {
  textContent: React.ReactNode;
  products: Product[];
  purchaseLink: string;
}

function interpolate(x: number, x1: number, x2: number, y1: number, y2: number) {
  if (x <= x1) return y1;
  if (x >= x2) return y2;
  return y1 + ((x - x1) / (x2 - x1)) * (y2 - y1);
}

const colorMap: Record<string, string> = {
  coral: 'var(--color-coral)',
  lavender: 'var(--color-lavender)',
  'terracotta-light': 'var(--color-terracotta-light)',
  ink: 'var(--color-ink)',
};

export default function ScrollytellingOrigin({ textContent, products, purchaseLink }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [enterProgress, setEnterProgress] = useState(0);
  const [layoutWidth, setLayoutWidth] = useState(1200);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return;

      const scrollSection = containerRef.current.closest("section");
      if (!scrollSection) return;

      const rect = scrollSection.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      const scrollTrack = rect.height - windowHeight;
      if (scrollTrack <= 0) return;

      let p = 0;
      let enterP = 0;

      if (rect.top > 0) {
        enterP = Math.max(0, Math.min(1, (windowHeight - rect.top) / windowHeight));
        p = 0;
      } else {
        enterP = 1;
        p = -rect.top / scrollTrack;
        p = Math.max(0, Math.min(1, p));
      }

      setProgress(p);
      setEnterProgress(enterP);
      setLayoutWidth(containerRef.current.clientWidth);
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  const columnWidth = layoutWidth / 2;

  // ลดระยะการเลื่อนไปทางซ้ายลง เพื่อให้รูปอยู่ใกล้กล่องข้อความฝั่งขวามากขึ้น
  const targetLeftX = -(columnWidth - 120);

  const textTranslateY = progress <= 0.15
    ? interpolate(progress, 0, 0.15, 50, 0)
    : interpolate(progress, 0.15, 0.30, 0, -260);

  const textOpacity = enterProgress;

  const productKeyframes = [
    { fadeIn: [0.30, 0.42], fadeOut: [0.48, 0.60] },
    { fadeIn: [0.48, 0.60], fadeOut: [0.66, 0.78] },
    { fadeIn: [0.66, 0.78], fadeOut: [0.84, 0.96] },
    { fadeIn: [0.84, 0.96], fadeOut: [2.0, 2.0] },
  ];

  const getLineStyle = (prodIdx: number, lineIdx: number) => {
    const kf = productKeyframes[prodIdx];

    if (progress < kf.fadeIn[0]) {
      return { opacity: 0, transform: 'translateY(15px)' };
    }

    if (progress >= kf.fadeIn[0] && progress <= kf.fadeIn[1]) {
      const step = 0.012;
      const start = kf.fadeIn[0] + lineIdx * step;
      const end = start + 0.06;
      const op = interpolate(progress, start, end, 0, 1);
      const y = interpolate(progress, start, end, 15, 0);
      return { opacity: op, transform: `translateY(${y}px)` };
    }

    if (progress > kf.fadeIn[1] && progress < kf.fadeOut[0]) {
      return { opacity: 1, transform: 'translateY(0px)' };
    }

    return { opacity: 0, transform: 'translateY(0px)' };
  };

  const getImageStyle = (prodIdx: number) => {
    if (prodIdx === 0) {
      const imgX = isMobile
        ? 0
        : progress <= 0.15
          ? interpolate(progress, 0, 0.15, 600, 0)
          : interpolate(progress, 0.15, 0.30, 0, targetLeftX);

      const imgY = isMobile
        ? interpolate(progress, 0, 0.15, 80, 0)
        : progress <= 0.15
          ? 0
          : interpolate(progress, 0.15, 0.30, 0, 100);

      // บนมือถือ ให้เริ่ม fade in จาก 0 ตอนที่เริ่ม scroll (progress) เหมือน Desktop เพื่อให้โผล่มาช้ากว่าหัวข้อ
      const op = isMobile
        ? interpolate(progress, 0, 0.15, 0, 1)
        : interpolate(progress, 0, 0.12, 0, 1);

      return {
        transform: `translate3d(${imgX}px, ${imgY}px, 0)`,
        opacity: op,
        zIndex: 10
      };
    } else {
      const kf = productKeyframes[prodIdx];
      // ให้รูปภาพเริ่ม fade in ก่อน text เล็กน้อย และเสร็จช้ากว่าเล็กน้อย เพื่อให้ดูสมูธและค่อยเป็นค่อยไป
      const op = interpolate(progress, kf.fadeIn[0] - 0.03, kf.fadeIn[1] + 0.03, 0, 1);

      return {
        transform: `translate3d(${isMobile ? 0 : targetLeftX}px, ${isMobile ? 0 : 100}px, 0)`,
        opacity: op,
        zIndex: 10 + prodIdx
      };
    }
  };

  return (
    <div
      ref={containerRef}
      className="w-full flex flex-col md:flex-row items-center gap-12 relative min-h-[500px]"
    >
      <div
        className="w-full md:w-1/2 relative z-20"
        style={{
          transform: `translateY(${textTranslateY}px)`,
          opacity: textOpacity,
          willChange: 'transform, opacity'
        }}
      >
        {textContent}
      </div>

      <div className="w-full md:w-1/2 relative min-h-[580px] md:min-h-[500px] flex items-center justify-center">
        {products.map((prod, idx) => {
          const style = getImageStyle(idx);
          return (
            <div
              key={`img-${idx}`}
              className="absolute top-0 md:top-auto w-full flex justify-center md:justify-end"
              style={{
                transform: style.transform,
                opacity: style.opacity,
                zIndex: style.zIndex,
                pointerEvents: 'none',
                willChange: 'transform, opacity',
                transition: 'none'
              }}
            >
              <img
                src={prod.imageUrl}
                alt={prod.name}
                width={600}
                height={600}
                className="object-contain max-w-[280px] sm:max-w-[360px] md:max-w-[600px]"
              />
            </div>
          );
        })}

        {products.map((prod, idx) => {
          const kf = productKeyframes[idx];
          const isVisible = progress >= kf.fadeIn[0] && progress <= kf.fadeOut[1];

          if (!isVisible) return null;

          const titleStyle = getLineStyle(idx, 0);
          const subtitleStyle = getLineStyle(idx, 1);
          const tasteStyle = getLineStyle(idx, 2);
          const processStyle = getLineStyle(idx, 3);
          const roastStyle = getLineStyle(idx, 4);
          const btnStyle = getLineStyle(idx, 5);

          const btnBg = colorMap[prod.btnColor] || 'var(--color-terracotta)';

          return (
            <div
              key={`details-${idx}`}
              className="absolute bottom-16 md:bottom-auto md:top-auto z-30 w-full flex flex-col items-start justify-center md:justify-start md:pl-12 lg:pl-16"
              style={{
                pointerEvents: progress > kf.fadeIn[1] && progress < kf.fadeOut[0] ? "auto" : "none",
                transform: 'none'
              }}
            >
              <div className="flex flex-col items-start max-w-md w-full gap-2">
                <h3
                  className="font-heading text-3xl font-bold mb-1"
                  style={{
                    color: 'var(--color-ink)',
                    opacity: titleStyle.opacity,
                    transform: titleStyle.transform,
                    willChange: 'transform, opacity',
                    transition: 'opacity 0.2s ease-out'
                  }}
                >
                  {prod.name.toUpperCase()}
                </h3>

                <span
                  className="text-sm font-mono mb-2"
                  style={{
                    color: 'var(--color-ink)',
                    opacity: subtitleStyle.opacity,
                    transform: subtitleStyle.transform,
                    willChange: 'transform, opacity',
                    transition: 'opacity 0.2s ease-out'
                  }}
                >
                  {prod.subtitle}
                </span>

                <p
                  className="text-base font-semibold mb-3"
                  style={{
                    color: 'var(--color-ink)',
                    fontFamily: 'var(--font-body)',
                    opacity: tasteStyle.opacity,
                    transform: tasteStyle.transform,
                    willChange: 'transform, opacity',
                    transition: 'opacity 0.2s ease-out'
                  }}
                >
                  {prod.tasteNotes}
                </p>

                <div className="flex flex-col gap-1 mb-4 w-full">
                  <span
                    className="text-xs font-mono text-ink w-fit"
                    style={{
                      color: 'var(--color-ink)',
                      opacity: processStyle.opacity,
                      transform: processStyle.transform,
                      willChange: 'transform, opacity',
                      transition: 'opacity 0.2s ease-out'
                    }}
                  >
                    {prod.process}
                  </span>
                  <span
                    className="text-xs font-mono text-ink w-fit"
                    style={{
                      color: 'var(--color-ink)',
                      opacity: roastStyle.opacity,
                      transform: roastStyle.transform,
                      willChange: 'transform, opacity',
                      transition: 'opacity 0.2s ease-out'
                    }}
                  >
                    {prod.roast}
                  </span>
                </div>

                <div
                  className="w-full flex justify-end md:justify-start mt-2"
                  style={{
                    opacity: btnStyle.opacity,
                    transform: btnStyle.transform,
                    willChange: 'transform, opacity',
                    transition: 'opacity 0.2s ease-out'
                  }}
                >
                  <Link href={purchaseLink}>
                    <button
                      className="btn-primary text-sm font-semibold hover:opacity-90 transition-opacity"
                      style={{ backgroundColor: btnBg }}
                    >
                      Purchase →
                    </button>
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
