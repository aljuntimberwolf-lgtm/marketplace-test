"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

const categories = [
  { name: "Vehicles", icon: "fa-car" },
  { name: "Property Rentals", icon: "fa-house" },
  { name: "Apparel", icon: "fa-shirt" },
  { name: "Classifieds", icon: "fa-tag" },
  { name: "Electronics", icon: "fa-laptop" },
  { name: "Entertainment", icon: "fa-film" },
  { name: "Family", icon: "fa-people-roof" },
  { name: "Free Stuff", icon: "fa-gift" },
  { name: "Garden & Outdoor", icon: "fa-seedling" },
  { name: "Hobbies", icon: "fa-palette" },
  { name: "Home Goods", icon: "fa-couch" },
  { name: "Home Improvement", icon: "fa-screwdriver-wrench" },
  { name: "Home Sales", icon: "fa-house-chimney" },
  { name: "Musical Instruments", icon: "fa-guitar" },
  { name: "Office Supplies", icon: "fa-paperclip" },
  { name: "Pet Supplies", icon: "fa-paw" },
  { name: "Sporting Goods", icon: "fa-basketball" },
  { name: "Toys & Games", icon: "fa-gamepad" },
];

type Listing = {
  id: string;
  title: string;
  price: string;
  location: string;
  category: string;
  image_url: string | null;
};

export default function Home() {
  const [products, setProducts] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const fetchListings = async () => {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("listings")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching listings:", error);
      } else {
        setProducts(
          (data || []).map((item) => ({
            id: item.id,
            title: item.title,
            price: `₱${Number(item.price).toLocaleString("en-PH", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}`,
            location: item.location || "Location not specified",
            category: item.category,
            image_url: item.image_url,
          }))
        );
      }
      setLoading(false);
    };

    fetchListings();
  }, []);

  const filteredProducts =
    selectedCategory === "All"
      ? products
      : products.filter((product) => product.category === selectedCategory);

  const displayedProducts = filteredProducts.filter((product) =>
    `${product.title} ${product.category} ${product.location}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#f0f2f5] text-gray-900">
      <header className="sticky top-0 z-40 border-b border-gray-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center gap-3">
            <Link href="/" className="flex shrink-0 items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1877f2] text-white shadow-sm">
                <i className="fa-brands fa-facebook-f text-xl" aria-hidden="true" />
              </span>
              <span className="hidden text-xl font-bold tracking-tight text-[#1877f2] sm:block">
                Marketplace
              </span>
            </Link>

            <div className="relative hidden w-full max-w-xl md:mx-auto md:block">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Marketplace"
                aria-label="Search listings"
                className="h-10 w-full rounded-full border border-transparent bg-[#f0f2f5] pl-11 pr-4 text-sm outline-none transition placeholder:text-gray-500 focus:border-blue-200 focus:bg-white focus:ring-4 focus:ring-blue-50"
              />
            </div>

            <div className="ml-auto flex items-center gap-2">
              <Link
                href="/connect"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#635bff] ring-1 ring-gray-200 transition hover:bg-gray-50 sm:hidden"
                aria-label="Seller payouts"
                title="Seller payouts"
              >
                <i className="fa-brands fa-stripe-s" aria-hidden="true" />
              </Link>
              <Link
                href="/connect"
                className="hidden h-10 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-gray-700 ring-1 ring-gray-200 transition hover:bg-gray-50 sm:inline-flex"
              >
                <i className="fa-brands fa-stripe-s text-[#635bff]" aria-hidden="true" />
                <span>Seller payouts</span>
              </Link>
              <Link
                href="/create-listing"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-[#1877f2] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#166fe5] active:scale-[0.98]"
              >
                <i className="fa-solid fa-plus" aria-hidden="true" />
                <span className="hidden sm:inline">Create listing</span>
                <span className="sm:hidden">Sell</span>
              </Link>
            </div>
          </div>

          <div className="pb-3 md:hidden">
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Marketplace"
                aria-label="Search listings"
                className="h-10 w-full rounded-full border border-transparent bg-[#f0f2f5] pl-11 pr-4 text-sm outline-none transition placeholder:text-gray-500 focus:border-blue-200 focus:bg-white focus:ring-4 focus:ring-blue-50"
              />
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1600px]">
        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-[300px] shrink-0 overflow-y-auto border-r border-gray-200 bg-white px-4 py-6 xl:block">
          <div className="px-2">
            <h2 className="text-2xl font-bold tracking-tight">Marketplace</h2>
            <p className="mt-1 text-sm text-gray-500">
              Buy and sell in your community.
            </p>
          </div>

          <div className="mt-5 space-y-1">
            <button
              onClick={() => setSelectedCategory("All")}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[15px] font-semibold transition ${
                selectedCategory === "All"
                  ? "bg-blue-50 text-[#1877f2]"
                  : "text-gray-700 hover:bg-gray-100"
              }`}
            >
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full ${
                  selectedCategory === "All"
                    ? "bg-[#1877f2] text-white"
                    : "bg-gray-100 text-gray-700"
                }`}
              >
                <i className="fa-solid fa-store" aria-hidden="true" />
              </span>
              Browse all
            </button>

            <Link
              href="/create-listing"
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[15px] font-medium text-gray-700 transition hover:bg-gray-100"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-700">
                <i className="fa-solid fa-circle-plus" aria-hidden="true" />
              </span>
              Create new listing
            </Link>

            <Link
              href="/connect"
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[15px] font-medium text-gray-700 transition hover:bg-gray-100"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-700">
                <i className="fa-brands fa-stripe-s" aria-hidden="true" />
              </span>
              Seller payouts
            </Link>
          </div>

          <div className="my-5 border-t border-gray-200" />

          <div className="mb-2 flex items-center justify-between px-2">
            <h3 className="text-[17px] font-semibold">Categories</h3>
            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-500">
              {categories.length}
            </span>
          </div>

          <div className="space-y-0.5">
            {categories.map((category) => {
              const active = selectedCategory === category.name;
              return (
                <button
                  key={category.name}
                  onClick={() => setSelectedCategory(category.name)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition ${
                    active
                      ? "bg-blue-50 text-[#1877f2]"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm ${
                      active
                        ? "bg-[#1877f2] text-white"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    <i className={`fa-solid ${category.icon}`} aria-hidden="true" />
                  </span>
                  <span className="truncate">{category.name}</span>
                </button>
              );
            })}
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <section>
            <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold tracking-[0.16em] text-[#1877f2] uppercase">
                  Discover something new
                </p>
                <h1 className="mt-1 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                  {selectedCategory === "All" ? "Today's picks" : selectedCategory}
                </h1>
                <p className="mt-1.5 text-sm text-gray-500">
                  {loading
                    ? "Loading listings..."
                    : `${displayedProducts.length} listing${displayedProducts.length === 1 ? "" : "s"} available`}
                </p>
              </div>
              <div className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-gray-600 shadow-sm ring-1 ring-gray-200/70">
                <i className="fa-solid fa-location-dot text-[#1877f2]" aria-hidden="true" />
                Davao Region
              </div>
            </div>

            <div className="mb-6 xl:hidden">
              <div className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <button
                  onClick={() => setSelectedCategory("All")}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
                    selectedCategory === "All"
                      ? "bg-[#1877f2] text-white shadow-sm"
                      : "bg-white text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <i className="fa-solid fa-store text-xs" aria-hidden="true" />
                  All
                </button>
                {categories.map((category) => (
                  <button
                    key={category.name}
                    onClick={() => setSelectedCategory(category.name)}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
                      selectedCategory === category.name
                        ? "bg-[#1877f2] text-white shadow-sm"
                        : "bg-white text-gray-700 ring-1 ring-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    <i className={`fa-solid ${category.icon} text-xs`} aria-hidden="true" />
                    {category.name}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="aspect-square rounded-2xl bg-gray-200" />
                    <div className="mt-3 h-5 w-24 rounded bg-gray-200" />
                    <div className="mt-2 h-4 w-3/4 rounded bg-gray-200" />
                    <div className="mt-2 h-3 w-1/2 rounded bg-gray-200" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                {displayedProducts.map((product) => (
                  <Link
                    key={product.id}
                    href={`/item/${product.id}`}
                    className="group min-w-0"
                  >
                    <article className="min-w-0">
                      <div className="relative aspect-square overflow-hidden rounded-2xl bg-gray-200 ring-1 ring-black/5 transition duration-200 group-hover:-translate-y-0.5 group-hover:shadow-lg">
                        {product.image_url ? (
                          <img
                            src={product.image_url}
                            alt={product.title}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                            loading="lazy"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 text-gray-400">
                            <i className="fa-regular fa-image text-5xl" aria-hidden="true" />
                          </div>
                        )}

                        <span className="absolute left-3 top-3 inline-flex max-w-[calc(100%-1.5rem)] items-center rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-gray-700 shadow-sm backdrop-blur">
                          <span className="truncate">{product.category}</span>
                        </span>
                      </div>

                      <div className="px-1 pt-3">
                        <p className="text-lg font-bold tracking-tight text-gray-900">
                          {product.price}
                        </p>
                        <h2 className="mt-1 line-clamp-2 text-[15px] font-medium leading-snug text-gray-800 group-hover:text-[#1877f2]">
                          {product.title}
                        </h2>
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-gray-500">
                          <i className="fa-solid fa-location-dot text-[10px] text-gray-400" aria-hidden="true" />
                          <span className="truncate">{product.location}</span>
                        </p>
                      </div>
                    </article>
                  </Link>
                ))}
              </div>
            )}

            {!loading && displayedProducts.length === 0 && (
              <div className="mt-6 rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center shadow-sm">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-[#1877f2]">
                  <i className="fa-solid fa-magnifying-glass text-2xl" aria-hidden="true" />
                </div>
                <h2 className="mt-5 text-xl font-bold text-gray-900">
                  No listings found
                </h2>
                <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">
                  Try a different search, or pick another category to see more items.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("All");
                  }}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#1877f2] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#166fe5]"
                >
                  <i className="fa-solid fa-rotate-left" aria-hidden="true" />
                  Clear filters
                </button>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
