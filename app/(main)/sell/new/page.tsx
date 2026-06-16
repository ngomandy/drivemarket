import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ListingForm } from "@/components/seller/ListingForm";
import { getTranslations } from "@/lib/i18n/server";

export const metadata: Metadata = {
  title: "Post a Listing",
  description: "List your vehicle for sale or rent on DriveMarket.",
};

export default async function NewListingPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?redirectTo=/sell/new");

  const { t } = await getTranslations();

  return (
    <div className="container-page py-8 max-w-3xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">{t.listingForm.pageTitle}</h1>
        <p className="text-muted-foreground mt-1">{t.listingForm.pageSubtitle}</p>
      </div>
      <ListingForm />
    </div>
  );
}
