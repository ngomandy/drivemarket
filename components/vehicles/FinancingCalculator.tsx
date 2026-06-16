"use client";

import { useState, useMemo } from "react";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { formatPrice } from "@/lib/utils/formatters";
import { useLocale } from "@/lib/i18n/context";

interface FinancingCalculatorProps {
  vehiclePrice: number;
}

export function FinancingCalculator({ vehiclePrice }: FinancingCalculatorProps) {
  const { t } = useLocale();
  const fc = t.financingCalc;

  const [downPaymentPct, setDownPaymentPct] = useState(20);
  const [term, setTerm] = useState(60);
  const [apr, setApr] = useState(6.9);

  const { monthlyPayment, totalCost, totalInterest } = useMemo(() => {
    const downPayment = (downPaymentPct / 100) * vehiclePrice;
    const principal = vehiclePrice - downPayment;
    const monthlyRate = apr / 100 / 12;

    let monthly: number;
    if (monthlyRate === 0) {
      monthly = principal / term;
    } else {
      monthly =
        (principal * (monthlyRate * Math.pow(1 + monthlyRate, term))) /
        (Math.pow(1 + monthlyRate, term) - 1);
    }

    const totalCost = monthly * term + downPayment;
    const totalInterest = totalCost - vehiclePrice;

    return { monthlyPayment: monthly, totalCost, totalInterest };
  }, [vehiclePrice, downPaymentPct, term, apr]);

  return (
    <div className="space-y-4">
      <div>
        <div className="flex justify-between mb-1.5">
          <Label className="text-xs text-muted-foreground">{fc.downPayment}</Label>
          <span className="text-sm font-semibold">
            {downPaymentPct}% ({formatPrice((downPaymentPct / 100) * vehiclePrice)})
          </span>
        </div>
        <Slider
          min={5}
          max={50}
          step={5}
          value={[downPaymentPct]}
          onValueChange={([v]) => setDownPaymentPct(v)}
        />
      </div>

      <div>
        <div className="flex justify-between mb-1.5">
          <Label className="text-xs text-muted-foreground">{fc.loanTerm}</Label>
          <span className="text-sm font-semibold">{term} {fc.months}</span>
        </div>
        <div className="flex gap-1.5">
          {[24, 36, 48, 60, 72, 84].map((t) => (
            <button
              key={t}
              onClick={() => setTerm(t)}
              className={`flex-1 rounded py-1 text-xs font-medium transition-colors ${
                term === t
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted hover:bg-muted/80"
              }`}
            >
              {t}{fc.months.charAt(0)}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div className="flex justify-between mb-1.5">
          <Label className="text-xs text-muted-foreground">{fc.apr}</Label>
          <span className="text-sm font-semibold">{apr.toFixed(1)}%</span>
        </div>
        <Slider
          min={2}
          max={20}
          step={0.1}
          value={[apr]}
          onValueChange={([v]) => setApr(v)}
        />
      </div>

      <div className="rounded-lg bg-primary/5 border border-primary/20 p-4 text-center">
        <div className="text-xs text-muted-foreground mb-1">{fc.monthlyPayment}</div>
        <div className="text-2xl font-bold text-primary">
          {formatPrice(monthlyPayment)}<span className="text-sm font-normal text-muted-foreground">{fc.perMonth}</span>
        </div>
        <div className="text-xs text-muted-foreground mt-1">
          {fc.total} {formatPrice(totalCost)} · {fc.interest} {formatPrice(totalInterest)}
        </div>
      </div>
      <p className="text-[10px] text-muted-foreground text-center">{fc.disclaimer}</p>
    </div>
  );
}
