const FAQS = [
  {
    q: "Do I need an account to add items to cart?",
    a: "No. You can browse and add items as a guest, and sign in only when you are ready to proceed to checkout.",
  },
  {
    q: "Can I compare products across categories?",
    a: "Yes. Use product detail pages and compare flows to review specs, compatibility, and operational fit before finalizing.",
  },
  {
    q: "How fast is delivery after checkout?",
    a: "Delivery timelines depend on inventory status and location, but priority dispatch is supported for ready-to-allocate units.",
  },
  {
    q: "Can I modify cart quantities after sign-in?",
    a: "Yes. After authentication, your cart syncs to your account and can be updated before checkout completion.",
  },
];

export function FaqSection() {
  return (
    <section className="mt-12 rounded-2xl border border-black/10 bg-white p-6 md:p-8">
      <p className="text-xs uppercase tracking-[0.12em] text-[#6e6e73]">FAQ</p>
      <h3 className="font-title mt-2 text-3xl tracking-tight text-[#1d1d1f]">Frequently Asked Questions</h3>
      <div className="mt-6 divide-y divide-black/10">
        {FAQS.map((item, index) => (
          <details key={item.q} className="group py-4" open={index === 0}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left">
              <span className="text-[15px] font-medium text-[#1d1d1f]">{item.q}</span>
              <span className="text-xl text-[#6e6e73] group-open:hidden">+</span>
              <span className="hidden text-xl text-[#6e6e73] group-open:inline">-</span>
            </summary>
            <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-[#6e6e73]">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
