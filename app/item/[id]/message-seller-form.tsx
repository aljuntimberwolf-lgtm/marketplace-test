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

      if (error) throw error;

      setSuccessMessage("Your message was sent. The seller can review your inquiry.");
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
          className="mb-2 block text-sm font-semibold text-gray-800"
        >
          Your email
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
            <i className="fa-solid fa-envelope" aria-hidden="true" />
          </span>
          <input
            id="buyerEmail"
            type="email"
            value={buyerEmail}
            onChange={(e) => setBuyerEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            inputMode="email"
            required
            maxLength={255}
            disabled={isSubmitting}
            className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-11 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#1877f2] focus:ring-4 focus:ring-blue-50 disabled:bg-gray-100"
          />
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between gap-3">
          <label
            htmlFor="buyerMessage"
            className="block text-sm font-semibold text-gray-800"
          >
            Message
          </label>
          <span className="text-xs text-gray-400">{message.length}/2000</span>
        </div>
        <textarea
          id="buyerMessage"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Hi! Is this still available? I'd like to know more."
          rows={5}
          required
          maxLength={2000}
          disabled={isSubmitting}
          className="w-full resize-y rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm leading-6 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#1877f2] focus:ring-4 focus:ring-blue-50 disabled:bg-gray-100"
        />
      </div>

      {successMessage && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
        >
          <i className="fa-solid fa-circle-check mt-0.5" aria-hidden="true" />
          <span>{successMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <i className="fa-solid fa-circle-exclamation mt-0.5" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1877f2] px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#166fe5] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? (
          <>
            <i className="fa-solid fa-circle-notch fa-spin" aria-hidden="true" />
            Sending...
          </>
        ) : (
          <>
            <i className="fa-solid fa-paper-plane" aria-hidden="true" />
            Send message
          </>
        )}
      </button>

      <p className="text-center text-xs leading-5 text-gray-400">
        Your message is saved securely for this listing.
      </p>
    </form>
  );
}
