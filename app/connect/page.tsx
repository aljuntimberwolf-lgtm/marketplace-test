"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

export default function ConnectPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleConnect(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError("Please enter your seller email.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("/api/stripe/connect", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: normalizedEmail,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Unable to start Stripe onboarding."
        );
      }

      if (!result.url) {
        throw new Error("Stripe onboarding URL was not returned.");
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

  return (
    <main className="min-h-screen bg-[#f0f2f5] px-4 py-8 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-[#1877f2]"
          >
            <i className="fa-solid fa-arrow-left text-xs" aria-hidden="true" />
            Back to Marketplace
          </Link>
        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 bg-gradient-to-br from-[#1877f2] to-[#1666d1] px-6 py-8 text-white sm:px-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/20">
              <i className="fa-brands fa-stripe-s text-2xl" aria-hidden="true" />
            </div>
            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-blue-100">
              Seller payouts
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              Connect with Stripe
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-6 text-blue-50/95">
              Connect your account to accept payments for your listings. Onboarding is hosted securely by Stripe.
            </p>
          </div>

          <div className="grid gap-0 divide-y divide-gray-100 border-b border-gray-100 bg-gray-50/70 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            <div className="px-5 py-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Step 1</p>
              <p className="mt-1 text-sm font-medium text-gray-800">Enter seller email</p>
            </div>
            <div className="px-5 py-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Step 2</p>
              <p className="mt-1 text-sm font-medium text-gray-800">Complete Stripe form</p>
            </div>
            <div className="px-5 py-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Step 3</p>
              <p className="mt-1 text-sm font-medium text-gray-800">Start selling</p>
            </div>
          </div>

          <div className="px-6 py-6 sm:px-8 sm:py-8">
            <div className="mb-6 rounded-xl border border-blue-100 bg-blue-50/60 p-4">
              <div className="flex gap-3">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[#1877f2]">
                  <i className="fa-solid fa-shield-halved text-sm" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-gray-900">Secure, Stripe-hosted onboarding</p>
                  <p className="mt-1 text-sm leading-6 text-gray-600">
                    We never see your banking details. Stripe handles verification and payouts.
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleConnect} className="space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-gray-800"
                >
                  Seller email address
                </label>

                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                    <i className="fa-solid fa-envelope" aria-hidden="true" />
                  </span>
                  <input
                    id="email"
                    type="email"
                    required
                    autoComplete="email"
                    inputMode="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    disabled={loading}
                    className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-11 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#1877f2] focus:ring-4 focus:ring-blue-50 disabled:bg-gray-100"
                  />
                </div>

                <p className="mt-2 text-xs leading-5 text-gray-500">
                  Use the same email you used on your marketplace listings so buyers can purchase your items.
                </p>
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
                disabled={loading || !email.trim()}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1877f2] px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#166fe5] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <i className="fa-solid fa-circle-notch fa-spin" aria-hidden="true" />
                    Connecting to Stripe...
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
                    Continue to Stripe
                  </>
                )}
              </button>
            </form>

            <p className="mt-5 text-center text-xs leading-5 text-gray-400">
              By continuing, you&apos;ll be redirected to Stripe to complete onboarding.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
