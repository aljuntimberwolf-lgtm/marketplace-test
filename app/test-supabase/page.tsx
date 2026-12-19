
import { Suspense } from "react";
import Link from "next/link";

import { createClient } from "@/lib/supabase/server";

async function SupabaseStatus() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("listings")
    .select("id")
    .limit(1);

  return (
    <div className="mt-6 space-y-4">
      <div
        className={`rounded-xl border px-4 py-4 ${
          error
            ? "border-red-200 bg-red-50 text-red-700"
            : "border-green-200 bg-green-50 text-green-800"
        }`}
      >
        <div className="flex items-start gap-3">
          <i
            className={`fa-solid ${error ? "fa-circle-exclamation" : "fa-circle-check"} mt-0.5`}
            aria-hidden="true"
          />
          <div>
            <p className="font-semibold">
              {error ? "Connection failed" : "Connected to Supabase"}
            </p>
            <p className="mt-1 text-sm opacity-90">
              {error ? error.message : "Your app can reach the Supabase project."}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-gray-100 bg-gray-50 px-4 py-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Listings found</p>
        <p className="mt-1 text-2xl font-bold text-gray-900">{data?.length ?? 0}</p>
      </div>
    </div>
  );
}

export default function TestSupabasePage() {
  return (
    <main className="min-h-screen bg-[#f0f2f5] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-lg">
        <div className="mb-6">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-[#1877f2]">
            <i className="fa-solid fa-arrow-left text-xs" aria-hidden="true" />
            Back to Marketplace
          </Link>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600">
              <i className="fa-solid fa-database text-xl" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#1877f2]">System check</p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-gray-900">Supabase connection</h1>
              <p className="mt-2 text-sm leading-6 text-gray-500">
                This page verifies the server-side Supabase client can query your database.
              </p>
            </div>
          </div>

          <Suspense
            fallback={
              <div className="mt-6 rounded-xl border border-gray-100 bg-gray-50 px-4 py-4 text-sm text-gray-500">
                <i className="fa-solid fa-circle-notch fa-spin mr-2" aria-hidden="true" />
                Checking connection...
              </div>
            }
          >
            <SupabaseStatus />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
