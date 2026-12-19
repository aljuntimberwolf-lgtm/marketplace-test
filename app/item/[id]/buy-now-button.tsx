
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

  async function handleBuyNow() {
    setError("");

    if (!buyerEmail.trim()) {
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
          buyerEmail: buyerEmail.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to start checkout.");
      }

      if (!result.url) {
        throw new Error("Stripe checkout URL was not returned.");
      }

      window.location.href = result.url;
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
    <div className="mt-6 space-y-3 rounded-lg border p-4">
      <h3 className="text-lg font-semibold">Buy this item</h3>

      <label className="block text-sm font-medium">
        Buyer email
      </label>

      <input
        type="email"
        value={buyerEmail}
        onChange={(e) => setBuyerEmail(e.target.value)}
        placeholder="you@example.com"
        className="w-full rounded-md border px-3 py-2"
        disabled={loading}
      />

      <button
        type="button"
        onClick={handleBuyNow}
        disabled={loading}
        className="w-full rounded-md bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Redirecting to Stripe..." : "Buy Now"}
      </button>

      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}
