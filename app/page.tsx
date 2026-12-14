
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const categories = [
  "Vehicles",
  "Property Rentals",
  "Apparel",
  "Classifieds",
  "Electronics",
  "Entertainment",
  "Family",
  "Free Stuff",
  "Garden & Outdoor",
  "Hobbies",
  "Home Goods",
  "Home Improvement",
  "Home Sales",
  "Musical Instruments",
  "Office Supplies",
  "Pet Supplies",
  "Sporting Goods",
  "Toys & Games",
];

type Product = {
  id: string;
  title: string;
  price: string;
  location: string;
  category: string;
  image_url: string | null;
};

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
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
            price: `₱${Number(item.price).toLocaleString("en-PH")}`,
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
      : products.filter(
          (product) => product.category === selectedCategory
        );

  const displayedProducts = filteredProducts.filter((product) =>
    `${product.title} ${product.category} ${product.location}`
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#f5f6f8] text-gray-900">
      {/* Top navigation */}
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white">
        <div className="flex h-[68px] items-center gap-5 px-5 lg:px-8">
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1877f2] text-2xl font-bold text-white">
              F
            </span>
            <span className="hidden text-xl font-bold tracking-tight sm:block">
              Marketplace
            </span>
          </Link>

          <div className="relative ml-2 max-w-xl flex-1">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
              ⌕
            </span>

            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Marketplace"
              className="h-11 w-full rounded-full bg-[#f0f2f5] pl-11 pr-4 text-sm outline-none transition focus:bg-white focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <nav className="ml-auto flex items-center gap-2">
            <button
              onClick={() => setSelectedCategory("All")}
              className="hidden rounded-full px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 md:block"
            >
              Browse
            </button>

            <Link
              href="/create-listing"
              className="rounded-full bg-[#1877f2] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              + Create listing
            </Link>

            <button
              aria-label="Messages"
              className="hidden h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-lg hover:bg-gray-200 sm:flex"
            >
              ✉
            </button>

            <button
              aria-label="Profile"
              className="hidden h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-lg hover:bg-gray-200 sm:flex"
            >
              👤
            </button>
          </nav>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1600px]">
        {/* Sidebar */}
        <aside className="sticky top-[68px] hidden h-[calc(100vh-68px)] w-[260px] shrink-0 overflow-y-auto border-r border-gray-200 bg-white px-5 py-7 lg:block">
          <h2 className="text-2xl font-bold tracking-tight">
            Marketplace
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Discover something great.
          </p>

          <button
            onClick={() => setSelectedCategory("All")}
            className={`mt-7 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left font-semibold transition ${
              selectedCategory === "All"
                ? "bg-blue-50 text-[#1877f2]"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <span className="text-xl">⌂</span>
            Browse all
          </button>

          <Link
            href="/create-listing"
            className="mt-2 flex items-center gap-3 rounded-xl px-4 py-3 font-medium text-gray-600 transition hover:bg-gray-100"
          >
            <span className="text-xl">＋</span>
            Create new listing
          </Link>

          <div className="mb-3 mt-9 flex items-center justify-between">
            <h3 className="font-bold">Categories</h3>
            <span className="text-xs text-gray-400">18</span>
          </div>

          <div className="space-y-1">
            {categories.map((category, index) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition ${
                  selectedCategory === category
                    ? "bg-blue-50 text-[#1877f2]"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-950"
                }`}
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-base">
                  {
                    [
                      "🚗",
                      "🏠",
                      "👕",
                      "🏷️",
                      "📱",
                      "🎬",
                      "❤️",
                      "🎁",
                      "🌿",
                      "🎨",
                      "🛋️",
                      "🧰",
                      "🏡",
                      "🎸",
                      "📚",
                      "🐾",
                      "⚽",
                      "🧸",
                    ][index]
                  }
                </span>

                {category}
              </button>
            ))}
          </div>
        </aside>

        {/* Main content */}
        <main className="min-w-0 flex-1 px-4 py-7 sm:px-7 lg:px-10">
          <section>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#1877f2]">
                  DISCOVER SOMETHING NEW
                </p>

                <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
                  {selectedCategory === "All"
                    ? "Today's picks"
                    : selectedCategory}
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                  Find great deals from people in your community.
                </p>
              </div>

              <span className="rounded-full bg-white px-4 py-2 text-sm font-medium text-gray-500 shadow-sm">
                📍 Davao Region
              </span>
            </div>

            {/* Mobile category shortcuts */}
            <div className="mb-6 flex gap-2 overflow-x-auto pb-2 lg:hidden">
              <button
                onClick={() => setSelectedCategory("All")}
                className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium ${
                  selectedCategory === "All"
                    ? "border-blue-500 bg-blue-50 text-blue-600"
                    : "border-gray-200 bg-white text-gray-600"
                }`}
              >
                All
              </button>

              {categories.slice(0, 8).map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition ${
                    selectedCategory === category
                      ? "border-blue-500 bg-blue-50 text-blue-600"
                      : "border-gray-200 bg-white text-gray-600 hover:border-blue-300 hover:text-blue-600"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            {/* Product grid */}
            {loading ? (
              <div className="py-20 text-center">
                <p className="text-gray-500">Loading marketplace listings...</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                {displayedProducts.map((product) => (
                  <article
                    key={product.id}
                    className="group min-w-0"
                  >
                    {/* Product image */}
                    <div className="relative">
                      <Link
                        href={`/item/${product.id}`}
                        className="block"
                        aria-label={`View ${product.title}`}
                      >
                        <div className="relative aspect-square overflow-hidden rounded-2xl bg-gray-100 transition duration-300 group-hover:-translate-y-1 group-hover:shadow-lg">
                          {product.image_url ? (
                            <img
                              src={product.image_url}
                              alt={product.title}
                              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center">
                              <span className="text-7xl">📦</span>
                            </div>
                          )}

                          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-gray-600 shadow-sm">
                            {product.category}
                          </span>
                        </div>
                      </Link>

                      {/* Save button - visual only for now */}
                      <button
                        type="button"
                        aria-label="Save listing"
                        onClick={(e) => e.stopPropagation()}
                        className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-gray-600 shadow-sm transition hover:bg-white hover:text-red-500"
                      >
                        ♡
                      </button>
                    </div>

                    {/* Product information */}
                    <Link
                      href={`/item/${product.id}`}
                      className="block rounded-lg px-1 pt-3 focus-visible:outline-2 focus-visible:outline-blue-500"
                    >
                      <p className="text-lg font-bold tracking-tight">
                        {product.price}
                      </p>

                      <h2 className="mt-1 truncate text-sm font-medium text-gray-800">
                        {product.title}
                      </h2>

                      <p className="mt-1 text-xs text-gray-500">
                        {product.location}
                      </p>
                    </Link>
                  </article>
                ))}
              </div>
            )}

            {/* Empty state */}
            {!loading && displayedProducts.length === 0 && (
              <div className="py-20 text-center">
                <div className="text-5xl">🔎</div>

                <h2 className="mt-4 text-xl font-bold">
                  No listings found
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                  Try another search or select a different category.
                </p>

                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedCategory("All");
                  }}
                  className="mt-5 rounded-full bg-[#1877f2] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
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
