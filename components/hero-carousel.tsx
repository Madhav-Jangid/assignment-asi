"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

type Slide = {
  title: string;
  subtitle: string;
  image: string;
  href: string;
};

export function HeroCarousel({ slides }: { slides: Slide[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (slides.length < 2) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  if (!slides.length) return null;

  return (
    <section className="relative left-1/2 right-1/2 mb-6 h-screen min-h-140 w-screen -translate-x-1/2 overflow-hidden" aria-label="Featured categories carousel">
      {slides.map((slide, slideIndex) => (
        <article
          key={`${slide.title}-${slideIndex}`}
          aria-hidden={slideIndex !== index}
          className={`absolute inset-0 transition duration-700 ease-out ${slideIndex === index ? "z-20 scale-100 opacity-100 pointer-events-auto" : "z-10 scale-[1.02] opacity-0 pointer-events-none"}`}
        >
          <Image src={slide.image} alt={slide.title} fill unoptimized className="object-cover" sizes="100vw" />
          <div className="absolute inset-0 bg-linear-to-b from-black/20 to-black/65" />
          <div className="absolute bottom-[clamp(1.2rem,8vh,4rem)] left-[clamp(1rem,5vw,4rem)] z-10 max-w-180 text-white">
            <p className="text-xs uppercase tracking-[0.08em] opacity-95">{slide.subtitle}</p>
            <h1 className="mt-2 text-[clamp(2.1rem,5vw+0.5rem,5.2rem)] leading-[1.04] tracking-tight">{slide.title}</h1>
            <Link className="mt-8 inline-flex min-h-11 items-center rounded-full border border-white/50 bg-white/10 px-5 backdrop-blur transition hover:bg-white hover:text-zinc-900" href={slide.href}>Explore</Link>
          </div>
        </article>
      ))}

      <div className="absolute bottom-5 left-1/2 z-20 inline-flex -translate-x-1/2 items-center gap-1.5" aria-label="Carousel indicators">
        {slides.map((slide, slideIndex) => (
          <button
            key={`${slide.title}-dot-${slideIndex}`}
            type="button"
            className={`h-2 rounded-full bg-white/55 transition-all ${slideIndex === index ? "w-5 bg-white" : "w-2"}`}
            onClick={() => setIndex(slideIndex)}
            aria-label={`Go to slide ${slideIndex + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
