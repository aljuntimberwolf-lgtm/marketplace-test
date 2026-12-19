import Link from "next/link";

export default function ConnectReturnPage() {
  return (
    <main className="min-h-screen bg-[#f0f2f5] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-lg">
        <div className="mb-6">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-[#1877f2]">
            <i className="fa-solid fa-arrow-left text-xs" aria-hidden="true" />
            Back to Marketplace
          </Link>
        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-100 bg-green-50 px-6 py-8 text-center sm:px-8">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-green-600 shadow-sm ring-1 ring-green-100">
              <i className="fa-solid fa-circle-check text-3xl" aria-hidden="true" />
            </div>
            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-green-700">
              Stripe Connect
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-gray-900">
              Onboarding submitted
            </h1>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-gray-600">
              Thanks for completing Stripe onboarding. Your account details are being verified by Stripe.
            </p>
          </div>

          <div className="px-6 py-6 sm:px-8">
            <div className="space-y-3">
              <div className="flex items-start gap-3 rounded-xl bg-gray-50 p-4 text-sm text-gray-700">
                <i className="fa-solid fa-clock mt-0.5 text-[#1877f2]" aria-hidden="true" />
                <p><span className="font-medium text-gray-900">What happens next:</span> Stripe may take a moment to confirm your account. Once enabled, your listings can accept payments.</p>
              </div>
              <div className="flex items-start gap-3 rounded-xl bg-gray-50 p-4 text-sm text-gray-700">
                <i className="fa-solid fa-bag-shopping mt-0.5 text-[#1877f2]" aria-hidden="true" />
                <p>Listings created with the same seller email will show a <span className="font-medium text-gray-900">Buy Now</span> button when your account is ready.</p>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#1877f2] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#166fe5]"
              >
                <i className="fa-solid fa-store" aria-hidden="true" />
                Go to Marketplace
              </Link>
              <Link
                href="/create-listing"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gray-100 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-200"
              >
                <i className="fa-solid fa-plus" aria-hidden="true" />
                Create listing
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
