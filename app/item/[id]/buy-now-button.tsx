
"use client";

import { useState } from "react";

type BuyNowButtonProps = {
  listingId: string;
  listingStatus: string;
};

export default function BuyNowButton({
  listingId,
  listingStatus,
}: BuyNowButtonProps) {
  const [buyerEmail, setBuyerEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleBuyNow(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const normalizedEmail = buyerEmail.trim().toLowerCase();
    if (!normalizedEmail) {
      setError("Please enter your email address.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          listingId,
          buyerEmail: normalizedEmail,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to start checkout.");
      }

      if (!result.url) {
        throw new Error("Stripe checkout URL was not returned.");
      }

      window.location.assign(result.url);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
      setLoading(false);
    }
  }

  if (listingStatus !== "available") {
    return null;
  }

  return (
    <section className="mt-6 overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-b from-blue-50/70 to-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start gap-4">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1877f2] text-white shadow-sm">
          <i className="fa-solid fa-bag-shopping" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1877f2]">Secure checkout</p>
          <h3 className="mt-1 text-lg font-bold text-gray-900">Buy this item</h3>
          <p className="mt-1 text-sm leading-6 text-gray-600">
            Pay safely with Stripe. You&apos;ll be redirected to complete your purchase.
          </p>
        </div>
      </div>

      <form onSubmit={handleBuyNow} className="mt-5 space-y-4">
        <div>
          <label htmlFor="buyerEmailCheckout" className="mb-2 block text-sm font-semibold text-gray-800">
            Email for receipt
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
              <i className="fa-solid fa-envelope" aria-hidden="true" />
            </span>
            <input
              id="buyerEmailCheckout"
              type="email"
              value={buyerEmail}
              onChange={(e) => setBuyerEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              inputMode="email"
              required
              disabled={loading}
              className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-11 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#1877f2] focus:ring-4 focus:ring-blue-50 disabled:bg-gray-100"
            />
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <i className="fa-solid fa-circle-exclamation mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !buyerEmail.trim()}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1877f2] px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#166fe5] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <i className="fa-solid fa-circle-notch fa-spin" aria-hidden="true" />
              Redirecting to Stripe...
            </>
          ) : (
            <>
              <i className="fa-solid fa-lock" aria-hidden="true" />
              Buy Now
            </>
          )}
        </button>
      </form>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-gray-500">
        <span className="inline-flex items-center gap-1.5">
          <i className="fa-brands fa-stripe text-sm text-[#635bff]" aria-hidden="true" />
          Stripe Checkout
        </span>
        <span className="inline-flex items-center gap-1.5">
          <i className="fa-solid fa-shield-halved text-gray-400" aria-hidden="true" />
          Encrypted payment
        </span>
      </div>
    </section>
  );
}
