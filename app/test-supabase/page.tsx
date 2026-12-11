
import { Suspense } from "react";

import { createClient } from "@/lib/supabase/server";

async function SupabaseStatus() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("listings")
    .select("id")
    .limit(1);

  return (
    <>
      {error ? (
        <p className="mt-4 text-red-600">
          Connection failed: {error.message}
        </p>
      ) : (
        <p className="mt-4 text-green-600">
          Successfully connected to Supabase!
        </p>
      )}

      <p className="mt-2 text-gray-600">
        Listings found: {data?.length ?? 0}
      </p>
    </>
  );
}

export default function TestSupabasePage() {
  return (
    <main className="min-h-screen p-10">
      <h1 className="text-2xl font-bold">Supabase Connection Test</h1>

      <Suspense
        fallback={<p className="mt-4 text-gray-500">Checking connection…</p>}
      >
        <SupabaseStatus />
      </Suspense>
    </main>
  );
}
