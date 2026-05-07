import Link from "next/link";


export function Footer() {
  return (
    <footer className="mt-auto border-t border-black/10 bg-[#f5f5f7] px-4 py-10">
      <div className="mx-auto w-[min(1320px,96%)]">
        <div className="grid grid-cols-2 gap-5 pb-6 lg:grid-cols-4">
          <section>
            <h4 className="mb-3 text-sm font-medium text-[#1d1d1f]">Explore Categories</h4>
            <ul className="grid gap-2 text-sm text-[#6e6e73]">
              <li><Link href="/category/cars" className="transition-colors hover:text-[#1d1d1f]">Cars</Link></li>
              <li><Link href="/category/bikes" className="transition-colors hover:text-[#1d1d1f]">Bikes</Link></li>
              <li><Link href="/category/phones" className="transition-colors hover:text-[#1d1d1f]">Phones</Link></li>
              <li><Link href="/category/computers" className="transition-colors hover:text-[#1d1d1f]">Computers</Link></li>
            </ul>
          </section>

          <section>
            <h4 className="mb-3 text-sm font-medium text-[#1d1d1f]">Shopping</h4>
            <ul className="grid gap-2 text-sm text-[#6e6e73]">
              <li><Link href="/" className="transition-colors hover:text-[#1d1d1f]">Store Home</Link></li>
              <li><Link href="/checkout" className="transition-colors hover:text-[#1d1d1f]">Cart and Checkout</Link></li>
              <li><Link href="/" className="transition-colors hover:text-[#1d1d1f]">Latest Products</Link></li>
              <li><Link href="/" className="transition-colors hover:text-[#1d1d1f]">Special Offers</Link></li>
            </ul>
          </section>

          <section>
            <h4 className="mb-3 text-sm font-medium text-[#1d1d1f]">Support</h4>
            <ul className="grid gap-2 text-sm text-[#6e6e73]">
              <li><Link href="/" className="transition-colors hover:text-[#1d1d1f]">Help Center</Link></li>
              <li><Link href="/" className="transition-colors hover:text-[#1d1d1f]">Order Status</Link></li>
              <li><Link href="/" className="transition-colors hover:text-[#1d1d1f]">Contact Support</Link></li>
              <li><Link href="/" className="transition-colors hover:text-[#1d1d1f]">Returns Policy</Link></li>
            </ul>
          </section>

          <section>
            <h4 className="mb-3 text-sm font-medium text-[#1d1d1f]">About</h4>
            <ul className="grid gap-2 text-sm text-[#6e6e73]">
              <li><Link href="/" className="transition-colors hover:text-[#1d1d1f]">Company</Link></li>
              <li><Link href="/" className="transition-colors hover:text-[#1d1d1f]">Careers</Link></li>
              <li><Link href="/" className="transition-colors hover:text-[#1d1d1f]">Privacy</Link></li>
              <li><Link href="/" className="transition-colors hover:text-[#1d1d1f]">Terms</Link></li>
            </ul>
          </section>
        </div>
      </div>
      <div className="mx-auto mt-4 flex w-[min(1320px,96%)] flex-wrap items-center justify-between gap-3 border-t border-black/10 pt-4">
        <p className="text-sm text-[#6e6e73]">Copyright &copy; {new Date().getFullYear()} ASI Catalog MVP. All rights reserved.</p>
      </div>
    </footer>
  );
}
