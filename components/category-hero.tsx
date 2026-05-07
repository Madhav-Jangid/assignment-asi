"use client";

import { ArrowUpRight, ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

type CategoryHeroProps = {
  categoryName: string;
};

const CATEGORY_VIDEOS: Record<string, string> = {
  cars: "https://cdn.pixabay.com/video/2020/04/07/35266-407130741_tiny.mp4",
  bikes: "https://cdn.pixabay.com/video/2020/11/30/57844-486852650_large.mp4",
  computers: "https://cdn.pixabay.com/video/2019/03/26/22355-326843270_tiny.mp4",
  phones: "https://cdn.pixabay.com/video/2019/11/03/28660-370964594_tiny.mp4",
};

export default function CategoryHero({ categoryName }: CategoryHeroProps) {
  const [videoLoaded, setVideoLoaded] = useState(false);

  const videoSrc = useMemo(() => {
    const key = categoryName.toLowerCase();
    return CATEGORY_VIDEOS[key] || "https://cdn.pixabay.com/video/2020/04/07/35266-407130741_tiny.mp4";
  }, [categoryName]);

  return (
    <section className="w-full min-h-screen">
      <div className="h-36" />

      <Link
        href="/"
        className="fade-in inline-flex items-center gap-1 text-sm text-[#0071e3] transition hover:underline mb-10"
      >
        <ChevronLeft size={16} />
        Back to home
      </Link>

      <div className="fade-in fade-in-delay-1 flex items-end justify-between gap-4 mt-6">
        <h1 className="font-title text-[48px] sm:text-[72px] md:text-[100px] lg:text-[120px] leading-none tracking-tight text-[#1d1d1f]">
          {categoryName}
        </h1>
        <p className="text-xs text-[#6e6e73]">&copy; 2025</p>
      </div>

      <div className="fade-in fade-in-delay-2 relative mt-8 overflow-hidden rounded-2xl bg-[#1d1d1f] h-75 md:h-125">
        {!videoLoaded && (
          <div className="absolute inset-0 bg-[#1d1d1f] animate-pulse z-10" />
        )}

        <video
          src={videoSrc}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onLoadedData={() => setVideoLoaded(true)}
          className={`w-full h-full object-cover transition-all duration-1000 ${videoLoaded ? "opacity-100 scale-100" : "opacity-0 scale-110"}`}
        />

        <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/20 to-transparent" />

        <div className="absolute bottom-8 left-8 z-20">
          <p className="text-sm uppercase tracking-widest text-white/60 mb-3">
            Featured Collection
          </p>
          <h2 className="font-title text-3xl md:text-5xl text-white max-w-175 leading-[1.05]">
            Discover premium {categoryName}
          </h2>
        </div>
      </div>

      <p className="fade-in fade-in-delay-3 text-[22px] sm:text-[32px] md:text-[40px] leading-[1.15] tracking-tight text-[#1d1d1f] max-w-225 mt-20">
        Crafted for people who appreciate design, performance, and timeless
        aesthetics in every detail.
      </p>

      <div className="fade-in fade-in-delay-4 w-max mt-16 group cursor-default">
        <div className="flex items-center gap-3">
          <span className="text-xl md:text-2xl text-[#1d1d1f]">
            Explore {categoryName}
          </span>
          <ArrowUpRight size={20} className="text-[#1d1d1f] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
        <span className="block h-px w-full bg-[#1d1d1f] mt-2 transition-transform duration-300 scale-x-100 group-hover:scale-x-110 origin-left" />
      </div>
    </section>
  );
}
