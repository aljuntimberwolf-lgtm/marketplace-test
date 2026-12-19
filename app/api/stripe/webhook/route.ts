
import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import stripe from "@/lib/stripe";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function POST(request: NextRequest) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.error("Missing STRIPE_WEBHOOK_SECRET.");
    return NextResponse.json(
      { error: "Webhook is not configured." },
      { status: 500 }
    );
  }

  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { error: "Missing Stripe signature." },
      { status: 400 }
    );
  }

  let event: Stripe.Event;

  try {
    const rawBody = await request.text();

    event = stripe.webhooks.constructEvent(
      rawBody,
      signature,
      webhookSecret
    );
  } catch (error) {
    console.error("Stripe webhook signature verification failed:", error);

    return NextResponse.json(
      { error: "Invalid webhook signature." },
      { status: 400 }
    );
  }

  try {
    // Record the event to prevent duplicate processing.
    const { error: insertError } = await supabaseAdmin
      .from("webhook_events")
      .insert({
        stripe_event_id: event.id,
        event_type: event.type,
      });

    if (insertError && insertError.code !== "23505") {
      throw insertError;
    }

    // If this event was already processed, acknowledge it.
    if (insertError?.code === "23505") {
      const { data: existingEvent, error: lookupError } =
        await supabaseAdmin
          .from("webhook_events")
          .select("processed")
          .eq("stripe_event_id", event.id)
          .single();

      if (lookupError) {
        throw lookupError;
      }

      if (existingEvent.processed) {
        return NextResponse.json({ received: true });
      }
    }

    switch (event.type) {
      case "account.updated": {
        const account = event.data.object as Stripe.Account;

        const isComplete =
          account.details_submitted &&
          account.charges_enabled &&
          account.payouts_enabled;

        const onboardingStatus = isComplete
          ? "complete"
          : account.requirements?.disabled_reason
            ? "restricted"
            : "in_progress";

        const { error } = await supabaseAdmin
          .from("seller_accounts")
          .update({
            details_submitted: account.details_submitted,
            charges_enabled: account.charges_enabled,
            payouts_enabled: account.payouts_enabled,
            onboarding_status: onboardingStatus,
            updated_at: new Date().toISOString(),
          })
          .eq("stripe_account_id", account.id);

        if (error) {
          throw error;
        }

        break;
      }

      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;

        // Only mark an order paid after Stripe confirms payment.
        if (session.payment_status !== "paid") {
          break;
        }

        const { data: order, error: orderLookupError } =
          await supabaseAdmin
            .from("orders")
            .select("id, listing_id")
            .eq("checkout_session_id", session.id)
            .maybeSingle();

        if (orderLookupError) {
          throw orderLookupError;
        }

        if (!order) {
          throw new Error(
            `No order found for checkout session ${session.id}.`
          );
        }

        const paymentIntentId =
          typeof session.payment_intent === "string"
            ? session.payment_intent
            : session.payment_intent?.id ?? null;

        const { error: updateOrderError } = await supabaseAdmin
          .from("orders")
          .update({
            payment_status: "paid",
            payment_intent_id: paymentIntentId,
            updated_at: new Date().toISOString(),
          })
          .eq("id", order.id);

        if (updateOrderError) {
          throw updateOrderError;
        }

        const { error: updateListingError } = await supabaseAdmin
          .from("listings")
          .update({
            status: "sold",
            updated_at: new Date().toISOString(),
          })
          .eq("id", order.listing_id);

        if (updateListingError) {
          throw updateListingError;
        }

        break;
      }

      default:
        console.log(`Unhandled Stripe event: ${event.type}`);
    }

    // Mark the event as successfully processed.
    const { error: processedError } = await supabaseAdmin
      .from("webhook_events")
      .update({
        processed: true,
        processed_at: new Date().toISOString(),
      })
      .eq("stripe_event_id", event.id);

    if (processedError) {
      throw processedError;
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Stripe webhook processing error:", error);

    return NextResponse.json(
      { error: "Webhook processing failed." },
      { status: 500 }
    );
  }
}
