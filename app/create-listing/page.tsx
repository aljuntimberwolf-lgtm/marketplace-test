"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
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

export default function CreateListingPage() {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [sellerEmail, setSellerEmail] = useState("");
  const [imagePreview, setImagePreview] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!imageFile) {
      setErrorMessage("Please upload a product photo.");
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage("");

      const supabase = createClient();
      const fileExt = imageFile.name.split(".").pop();
      const fileName = `${crypto.randomUUID()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("listing-images")
        .upload(fileName, imageFile, { contentType: imageFile.type });

      if (uploadError) throw uploadError;

      const { data: imageData } = supabase.storage
        .from("listing-images")
        .getPublicUrl(fileName);

      const { error: insertError } = await supabase.from("listings").insert({
        title,
        description,
        price: Number(price),
        category,
        location: location || "Davao City",
        seller_email: sellerEmail,
        image_url: imageData.publicUrl,
      });

      if (insertError) throw insertError;

      formRef.current?.reset();
      setTitle("");
      setDescription("");
      setPrice("");
      setCategory("");
      setLocation("");
      setSellerEmail("");
      setImagePreview("");
      setImageFile(null);
      setErrorMessage("");

      router.push("/");
      router.refresh();
    } catch (error) {
      console.error("Publishing error:", error);
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to publish listing."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f0f2f5] text-gray-900">
      <header className="sticky top-0 z-40 border-b border-gray-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1500px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1877f2] text-white shadow-sm">
              <i className="fa-brands fa-facebook-f text-xl" aria-hidden="true" />
            </span>
            <span className="text-xl font-bold tracking-tight text-[#1877f2]">
              Marketplace
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-gray-100 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-200"
          >
            <i className="fa-solid fa-arrow-left" aria-hidden="true" />
            <span className="hidden sm:inline">Back to Marketplace</span>
            <span className="sm:hidden">Back</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[1450px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.16em] text-[#1877f2] uppercase">
            Sell something
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Create a listing
          </h1>
          <p className="mt-2 text-sm text-gray-500 sm:text-base">
            Add a photo and details so people in your community can find your item.
          </p>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <form
            ref={formRef}
            onSubmit={handleSubmit}
            className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7"
          >
            <div className="mb-6 flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#1877f2]">
                <i className="fa-solid fa-pen-to-square text-lg" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Listing details</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Fill out the information below. All fields marked * are required.
                </p>
              </div>
            </div>

            <div className="mb-7">
              <label className="mb-2 block text-sm font-semibold text-gray-800">
                Photo <span className="text-red-500">*</span>
              </label>

              <label className="group flex min-h-[220px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 transition hover:border-[#1877f2] hover:bg-blue-50/40">
                {imagePreview ? (
                  <div className="relative w-full">
                    <img
                      src={imagePreview}
                      alt="Listing preview"
                      className="h-[280px] w-full object-contain bg-gray-50"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/45 to-transparent px-4 py-3 text-center text-sm font-medium text-white opacity-0 transition group-hover:opacity-100">
                      <i className="fa-solid fa-camera mr-2" aria-hidden="true" />
                      Click to change photo
                    </div>
                  </div>
                ) : (
                  <div className="px-6 py-10 text-center">
                    <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-[#1877f2]">
                      <i className="fa-solid fa-image text-2xl" aria-hidden="true" />
                    </span>
                    <p className="font-semibold text-gray-800">Add a photo</p>
                    <p className="mt-1 text-sm text-gray-500">
                      Upload a clear image of your item
                    </p>
                    <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-medium text-gray-500 ring-1 ring-gray-200">
                      <i className="fa-solid fa-upload" aria-hidden="true" />
                      Click to upload
                    </p>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  required={!imageFile}
                />
              </label>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="title" className="mb-2 block text-sm font-semibold text-gray-800">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  id="title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="What are you selling?"
                  maxLength={120}
                  required
                  className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#1877f2] focus:ring-4 focus:ring-blue-50"
                />
              </div>

              <div>
                <label htmlFor="price" className="mb-2 block text-sm font-semibold text-gray-800">
                  Price <span className="text-red-500">*</span>
                </label>
                <div className="flex overflow-hidden rounded-xl border border-gray-300 bg-white transition focus-within:border-[#1877f2] focus-within:ring-4 focus-within:ring-blue-50">
                  <span className="flex items-center border-r border-gray-200 bg-gray-50 px-4 text-sm font-semibold text-gray-500">
                    ₱
                  </span>
                  <input
                    id="price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="0.00"
                    required
                    className="w-full px-4 py-3 text-sm outline-none placeholder:text-gray-400"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="category" className="mb-2 block text-sm font-semibold text-gray-800">
                  Category <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    id="category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    required
                    className="w-full appearance-none rounded-xl border border-gray-300 bg-white px-4 py-3 pr-10 text-sm outline-none transition focus:border-[#1877f2] focus:ring-4 focus:ring-blue-50"
                  >
                    <option value="">Select a category</option>
                    {categories.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                  <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                    <i className="fa-solid fa-chevron-down text-xs" aria-hidden="true" />
                  </span>
                </div>
              </div>

              <div>
                <label htmlFor="location" className="mb-2 block text-sm font-semibold text-gray-800">
                  Location
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                    <i className="fa-solid fa-location-dot" aria-hidden="true" />
                  </span>
                  <input
                    id="location"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Davao City"
                    className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#1877f2] focus:ring-4 focus:ring-blue-50"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="sellerEmail" className="mb-2 block text-sm font-semibold text-gray-800">
                  Seller email <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                    <i className="fa-solid fa-envelope" aria-hidden="true" />
                  </span>
                  <input
                    id="sellerEmail"
                    type="email"
                    value={sellerEmail}
                    onChange={(e) => setSellerEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-[#1877f2] focus:ring-4 focus:ring-blue-50"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="description" className="mb-2 block text-sm font-semibold text-gray-800">
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the condition, features, and any important details buyers should know."
                  rows={6}
                  required
                  className="w-full resize-y rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm leading-6 outline-none transition placeholder:text-gray-400 focus:border-[#1877f2] focus:ring-4 focus:ring-blue-50"
                />
                <p className="mt-2 text-right text-xs text-gray-400">
                  {description.length} characters
                </p>
              </div>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                <i className="fa-solid fa-circle-exclamation mt-0.5" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-100"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1877f2] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#166fe5] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <i className="fa-solid fa-circle-notch fa-spin" aria-hidden="true" />
                    Publishing...
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-paper-plane" aria-hidden="true" />
                    Publish listing
                  </>
                )}
              </button>
            </div>
          </form>

          <aside className="lg:sticky lg:top-24">
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Preview</h2>
                  <p className="mt-1 text-sm text-gray-500">
                    See how your listing will appear.
                  </p>
                </div>
                <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                  Live
                </span>
              </div>

              <div className="mt-6 overflow-hidden rounded-2xl border border-gray-200 bg-white">
                <div className="flex aspect-[4/3] items-center justify-center bg-gray-100">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Product preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="text-center text-gray-400">
                      <i className="fa-regular fa-image text-5xl" aria-hidden="true" />
                      <p className="mt-3 text-sm">Your photo will appear here</p>
                    </div>
                  )}
                </div>

                <div className="p-5">
                  <p className="text-2xl font-bold tracking-tight text-gray-900">
                    {price ? `₱${Number(price).toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "₱0.00"}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold leading-snug text-gray-900">
                    {title || "Your listing title"}
                  </h3>
                  <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                    <i className="fa-solid fa-location-dot text-gray-400" aria-hidden="true" />
                    <span>{location || "Your location"}</span>
                  </p>

                  <div className="mt-5 space-y-4 border-t border-gray-100 pt-5">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                        Category
                      </p>
                      <p className="mt-1 text-sm font-medium text-gray-700">
                        {category || "No category selected"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                        Description
                      </p>
                      <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-gray-600">
                        {description || "Your description will appear here."}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 rounded-xl bg-blue-50 p-4">
                <div className="flex gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-[#1877f2]">
                    <i className="fa-solid fa-lightbulb" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-blue-950">Listing tip</p>
                    <p className="mt-1 text-sm leading-6 text-blue-900/80">
                      Clear photos, an honest price, and a detailed description help your item sell faster.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
