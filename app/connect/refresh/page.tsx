import Link from "next/link";

export default function ConnectRefreshPage() {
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
          <div className="border-b border-gray-100 bg-amber-50 px-6 py-8 text-center sm:px-8">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-amber-600 shadow-sm ring-1 ring-amber-100">
              <i className="fa-solid fa-rotate-right text-2xl" aria-hidden="true" />
            </div>
            <h1 className="mt-5 text-2xl font-bold tracking-tight text-gray-900">Continue onboarding</h1>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-600">
              Your Stripe onboarding link expired or was interrupted. No worries—start again and you can pick up where you left off.
            </p>
          </div>

          <div className="px-6 py-6 sm:px-8">
            <div className="rounded-xl border border-gray-100 bg-gray-50 p-4 text-sm text-gray-600">
              <p className="flex items-start gap-3">
                <i className="fa-solid fa-circle-info mt-0.5 text-[#1877f2]" aria-hidden="true" />
                <span>Use the same seller email you used for your listings so payments route to the right account.</span>
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/connect"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#1877f2] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#166fe5]"
              >
                <i className="fa-brands fa-stripe-s" aria-hidden="true" />
                Try again
              </Link>
              <Link
                href="/"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gray-100 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-200"
              >
                Return home
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
