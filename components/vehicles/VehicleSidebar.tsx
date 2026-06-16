"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FinancingCalculator } from "./FinancingCalculator";
import {
  formatPrice,
  formatMileage,
  getVehicleTitle,
} from "@/lib/utils/formatters";
import {
  Heart,
  Share2,
  Phone,
  MessageSquare,
  ShoppingCart,
  Calendar,
  Shield,
  BadgeCheck,
  Star,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { toast } from "sonner";
import { useAuthStore } from "@/store/authStore";
import { useFavoritesStore } from "@/store/favoritesStore";
import { createClient } from "@/lib/supabase/client";
import type { Vehicle } from "@/types";
import { useLocale } from "@/lib/i18n/context";

interface VehicleSidebarProps {
  vehicle: Vehicle & { avg_rating: number | null };
}

export function VehicleSidebar({ vehicle }: VehicleSidebarProps) {
  const router = useRouter();
  const { user } = useAuthStore();
  const { isFavorite, addFavorite, removeFavorite } = useFavoritesStore();
  const { t } = useLocale();
  const [showContact, setShowContact] = useState(false);
  const [showFinancing, setShowFinancing] = useState(false);
  const [contactMessage, setContactMessage] = useState("");
  const [sending, setSending] = useState(false);
  const favorited = isFavorite(vehicle.id);

  const isForSale = ["sale", "both"].includes(vehicle.listing_type);
  const isForRent = ["rent", "both"].includes(vehicle.listing_type);

  const handleFavorite = async () => {
    if (!user) { toast.error(t.vehicleSidebar.signInToFav); return; }
    const supabase = createClient();
    if (favorited) {
      removeFavorite(vehicle.id);
      await supabase.from("favorites").delete().match({ user_id: user.id, vehicle_id: vehicle.id });
    } else {
      addFavorite(vehicle.id);
      await supabase.from("favorites").insert({ user_id: user.id, vehicle_id: vehicle.id });
      toast.success(t.vehicleSidebar.savedToFav);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      await navigator.share({ title: getVehicleTitle(vehicle), url });
    } else {
      await navigator.clipboard.writeText(url);
      toast.success(t.vehicleSidebar.linkCopied);
    }
  };

  const handleContact = async () => {
    if (!user) { router.push(`/login?redirectTo=${encodeURIComponent(window.location.pathname)}`); return; }
    setSending(true);
    const supabase = createClient();
    let { data: convo } = await supabase
      .from("conversations")
      .select("id")
      .match({ vehicle_id: vehicle.id, buyer_id: user.id })
      .single();

    if (!convo) {
      const { data } = await supabase
        .from("conversations")
        .insert({ vehicle_id: vehicle.id, buyer_id: user.id, seller_id: vehicle.seller_id })
        .select("id")
        .single();
      convo = data;
    }

    if (convo && contactMessage.trim()) {
      await supabase.from("messages").insert({
        conversation_id: convo.id,
        sender_id: user.id,
        body: contactMessage,
      });
    }
    setSending(false);
    setContactMessage("");
    setShowContact(false);
    toast.success(t.vehicleSidebar.messageSent);
  };

  const handleRentNow = () => {
    if (!user) { router.push(`/login?redirectTo=${encodeURIComponent(`/rent/${vehicle.id}`)}`); return; }
    router.push(`/rent/${vehicle.id}`);
  };

  const handleBuyNow = async () => {
    if (!user) { router.push(`/login?redirectTo=${encodeURIComponent(window.location.pathname)}`); return; }
    const res = await fetch("/api/stripe/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        vehicleId: vehicle.id,
        vehicleTitle: getVehicleTitle(vehicle),
        amount: vehicle.sale_price,
        type: "purchase",
      }),
    });
    const { url } = await res.json();
    if (url) window.location.href = url;
  };

  return (
    <div className="space-y-4">
      {/* Price Card */}
      <div className="bg-card rounded-xl border p-5">
        {/* Tier badge */}
        {vehicle.ad_tier !== "basic" && (
          <Badge
            className={`mb-3 ${vehicle.ad_tier === "premium" ? "badge-premium" : "badge-featured"}`}
          >
            {vehicle.ad_tier === "premium" ? t.vehicleSidebar.premiumBadge : t.vehicleSidebar.featuredBadge}
          </Badge>
        )}

        {/* Prices */}
        <div className="mb-4">
          {isForSale && vehicle.sale_price && (
            <div>
              <div className="text-3xl font-bold">{formatPrice(vehicle.sale_price)}</div>
              {vehicle.msrp && vehicle.msrp > vehicle.sale_price && (
                <div className="text-sm text-muted-foreground">
                  {t.vehicleSidebar.msrp}: <span className="line-through">{formatPrice(vehicle.msrp)}</span>
                  <Badge variant="secondary" className="ml-2 text-green-700 bg-green-100">
                    {t.vehicleSidebar.saveAmount} {formatPrice(vehicle.msrp - vehicle.sale_price)}
                  </Badge>
                </div>
              )}
              {vehicle.price_negotiable && (
                <p className="text-xs text-muted-foreground mt-0.5">{t.vehicleSidebar.negotiable}</p>
              )}
            </div>
          )}
          {isForRent && vehicle.rent_daily && (
            <div className={isForSale ? "mt-2 pt-2 border-t" : ""}>
              <span className="text-2xl font-bold">{formatPrice(vehicle.rent_daily)}</span>
              <span className="text-muted-foreground">{t.vehicleSidebar.perDay}</span>
              {vehicle.rent_weekly && (
                <div className="text-sm text-muted-foreground">
                  {formatPrice(vehicle.rent_weekly)}/week · {vehicle.rent_monthly ? `${formatPrice(vehicle.rent_monthly)}/month` : ""}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Quick stats */}
        <div className="flex gap-3 text-sm text-muted-foreground mb-4">
          {vehicle.mileage != null && (
            <span>{formatMileage(vehicle.mileage)}</span>
          )}
          {vehicle.year && <span>{vehicle.year}</span>}
          {vehicle.avg_rating && (
            <span className="flex items-center gap-0.5">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {vehicle.avg_rating.toFixed(1)}
            </span>
          )}
        </div>

        {/* Primary CTAs */}
        <div className="space-y-2.5">
          {isForRent && (
            <Button
              onClick={handleRentNow}
              size="lg"
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold gap-2"
            >
              <Calendar className="h-5 w-5" />
              {t.vehicleSidebar.rentNow}
            </Button>
          )}
          {isForSale && vehicle.sale_price && (
            <Button
              onClick={handleBuyNow}
              size="lg"
              className="w-full font-semibold gap-2"
            >
              <ShoppingCart className="h-5 w-5" />
              {t.vehicleSidebar.buyNow}
            </Button>
          )}
          <Button
            variant="outline"
            size="lg"
            className="w-full gap-2"
            onClick={() => setShowContact(!showContact)}
          >
            <MessageSquare className="h-5 w-5" />
            {t.vehicleSidebar.contactSeller}
            {showContact ? <ChevronUp className="h-4 w-4 ml-auto" /> : <ChevronDown className="h-4 w-4 ml-auto" />}
          </Button>
        </div>

        {/* Contact form */}
        {showContact && (
          <div className="mt-3 space-y-3 border-t pt-3">
            <Textarea
              placeholder={t.vehicleSidebar.messagePlaceholder}
              value={contactMessage}
              onChange={(e) => setContactMessage(e.target.value)}
              rows={4}
              className="resize-none text-sm"
            />
            <Button
              onClick={handleContact}
              disabled={sending || !contactMessage.trim()}
              className="w-full"
            >
              {sending ? t.vehicleSidebar.sending : t.vehicleSidebar.sendMessage}
            </Button>
          </div>
        )}

        {/* Secondary actions */}
        <div className="flex gap-2 mt-3">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 gap-1.5"
            onClick={handleFavorite}
          >
            <Heart className={`h-4 w-4 ${favorited ? "fill-red-500 text-red-500" : ""}`} />
            {favorited ? t.vehicleSidebar.saved : t.vehicleSidebar.save}
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex-1 gap-1.5"
            onClick={handleShare}
          >
            <Share2 className="h-4 w-4" />
            {t.vehicleSidebar.share}
          </Button>
        </div>
      </div>

      {/* Financing Calculator */}
      {isForSale && vehicle.sale_price && (
        <div className="bg-card rounded-xl border overflow-hidden">
          <button
            className="w-full flex items-center justify-between p-4 text-sm font-semibold hover:bg-muted/50 transition-colors"
            onClick={() => setShowFinancing(!showFinancing)}
          >
            <span>{t.vehicleSidebar.financingCalc}</span>
            {showFinancing ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          {showFinancing && (
            <div className="px-4 pb-4">
              <FinancingCalculator vehiclePrice={vehicle.sale_price} />
            </div>
          )}
        </div>
      )}

      {/* Trust */}
      <div className="bg-muted/30 rounded-xl border p-4 space-y-2.5">
        {([
          { icon: Shield, text: t.vehicleSidebar.securePayments },
          { icon: BadgeCheck, text: t.vehicleSidebar.sellerVerified },
          { icon: Star, text: t.vehicleSidebar.buyerProtection },
        ] as { icon: React.ElementType; text: string }[]).map(({ icon: Icon, text }) => (
          <div key={text} className="flex items-center gap-2.5 text-sm text-muted-foreground">
            <Icon className="h-4 w-4 shrink-0 text-blue-500" />
            {text}
          </div>
        ))}
      </div>
    </div>
  );
}
