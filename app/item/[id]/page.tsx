import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import MessageSellerForm from "./message-seller-form";

type ListingPageProps = {
  params: Promise<{ id: string }>;
};

export default function ListingDetailPage({ params }: ListingPageProps) {
  return (
    <main className="min-h-screen bg-[#f5f6f8] text-gray-900">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-[68px] max-w-[1500px] items-center justify-between px-5 lg:px-8">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1877f2] text-2xl font-bold text-white">
              F
            </span>
            <span className="text-xl font-bold tracking-tight">
              Marketplace
            </span>
          </Link>

          <Link
            href="/"
            className="rounded-full bg-gray-100 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-200"
          >
            ← Back to Marketplace
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-[1450px] px-4 py-8 sm:px-7 lg:px-10">
        <div className="mb-6">
          <Link
            href="/"
            className="text-sm font-medium text-[#1877f2] hover:underline"
          >
            ← Back to Marketplace
          </Link>
        </div>

        <Suspense fallback={<ListingDetailFallback />}>
          <ListingDetail params={params} />
        </Suspense>
      </div>
    </main>
  );
}

function ListingDetailFallback() {
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1.5fr_0.8fr]">
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white p-3 shadow-sm">
        <div className="flex min-h-[350px] items-center justify-center rounded-xl bg-gray-100 sm:min-h-[550px]">
          <p className="text-sm text-gray-400">Loading listing...</p>
        </div>
      </section>
      <aside className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="h-6 w-24 rounded bg-gray-100" />
        <div className="mt-4 h-8 w-3/4 rounded bg-gray-100" />
        <div className="mt-3 h-10 w-40 rounded bg-gray-100" />
        <div className="mt-6 space-y-3">
          <div className="h-4 w-full rounded bg-gray-100" />
          <div className="h-4 w-5/6 rounded bg-gray-100" />
          <div className="h-4 w-2/3 rounded bg-gray-100" />
        </div>
      </aside>
    </div>
  );
}

async function ListingDetail({ params }: ListingPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: listing, error } = await supabase
    .from("listings")
    .select(
      "id, title, description, price, category, location, seller_email, image_url, created_at"
    )
    .eq("id", id)
    .single();

  if (error || !listing) {
    notFound();
  }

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
    <div className="grid items-start gap-8 lg:grid-cols-[1.5fr_0.8fr]">
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white p-3 shadow-sm">
        <div className="flex min-h-[350px] items-center justify-center overflow-hidden rounded-xl bg-gray-100 sm:min-h-[550px]">
          {listing.image_url ? (
            <img
              src={listing.image_url}
              alt={listing.title}
              className="max-h-[750px] w-full object-contain"
            />
          ) : (
            <div className="py-20 text-center">
              <div className="text-7xl">📷</div>
              <p className="mt-3 text-sm text-gray-400">
                No product image available
              </p>
            </div>
          )}
        </div>
      </section>

      <aside className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="border-b border-gray-100 pb-5">
          <span className="inline-block rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#1877f2]">
            {listing.category}
          </span>

          <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
            {listing.title}
          </h1>

          <p className="mt-3 text-3xl font-bold text-gray-900">
            ₱{formattedPrice}
          </p>

          <div className="mt-4 space-y-2 text-sm text-gray-500">
            <p>📍 {listing.location || "Location not specified"}</p>
            <p>Listed on {listedDate}</p>
          </div>
        </div>

        <section className="border-b border-gray-100 py-5">
          <h2 className="text-base font-bold">Description</h2>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-gray-600">
            {listing.description || "No description provided."}
          </p>
        </section>

        <section className="border-b border-gray-100 py-5">
          <h2 className="text-base font-bold">Seller Information</h2>
          <div className="mt-3 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100 text-xl">
              👤
            </div>
            <div>
              <p className="text-sm font-semibold">Seller</p>
              <p className="text-sm text-gray-500">{listing.seller_email}</p>
            </div>
          </div>
        </section>

        <section className="pt-5">
          <h2 className="text-lg font-bold">Message Seller</h2>
          <p className="mt-1 text-sm text-gray-500">
            Interested in this item? Send the seller a message.
          </p>

          <div className="mt-4">
            <MessageSellerForm
              listingId={listing.id}
              sellerEmail={listing.seller_email}
            />
          </div>
        </section>
      </aside>
    </div>
  );
}
