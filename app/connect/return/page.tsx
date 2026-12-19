
import Link from "next/link";

export default function ConnectReturnPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
        <div className="mb-4 text-4xl font-bold text-[#1877f2]">^_^</div>

        <h1 className="text-2xl font-bold text-gray-900">
          Onboarding Submitted!
        </h1>

        <p className="mt-3 text-gray-600">
          Thank you for completing the Stripe onboarding process.
          Your connected account information is being verified.
        </p>

        <p className="mt-4 text-sm text-gray-500">
          Your ability to accept payments will depend on your
          Stripe account status.
        </p>

        <Link
          href="/"
          className="mt-6 inline-block rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white hover:bg-indigo-700"
        >
          Return to Marketplace
        </Link>
      </div>
    </main>
  );
}
