import { Search, Car, CreditCard, Key } from "lucide-react";

const BUY_STEPS = [
  { icon: Search, title: "Search & Filter", description: "Use our powerful search to find vehicles by make, model, price, location, and 30+ other filters." },
  { icon: Car, title: "Compare & Inspect", description: "Review high-res photos, specs, history reports, and verified seller reviews." },
  { icon: CreditCard, title: "Secure Purchase", description: "Make an offer, get financing, or buy outright with our secure payment platform." },
  { icon: Key, title: "Drive Away", description: "Complete the paperwork online and arrange delivery or pickup at your convenience." },
];

const RENT_STEPS = [
  { icon: Search, title: "Pick Your Car", description: "Filter by date, location, vehicle type, and budget to find the perfect rental." },
  { icon: CreditCard, title: "Book Instantly", description: "Choose your dates, select insurance coverage, and book in under 2 minutes." },
  { icon: Key, title: "Pick Up or Deliver", description: "Pick up at the seller's location or have it delivered to your door." },
  { icon: Car, title: "Return Stress-Free", description: "Return on time and our team handles the rest. Easy, transparent, no surprises." },
];

export function HowItWorks() {
  return (
    <section className="py-16 bg-muted/30">
      <div className="container-page">
        <div className="text-center mb-12">
          <h2 className="section-heading">How It Works</h2>
          <p className="text-muted-foreground mt-2">
            Simple, transparent, and built around you
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-10">
          <StepsCard title="Buying a Car" steps={BUY_STEPS} accent="blue" />
          <StepsCard title="Renting a Car" steps={RENT_STEPS} accent="orange" />
        </div>
      </div>
    </section>
  );
}

function StepsCard({
  title,
  steps,
  accent,
}: {
  title: string;
  steps: { icon: React.FC<{ className?: string }>; title: string; description: string }[];
  accent: "blue" | "orange";
}) {
  const accentClasses = {
    blue: {
      dot: "bg-blue-500",
      icon: "bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400",
      line: "bg-blue-100 dark:bg-blue-900/30",
    },
    orange: {
      dot: "bg-orange-500",
      icon: "bg-orange-50 text-orange-600 dark:bg-orange-950/40 dark:text-orange-400",
      line: "bg-orange-100 dark:bg-orange-900/30",
    },
  }[accent];

  return (
    <div className="bg-card rounded-2xl border p-6">
      <h3 className="font-bold text-lg mb-6">{title}</h3>
      <div className="space-y-5">
        {steps.map(({ icon: Icon, title, description }, i) => (
          <div key={title} className="flex gap-4">
            <div className="flex flex-col items-center">
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${accentClasses.icon}`}>
                <Icon className="h-5 w-5" />
              </div>
              {i < steps.length - 1 && (
                <div className={`w-0.5 flex-1 mt-2 ${accentClasses.line}`} />
              )}
            </div>
            <div className="pb-4">
              <div className="flex items-center gap-2 mb-1">
                <span className={`h-2 w-2 rounded-full ${accentClasses.dot}`} />
                <h4 className="font-semibold text-sm">
                  Step {i + 1}: {title}
                </h4>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
