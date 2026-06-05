import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ListingForm } from "@/components/seller/ListingForm";

export const metadata: Metadata = {
  title: "Post a Listing",
  description: "List your vehicle for sale or rent on DriveMarket.",
};

export default async function NewListingPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?redirectTo=/sell/new");

  return (
    <div className="container-page py-8 max-w-3xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Post a Vehicle Listing</h1>
        <p className="text-muted-foreground mt-1">
          Fill in your vehicle details below. Basic listings are free.
        </p>
      </div>
      <ListingForm />
    </div>
  );
}
