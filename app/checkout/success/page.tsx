import Link from "next/link";
import { Suspense } from "react";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { syncPaidCheckout } from "@/lib/orders";

export const instant = false;

type SuccessPageProps = {
  searchParams: Promise<{ session_id?: string; listing_id?: string }>;
};

export default function CheckoutSuccessPage({ searchParams }: SuccessPageProps) {
  return (
    <main className="min-h-screen bg-[#f0f2f5] px-4 py-12 text-gray-900">
      <Suspense fallback={<SuccessFallback />}>
        <SuccessContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

function SuccessFallback() {
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-[#1877f2]">
        <i className="fa-solid fa-circle-notch fa-spin text-3xl" aria-hidden="true" />
      </div>
      <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-[#1877f2]">Order confirmation</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900">Confirming payment</h1>
      <p className="mt-3 text-sm leading-6 text-gray-600">Checking your payment status…</p>
    </div>
  );
}

async function SuccessContent({ searchParams }: SuccessPageProps) {
  const { session_id: sessionId, listing_id: listingId } = await searchParams;

  let listingTitle: string | null = null;
  let listingPrice: number | null = null;
  let order: { payment_status: string; amount: number; platform_fee: number; currency: string } | null = null;

  if (listingId) {
    const { data: listing } = await supabaseAdmin
      .from("listings")
      .select("title, price")
      .eq("id", listingId)
      .maybeSingle();
    listingTitle = listing?.title ?? null;
    listingPrice = listing?.price != null ? Number(listing.price) : null;
  }

  if (sessionId) {
    // Verify with Stripe directly so payment shows as paid even if the
    // webhook has not arrived yet.
    await syncPaidCheckout(sessionId);

    const { data } = await supabaseAdmin
      .from("orders")
      .select("payment_status, amount, platform_fee, currency")
      .eq("checkout_session_id", sessionId)
      .maybeSingle();
    order = data;
  }

  const paid = order?.payment_status === "paid";
  const amountValue = order?.amount != null ? order.amount / 100 : listingPrice;
  const amountDisplay =
    amountValue != null
      ? `₱${amountValue.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      : null;
  const feeDisplay =
    order?.platform_fee != null
      ? `₱${(order.platform_fee / 100).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      : null;

  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
      <div className={`mx-auto flex h-16 w-16 items-center justify-center rounded-full ${paid ? "bg-green-100 text-green-600" : "bg-blue-100 text-[#1877f2]"}`}>
        <i className={`fa-solid ${paid ? "fa-circle-check" : "fa-clock"} text-3xl`} aria-hidden="true" />
      </div>

      <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-[#1877f2]">
        Order confirmation
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900">
        {paid ? "Payment successful" : "Confirming payment"}
      </h1>
      <p className="mt-3 text-sm leading-6 text-gray-600">
        {paid
          ? "Your payment was confirmed by Stripe and the order has been recorded."
          : "Checkout is complete. We’re waiting for Stripe to confirm your payment. Refresh this page in a moment."}
      </p>

      {(listingTitle || amountDisplay) && (
        <div className="mt-6 rounded-xl bg-gray-50 px-4 py-4 text-left">
          {listingTitle && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Item</p>
              <p className="mt-1 text-sm font-medium text-gray-800">{listingTitle}</p>
            </div>
          )}
          {amountDisplay && (
            <div className={listingTitle ? "mt-3 border-t border-gray-200 pt-3" : ""}>
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Amount paid</p>
              <p className="mt-1 text-lg font-bold text-gray-900">{amountDisplay}</p>
            </div>
          )}
        </div>
      )}

      <div className="mt-6 rounded-xl border border-gray-100 bg-white px-4 py-3 text-left text-sm text-gray-600">
        <p className="flex items-center justify-between gap-4">
          <span className="text-gray-500">Payment status</span>
          <span className={`font-semibold ${paid ? "text-green-700" : "text-amber-700"}`}>
            {paid ? "Paid" : "Confirming payment"}
          </span>
        </p>
        {amountDisplay && (
          <p className="mt-2 flex items-center justify-between gap-4">
            <span className="text-gray-500">Total</span>
            <span className="font-medium text-gray-800">{amountDisplay}</span>
          </p>
        )}
        {feeDisplay && (
          <p className="mt-2 flex items-center justify-between gap-4">
            <span className="text-gray-500">Platform fee (10%)</span>
            <span className="font-medium text-gray-800">{feeDisplay}</span>
          </p>
        )}

      </div>

      {!sessionId && !listingId && (
        <p className="mt-4 text-sm text-amber-700">No order details were provided. If you just completed checkout, open this page from the Stripe redirect.</p>
      )}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        {!paid && sessionId && (
          <Link
            href={`/checkout/success?session_id=${encodeURIComponent(sessionId)}${listingId ? `&listing_id=${encodeURIComponent(listingId)}` : ""}`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-gray-700 ring-1 ring-gray-200 transition hover:bg-gray-50"
          >
            <i className="fa-solid fa-rotate-right" aria-hidden="true" />
            Refresh status
          </Link>
        )}
        {listingId && (
          <Link
            href={`/item/${listingId}`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1877f2] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#166fe5]"
          >
            <i className="fa-solid fa-receipt" aria-hidden="true" />
            View listing
          </Link>
        )}
        <Link
          href="/"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gray-100 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-200"
        >
          <i className="fa-solid fa-store" aria-hidden="true" />
          Back to Marketplace
        </Link>
      </div>

      <p className="mt-6 text-xs text-gray-400">
        Final confirmation is recorded by Stripe webhook.
      </p>
    </div>
  );
}

