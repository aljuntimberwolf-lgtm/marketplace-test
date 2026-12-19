
import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import MessageSellerForm from "./message-seller-form";
import BuyNowButton from "./buy-now-button";

type ListingPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ checkout?: string }>;
};

export default function ListingDetailPage({ params, searchParams }: ListingPageProps) {
  return (
    <main className="min-h-screen bg-[#f0f2f5] text-gray-900">
      <header className="sticky top-0 z-40 border-b border-gray-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1500px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1877f2] text-white shadow-sm">
              <i className="fa-brands fa-facebook-f text-xl" aria-hidden="true" />
            </span>
            <span className="text-xl font-bold tracking-tight text-[#1877f2]">
              Marketplace
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-gray-100 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-200"
          >
            <i className="fa-solid fa-arrow-left" aria-hidden="true" />
            <span className="hidden sm:inline">Back to Marketplace</span>
            <span className="sm:hidden">Back</span>
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-[1450px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mb-5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-[#1877f2]"
          >
            <i className="fa-solid fa-chevron-left text-xs" aria-hidden="true" />
            Browse all listings
          </Link>
        </div>

        <Suspense fallback={<ListingDetailFallback />}>
          <ListingDetail params={params} searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

function ListingDetailFallback() {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,0.85fr)] lg:gap-8">
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white p-3 shadow-sm">
        <div className="flex min-h-[320px] animate-pulse items-center justify-center rounded-xl bg-gray-100 sm:min-h-[520px]">
          <div className="text-center text-gray-400">
            <i className="fa-regular fa-image text-4xl" aria-hidden="true" />
            <p className="mt-3 text-sm">Loading listing...</p>
          </div>
        </div>
      </section>
      <aside className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="animate-pulse space-y-4">
          <div className="h-6 w-24 rounded-full bg-gray-100" />
          <div className="h-8 w-3/4 rounded bg-gray-100" />
          <div className="h-10 w-40 rounded bg-gray-100" />
          <div className="h-4 w-48 rounded bg-gray-100" />
          <div className="border-t border-gray-100 pt-5 space-y-3">
            <div className="h-4 w-full rounded bg-gray-100" />
            <div className="h-4 w-5/6 rounded bg-gray-100" />
            <div className="h-4 w-2/3 rounded bg-gray-100" />
          </div>
        </div>
      </aside>
    </div>
  );
}

async function ListingDetail({ params, searchParams }: ListingPageProps) {
  const { id } = await params;
  const { checkout } = await searchParams;
  const supabase = await createClient();

  const { data: listing, error } = await supabase
    .from("listings")
    .select(
      "id, title, description, price, category, location, seller_email, image_url, created_at, status"
    )
    .eq("id", id)
    .single();

  if (error || !listing) {
    notFound();
  }

  // Check whether this seller has connected a Stripe account.
  const sellerEmail = listing.seller_email.trim().toLowerCase();

  const { data: sellerAccount, error: sellerError } =
    await supabaseAdmin
      .from("seller_accounts")
      .select(
        "stripe_account_id, details_submitted, charges_enabled, onboarding_status"
      )
      .eq("seller_email", sellerEmail)
      .maybeSingle();

  if (sellerError) {
    console.error("Seller account lookup failed:", sellerError);
  }

  // Show Buy Now when a connected account has submitted its onboarding details.
  // Stripe will determine whether the account can actually accept the payment.
  const canShowBuyNow = Boolean(
    sellerAccount?.stripe_account_id &&
    sellerAccount.details_submitted &&
    listing.status === "available"
  );

  const formattedPrice = Number(listing.price).toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const listedDate = new Date(listing.created_at).toLocaleDateString("en-PH", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="space-y-6">
      {checkout === "success" && (
        <div
          role="status"
          className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${
            listing.status === "sold"
              ? "border-green-200 bg-green-50 text-green-800"
              : "border-blue-200 bg-blue-50 text-blue-800"
          }`}
        >
          <i className={`fa-solid ${listing.status === "sold" ? "fa-circle-check" : "fa-clock"} mt-0.5`} aria-hidden="true" />
          <span>
            {listing.status === "sold"
              ? "Payment confirmed. This order has been recorded and the item is marked sold."
              : "Checkout completed. Confirming payment with Stripe now — refresh in a moment if the item is not marked sold yet."}
          </span>
        </div>
      )}
      {checkout === "cancel" && (
        <div role="status" className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <i className="fa-solid fa-circle-info mt-0.5" aria-hidden="true" />
          <span>Checkout was canceled. Your payment was not completed.</span>
        </div>
      )}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,0.85fr)] lg:gap-8">
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white p-3 shadow-sm sm:p-4">
        <div className="flex min-h-[320px] items-center justify-center overflow-hidden rounded-xl bg-[#f7f8fa] sm:min-h-[560px]">
          {listing.image_url ? (
            <img
              src={listing.image_url}
              alt={listing.title}
              className="max-h-[72vh] w-full object-contain"
            />
          ) : (
            <div className="py-20 text-center text-gray-400">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gray-100">
                <i className="fa-regular fa-image text-3xl" aria-hidden="true" />
              </div>
              <p className="mt-4 text-sm font-medium text-gray-500">
                No photo available
              </p>
            </div>
          )}
        </div>
      </section>

      <aside className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="border-b border-gray-100 pb-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#1877f2]">
            <i className="fa-solid fa-tag text-[10px]" aria-hidden="true" />
            {listing.category}
          </span>

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            {listing.title}
          </h1>

          <p className="mt-3 text-3xl font-bold tracking-tight text-gray-900">
            ₱{formattedPrice}
          </p>

          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-500">
            <p className="flex items-center gap-2">
              <i className="fa-solid fa-location-dot text-gray-400" aria-hidden="true" />
              <span>{listing.location || "Location not specified"}</span>
            </p>
            <p className="flex items-center gap-2">
              <i className="fa-regular fa-clock text-gray-400" aria-hidden="true" />
              <span>Listed on {listedDate}</span>
            </p>
          </div>
        </div>

        <section className="border-b border-gray-100 py-6">
          <h2 className="flex items-center gap-2 text-base font-bold text-gray-900">
            <i className="fa-solid fa-align-left text-sm text-[#1877f2]" aria-hidden="true" />
            Description
          </h2>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-gray-600">
            {listing.description || "No description provided."}
          </p>
        </section>

        <section className="border-b border-gray-100 py-6">
          <h2 className="flex items-center gap-2 text-base font-bold text-gray-900">
            <i className="fa-solid fa-circle-user text-sm text-[#1877f2]" aria-hidden="true" />
            Seller information
          </h2>
          <div className="mt-4 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-[#1877f2] ring-1 ring-blue-100">
              <i className="fa-solid fa-user" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900">Marketplace seller</p>
              <p className="truncate text-sm text-gray-500">{listing.seller_email}</p>
            </div>
          </div>
        </section>

        {listing.status === "sold" ? (
          <section className="mt-6 rounded-2xl border border-green-200 bg-green-50 p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
                <i className="fa-solid fa-circle-check" aria-hidden="true" />
              </div>
              <div>
                <p className="font-semibold text-green-900">This item has been sold</p>
                <p className="mt-1 text-sm text-green-800/80">
                  This listing is no longer available for purchase.
                </p>
              </div>
            </div>
          </section>
        ) : canShowBuyNow ? (
          <BuyNowButton
            listingId={listing.id}
            listingStatus={listing.status}
          />
        ) : (
          <section className="mt-6 rounded-2xl border border-gray-200 bg-gray-50 p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-gray-500 ring-1 ring-gray-200">
                <i className="fa-solid fa-store-slash" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-800">
                  Online checkout unavailable
                </p>
                <p className="mt-1 text-sm leading-6 text-gray-500">
                  This seller hasn&apos;t completed Stripe onboarding yet. You can still message them below.
                </p>
              </div>
            </div>
          </section>
        )}

        <section className="pt-6">
          <div className="mb-4">
            <h2 className="flex items-center gap-2 text-lg font-bold text-gray-900">
              <i className="fa-solid fa-message text-sm text-[#1877f2]" aria-hidden="true" />
              Message seller
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Interested in this item? Send a message to the seller.
            </p>
          </div>

          <MessageSellerForm
            listingId={listing.id}
            sellerEmail={listing.seller_email}
          />
        </section>
      </aside>
      </div>
    </div>
  );
}
