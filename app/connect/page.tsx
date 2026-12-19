
"use client";

import { FormEvent, useState } from "react";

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
    <main className="min-h-screen bg-gray-100 px-4 py-12">
      <div className="mx-auto max-w-lg">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900">
            Connect Your Stripe Account
          </h1>

          <p className="mt-3 text-gray-600">
            Connect your Stripe account to start accepting payments
            for your marketplace listings.
          </p>
        </div>

        <div className="rounded-2xl bg-white p-8 shadow-sm">
          <div className="mb-6 rounded-xl bg-indigo-50 p-5">
            <div className="mb-2 text-lg font-semibold text-indigo-900">
              Secure payments with Stripe
            </div>

            <p className="text-sm leading-6 text-indigo-800">
              Stripe will securely handle your seller onboarding.
              You will be redirected to Stripe to provide the
              required account information.
            </p>
          </div>

          <form onSubmit={handleConnect} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Seller Email Address
              </label>

              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                placeholder="seller@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                disabled={loading}
                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:bg-gray-100"
              />

              <p className="mt-2 text-xs text-gray-500">
                Use the same email address you entered when
                creating your marketplace listings.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !email.trim()}
              className="w-full rounded-lg bg-indigo-600 px-5 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Connecting to Stripe..." : "Connect with Stripe"}
            </button>
          </form>

          <div className="mt-6 border-t border-gray-100 pt-5 text-center">
            <p className="text-xs leading-5 text-gray-500">
              Your payment information is handled securely by Stripe.
              Your marketplace does not store your banking credentials.
            </p>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-gray-500">
          Marketplace Seller Payments
        </p>
      </div>
    </main>
  );
}
