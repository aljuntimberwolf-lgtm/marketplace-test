
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type MessageSellerFormProps = {
  listingId: string;
  sellerEmail: string;
};

export default function MessageSellerForm({
  listingId,
  sellerEmail,
}: MessageSellerFormProps) {
  const [buyerEmail, setBuyerEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setSuccessMessage("");
    setErrorMessage("");

    const trimmedEmail = buyerEmail.trim();
    const trimmedMessage = message.trim();

    if (!trimmedEmail || !trimmedMessage) {
      setErrorMessage("Please enter your email and message.");
      return;
    }

    if (trimmedMessage.length > 2000) {
      setErrorMessage("Your message must not exceed 2,000 characters.");
      return;
    }

    try {
      setIsSubmitting(true);

      const supabase = createClient();

      const { error } = await supabase.from("messages").insert({
        listing_id: listingId,
        buyer_email: trimmedEmail,
        seller_email: sellerEmail,
        message: trimmedMessage,
      });

      if (error) {
        throw error;
      }

      setSuccessMessage(
        "Message sent successfully! The seller can now view your inquiry."
      );

      setBuyerEmail("");
      setMessage("");
    } catch (error) {
      console.error("Message submission error:", error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Failed to send your message. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="buyerEmail"
          className="mb-2 block text-sm font-semibold text-gray-700"
        >
          Your Email
        </label>

        <input
          id="buyerEmail"
          type="email"
          value={buyerEmail}
          onChange={(e) => setBuyerEmail(e.target.value)}
          placeholder="you@example.com"
          required
          maxLength={255}
          disabled={isSubmitting}
          className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
        />
      </div>

      <div>
        <label
          htmlFor="buyerMessage"
          className="mb-2 block text-sm font-semibold text-gray-700"
        >
          Your Message
        </label>

        <textarea
          id="buyerMessage"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Hi! Is this item still available?"
          rows={5}
          required
          maxLength={2000}
          disabled={isSubmitting}
          className="w-full resize-y rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
        />

        <p className="mt-1 text-right text-xs text-gray-400">
          {message.length}/2000 characters
        </p>
      </div>

      {successMessage && (
        <div
          role="status"
          className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700"
        >
          ✓ {successMessage}
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600"
        >
          {errorMessage}
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-xl bg-[#1877f2] px-5 py-3.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "Sending..." : "Send Message"}
      </button>

      <p className="text-center text-xs text-gray-400">
        Your inquiry will be saved in our marketplace database.
      </p>
    </form>
  );
}
