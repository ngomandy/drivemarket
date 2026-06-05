import Link from "next/link";
import { Car } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex">
      {/* Left: Form */}
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12">
        <Link href="/" className="flex items-center gap-2 mb-10">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl gradient-brand">
            <Car className="h-5 w-5 text-white" />
          </div>
          <span className="font-bold text-xl">
            Drive<span className="text-primary">Market</span>
          </span>
        </Link>
        {children}
      </div>

      {/* Right: Brand panel */}
      <div className="hidden lg:flex flex-1 items-center justify-center bg-gradient-to-br from-brand-900 to-brand-700 p-12 text-white">
        <div className="max-w-sm">
          <h2 className="text-3xl font-bold mb-4">
            Your Next Great Drive Starts Here
          </h2>
          <p className="text-white/70 leading-relaxed">
            Join millions of buyers and sellers on the most trusted automotive
            marketplace. Buy, sell, or rent with complete peace of mind.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-4">
            {[
              { value: "250K+", label: "Active Listings" },
              { value: "2.4M+", label: "Happy Customers" },
              { value: "98%", label: "Satisfaction Rate" },
              { value: "$0", label: "Buyer Fees" },
            ].map(({ value, label }) => (
              <div key={label} className="rounded-xl bg-white/10 p-4">
                <div className="text-2xl font-bold">{value}</div>
                <div className="text-sm text-white/60">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
