"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

type Feedback = {
  _id: string;
  name: string;
  profileUrl: string;
  location: string;
  feedback: string;
};

export function Feedbacks() {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [currentFeedback, setCurrentFeedback] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadFeedbacks() {
      try {
        const res = await fetch("https://jsonplaceholder.typicode.com/comments?_limit=12");
        const data = (await res.json()) as Array<{ id: number; name: string; email: string; body: string }>;

        const mapped = data.map((item, index) => ({
          _id: String(item.id),
          name: item.name.split(" ").slice(0, 2).join(" "),
          profileUrl: `https://i.pravatar.cc/200?img=${(index % 70) + 1}`,
          location: item.email.split("@")[1]?.replace(".com", "") || "Global",
          feedback: item.body.replace(/\s+/g, " ").trim(),
        }));

        setFeedbacks(mapped);
      } catch (error) {
        console.error("Failed to fetch feedbacks:", error);
      } finally {
        setLoading(false);
      }
    }

    void loadFeedbacks();
  }, []);

  const current = feedbacks[currentFeedback];
  const next = feedbacks[currentFeedback + 1] || feedbacks[0];
  const afterNext = feedbacks[currentFeedback + 2] || feedbacks[1];

  const quoteIcon = useMemo(
    () => (
      <svg width="50" height="40" className="size-4 md:size-6 lg:size-12" viewBox="0 0 16 12" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path
          d="M10 6V9.4C10 9.96005 10 10.2399 10.109 10.4538C10.2049 10.642 10.3577 10.7952 10.5459 10.8911C10.7596 11 11.0395 11 11.5985 11H13.4015C13.9605 11 14.24 11 14.4537 10.8911C14.6419 10.7952 14.7952 10.6419 14.8911 10.4537C15 10.24 15 9.9605 15 9.40155V7.59846C15 7.0395 15 6.7596 14.8911 6.5459C14.7952 6.35774 14.642 6.20487 14.4538 6.10899C14.2399 6 13.9601 6 13.4 6H10ZM10 6V4C10 2.34315 11.3431 1 13 1M1 6V9.4C1 9.96005 1 10.2399 1.10899 10.4538C1.20487 10.642 1.35774 10.7952 1.5459 10.8911C1.7596 11 2.0395 11 2.59845 11H4.40154C4.9605 11 5.23999 11 5.4537 10.8911C5.64186 10.7952 5.79524 10.6419 5.89111 10.4537C6 10.24 6 9.9605 6 9.40155V7.59846C6 7.0395 6 6.7596 5.89111 6.5459C5.79524 6.35774 5.64196 6.20487 5.45379 6.10899C5.23988 6 4.96005 6 4.4 6H1ZM1 6V4C1 2.34315 2.34315 1 4 1"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
    [],
  );

  if (loading) {
    return (
      <section className="mt-24 w-full animate-pulse">
        <p className="mb-12 text-[10px] uppercase tracking-[3px] text-[#6e6e73] md:text-sm">Our Customers</p>
        <div className="flex items-start gap-6">
          <div className="h-40 flex-1 rounded-2xl bg-black/5" />
          <div className="flex flex-col items-center gap-3">
            <div className="size-24 rounded-full bg-black/10" />
            <div className="size-16 rounded-full bg-black/7" />
            <div className="size-12 rounded-full bg-black/5" />
          </div>
        </div>
      </section>
    );
  }

  if (!feedbacks.length || !current) return null;

  return (
    <section className="relative left-1/2 right-1/2 my-24 flex w-screen -translate-x-1/2 flex-col border-y border-black/10 bg-[#f5f5f7] p-10 md:p-20">
      <p className="mb-12 text-[10px] uppercase tracking-[3px] text-[#6e6e73] md:text-sm">Our Customers</p>
      <div key={current._id} className="flex items-start justify-start gap-2 md:gap-6">
        <div className="text-[#1d1d1f]">{quoteIcon}</div>
        <div className="flex-1">
          <p className="font-title mb-6 text-[20px] leading-tight text-[#1d1d1f] sm:text-[32px] md:text-[37px] lg:text-[48px]">
            {current.feedback}
          </p>
          <div className="mt-10 flex items-end justify-between md:mt-20">
            <div>
              <p className="text-[11px] font-medium text-[#1d1d1f] md:text-base">{current.name}</p>
              <p className="text-[8px] text-[#6e6e73] md:text-sm">{current.location}</p>
            </div>
            <button
              title="See Next Feedback"
              onClick={() => setCurrentFeedback((prev) => (prev < feedbacks.length - 1 ? prev + 1 : 0))}
              className="mr-2 rounded-full bg-[#1d1d1f] p-2 text-white transition hover:bg-[#3d3d3f] md:mr-8 md:p-4"
            >
              <span className="text-xs md:text-base">-&gt;</span>
            </button>
          </div>
        </div>
        <div className="flex flex-col items-center justify-start gap-3">
          <Image src={current.profileUrl} alt={current.name} width={96} height={96} unoptimized className="block size-16 rounded-full object-cover md:size-24" />
          {next && <Image src={next.profileUrl} alt={next.name} width={64} height={64} unoptimized className="block size-12 rounded-full object-cover opacity-75 md:size-16" />}
          {afterNext && <Image src={afterNext.profileUrl} alt={afterNext.name} width={48} height={48} unoptimized className="block size-10 rounded-full object-cover opacity-35 md:size-12" />}
        </div>
      </div>
    </section>
  );
}

