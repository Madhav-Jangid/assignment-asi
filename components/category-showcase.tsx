"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

type CategoryShowcaseItem = {
  name: string;
  slug: string;
  leadTitle: string;
  image: string;
  count: number;
};

type Props = {
  categories: CategoryShowcaseItem[];
};

const HERO_VIDEO_URL = "https://advancedstructures.in/assets/media/videos/iStock-2166031265.mp4";

export function CategoryShowcase({ categories }: Props) {
  const [videoLoaded, setVideoLoaded] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const safeActiveIndex = useMemo(() => {
    if (!categories.length) return 0;
    return Math.min(activeIndex, categories.length - 1);
  }, [activeIndex, categories.length]);

  const activeCategory = categories[safeActiveIndex];
  const nextCategory = categories[(safeActiveIndex + 1) % categories.length] || activeCategory;

  function goPrev() {
    if (!categories.length) return;
    setActiveIndex((prev) => (prev - 1 + categories.length) % categories.length);
  }

  function goNext() {
    if (!categories.length) return;
    setActiveIndex((prev) => (prev + 1) % categories.length);
  }

  if (!categories.length) return null;

  return (
    <section className="relative left-1/2 right-1/2 mt-8 flex w-screen -translate-x-1/2 flex-col gap-4 px-6 md:gap-6">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-6">
        <article className="group relative h-85 overflow-hidden rounded-2xl bg-zinc-900 lg:col-span-2 md:h-130">
          {(!videoLoaded || videoFailed) && (
            <Image
              src={activeCategory.image}
              alt={activeCategory.leadTitle}
              fill
              unoptimized
              sizes="100vw"
              className="object-cover"
            />
          )}
          <video
            controls={false}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            poster={activeCategory.image}
            className={`h-full w-full object-cover ${videoFailed ? "hidden" : "block"}`}
            onLoadedData={() => setVideoLoaded(true)}
            onError={() => setVideoFailed(true)}
          >
            <source src={HERO_VIDEO_URL} type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-black/40 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          <div className="absolute bottom-0 left-0 z-10 p-4 md:p-7">
            <p className="font-title max-w-[70%] text-sm text-white md:text-4xl">
              High velocity fulfillment engineered for modern commerce
            </p>
          </div>
        </article>

        <article className="relative hidden h-130 overflow-hidden rounded-2xl bg-[#1d1d1f] lg:block">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.07)_0%,transparent_45%),radial-gradient(circle_at_80%_30%,rgba(0,113,227,0.15)_0%,transparent_40%),radial-gradient(circle_at_60%_80%,rgba(255,255,255,0.04)_0%,transparent_50%)]" />
          <div className="absolute -left-10 top-10 h-48 w-48 rounded-full bg-white/5 blur-2xl" />
          <div className="absolute -right-8 bottom-8 h-56 w-56 rounded-full bg-blue-500/10 blur-2xl" />
          <div className="absolute inset-0 p-5">
            <div className="mt-auto flex h-full flex-col justify-end text-white">
              <p className="text-xs uppercase tracking-widest text-white/50">Ecommerce Motion</p>
              <p className="font-title text-xl leading-tight text-white">Adaptive visual system for merchandising, conversion, and brand rhythm</p>
            </div>
          </div>
        </article>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
        {[activeCategory, nextCategory].map((category) => (
          <Link
            key={`${category.slug}-${category.name}`}
            href={`/category/${category.slug}`}
            className="group relative aspect-square overflow-hidden rounded-2xl"
          >
            <Image src={category.image} alt={category.leadTitle} fill unoptimized sizes="(max-width: 768px) 50vw, 33vw" className="object-cover" />
            <div className="absolute inset-0 bg-linear-to-t from-black/70 to-transparent p-4 text-white">
              <div className="mt-auto flex h-full flex-col justify-end">
                <p className="text-[11px] uppercase tracking-widest">{category.name}</p>
                <p className="font-title text-sm md:text-lg">{category.leadTitle}</p>
              </div>
            </div>
          </Link>
        ))}

        <article className="group relative col-span-2 aspect-square overflow-hidden rounded-2xl bg-[#1d1d1f] md:col-span-1">
          <Image src="/icon.png" alt="ASI Icon" fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
          <div className="absolute inset-0 flex items-end bg-black/55 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <div className="grid h-full w-full place-items-center bg-white">
              <div className="text-center">
                <p className="text-xs uppercase tracking-[0.12em] text-[#6e6e73]">A Product of</p>
                <p className="mt-1 text-2xl font-medium leading-[1.05] text-[#1d1d1f] md:text-3xl">Advanced Structures India</p>
              </div>
            </div>
          </div>
        </article>
      </div>

      <div className="my-10 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={goPrev}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-black/10 text-sm text-[#1d1d1f] transition hover:bg-[#1d1d1f] hover:text-white"
          aria-label="Previous category pair"
        >
          <ChevronLeft />
        </button>
        <div className="flex items-center gap-1.5">
          {categories.map((category, index) => (
            <button
              key={category.slug}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={`h-1.5 rounded-full transition-all ${index === safeActiveIndex ? "w-6 bg-[#1d1d1f]" : "w-2 bg-[#1d1d1f]/25"}`}
              aria-label={`Go to ${category.name}`}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={goNext}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-black/10 text-sm text-[#1d1d1f] transition hover:bg-[#1d1d1f] hover:text-white"
          aria-label="Next category pair"
        >
          <ChevronRight />
        </button>
      </div>
    </section>
  );
}
