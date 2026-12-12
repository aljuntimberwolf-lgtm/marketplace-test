
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
  const supabase = createClient();
  const router = useRouter();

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

      // 1. Upload image to Supabase Storage
      const fileExt = imageFile.name.split(".").pop();
      const fileName = `${crypto.randomUUID()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("listing-images")
        .upload(fileName, imageFile, {
          contentType: imageFile.type,
        });

      if (uploadError) throw uploadError;

      // 2. Get public image URL
      const { data: imageData } = supabase.storage
        .from("listing-images")
        .getPublicUrl(fileName);

      // 3. Save listing to database
      const { error: insertError } = await supabase
        .from("listings")
        .insert({
          title,
          description,
          price: Number(price),
          category,
          location: location || "Davao City",
          seller_email: sellerEmail,
          image_url: imageData.publicUrl,
        });

      if (insertError) throw insertError;

      alert("Your listing was published successfully!");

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
    <div className="min-h-screen bg-[#f5f6f8] text-gray-900">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-[68px] max-w-[1500px] items-center justify-between px-5 lg:px-8">
          <a href="/" className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1877f2] text-2xl font-bold text-white">
              F
            </span>
            <span className="text-xl font-bold tracking-tight">
              Marketplace
            </span>
          </a>

          <a
            href="/"
            className="rounded-full bg-gray-100 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-200"
          >
            ← Back to Marketplace
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-[1450px] px-4 py-8 sm:px-7 lg:px-10">
        <div className="mb-8">
          <p className="text-sm font-semibold text-[#1877f2]">
            SELL SOMETHING
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
            Create a listing
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Share something great with your community.
          </p>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Listing form */}
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7"
          >
            <div className="mb-6">
              <h2 className="text-xl font-bold">Listing details</h2>
              <p className="mt-1 text-sm text-gray-500">
                Provide accurate information about your item.
              </p>
            </div>

            {/* Photo upload */}
            <div className="mb-7">
              <label className="mb-2 block text-sm font-semibold">
                Photos <span className="text-red-500">*</span>
              </label>

              <label className="flex min-h-[190px] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 transition hover:border-blue-400 hover:bg-blue-50/40">
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Listing preview"
                    className="h-[250px] w-full object-contain"
                  />
                ) : (
                  <>
                    <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-3xl">
                      📷
                    </span>
                    <span className="font-semibold text-gray-800">
                      Add a photo
                    </span>
                    <span className="mt-1 text-xs text-gray-500">
                      Click to upload your product image
                    </span>
                  </>
                )}

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  required={!imageFile}
                />
              </label>
              <p className="mt-2 text-xs text-gray-400">
                Use a clear photo of the item you're selling.
              </p>
            </div>

            {/* Title */}
            <div className="mb-5">
              <label className="mb-2 block text-sm font-semibold">
                Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What are you selling?"
                maxLength={255}
                required
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* Price */}
            <div className="mb-5">
              <label className="mb-2 block text-sm font-semibold">
                Price (₱) <span className="text-red-500">*</span>
              </label>
              <div className="flex overflow-hidden rounded-xl border border-gray-300 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
                <span className="flex items-center border-r border-gray-200 bg-gray-50 px-4 text-sm font-semibold text-gray-500">
                  ₱
                </span>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0.00"
                  required
                  className="w-full px-4 py-3 text-sm outline-none"
                />
              </div>
            </div>

            {/* Category */}
            <div className="mb-5">
              <label className="mb-2 block text-sm font-semibold">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">Select a category</option>
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* Location */}
            <div className="mb-5">
              <label className="mb-2 block text-sm font-semibold">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Davao City"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* Seller email */}
            <div className="mb-5">
              <label className="mb-2 block text-sm font-semibold">
                Seller email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                value={sellerEmail}
                onChange={(e) => setSellerEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* Description */}
            <div className="mb-7">
              <label className="mb-2 block text-sm font-semibold">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the item, its condition, features, and other important details..."
                rows={5}
                required
                className="w-full resize-y rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
              <p className="mt-1 text-right text-xs text-gray-400">
                {description.length} characters
              </p>
            </div>

            {errorMessage && (
              <p className="mb-4 text-sm text-red-600">{errorMessage}</p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full rounded-xl bg-[#1877f2] px-5 py-3.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Publishing..." : "Publish listing"}
            </button>

            <p className="mt-3 text-center text-xs text-gray-400">
              Your listing will be available to marketplace visitors.
            </p>
          </form>

          {/* Live preview */}
          <aside className="lg:sticky lg:top-24">
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
              <h2 className="text-xl font-bold">Listing preview</h2>
              <p className="mt-1 text-sm text-gray-500">
                This is how your listing will look.
              </p>

              <div className="mt-6 overflow-hidden rounded-2xl border border-gray-200">
                <div className="flex aspect-[4/3] items-center justify-center bg-gray-100">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Product"
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="text-center">
                      <div className="text-6xl">📦</div>
                      <p className="mt-3 text-sm text-gray-400">
                        Product photo preview
                      </p>
                    </div>
                  )}
                </div>

                <div className="p-5">
                  <p className="text-2xl font-bold">
                    {price ? `₱${Number(price).toLocaleString("en-PH")}` : "₱0.00"}
                  </p>

                  <h3 className="mt-2 text-lg font-semibold">
                    {title || "Your product title"}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    {location || "Your location"}
                  </p>

                  <div className="mt-4 border-t border-gray-100 pt-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                      Category
                    </p>
                    <p className="mt-1 text-sm text-gray-700">
                      {category || "No category selected"}
                    </p>

                    <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-gray-400">
                      Description
                    </p>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-gray-600">
                      {description || "Your product description will appear here."}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 rounded-xl bg-blue-50 p-4">
                <p className="text-sm font-semibold text-blue-900">
                  💡 Listing tip
                </p>
                <p className="mt-1 text-xs leading-5 text-blue-800">
                  Use clear photos, an accurate price, and a detailed description
                  to help buyers understand your product.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
