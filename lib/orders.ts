import "server-only";

import stripe from "@/lib/stripe";
import { supabaseAdmin } from "@/lib/supabase/admin";

/**
 * Confirm a checkout session directly with Stripe and, if it is paid,
 * mark the order paid and the listing sold. This is a safety net for when
 * the webhook is delayed or not delivered (e.g. connected-account events).
 */
export async function syncPaidCheckout(sessionId: string) {
  try {
    const { data: order, error } = await supabaseAdmin
      .from("orders")
      .select("id, listing_id, stripe_account_id, payment_status")
      .eq("checkout_session_id", sessionId)
      .maybeSingle();

    if (error || !order || order.payment_status === "paid") {
      return;
    }

    const session = order.stripe_account_id
      ? await stripe.checkout.sessions.retrieve(
          sessionId,
          {},
          { stripeAccount: order.stripe_account_id }
        )
      : await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== "paid") {
      return;
    }

    const paymentIntentId =
      typeof session.payment_intent === "string"
        ? session.payment_intent
        : session.payment_intent?.id ?? null;

    const now = new Date().toISOString();

    const { error: orderError } = await supabaseAdmin
      .from("orders")
      .update({
        payment_status: "paid",
        payment_intent_id: paymentIntentId,
        updated_at: now,
      })
      .eq("id", order.id);

    if (orderError) {
      throw orderError;
    }

    const { error: listingError } = await supabaseAdmin
      .from("listings")
      .update({ status: "sold", updated_at: now })
      .eq("id", order.listing_id);

    if (listingError) {
      throw listingError;
    }
  } catch (error) {
    console.error("Checkout reconciliation failed:", error, { sessionId });
  }
}
