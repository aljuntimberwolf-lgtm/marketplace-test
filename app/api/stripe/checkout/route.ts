
import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import stripe from "@/lib/stripe";
import { supabaseAdmin } from "@/lib/supabase/admin";

const PLATFORM_FEE_PERCENT = 10;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const listingId = String(body.listingId || "").trim();
    const buyerEmail = String(body.buyerEmail || "").trim().toLowerCase();

    if (!listingId) {
      return NextResponse.json(
        { error: "Missing listing ID." },
        { status: 400 }
      );
    }

    if (!buyerEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerEmail)) {
      return NextResponse.json(
        { error: "Please provide a valid buyer email." },
        { status: 400 }
      );
    }

    const configuredAppUrl = process.env.APP_URL;

    if (!configuredAppUrl) {
      throw new Error("Missing APP_URL environment variable.");
    }

    const appUrl = configuredAppUrl.replace(/\/+$/, "");

    // Get listing details.
    const { data: listing, error: listingError } = await supabaseAdmin
      .from("listings")
      .select("id, title, price, seller_email, status")
      .eq("id", listingId)
      .single();

    if (listingError || !listing) {
      return NextResponse.json(
        { error: "Listing not found." },
        { status: 404 }
      );
    }

    if (listing.status !== "available") {
      return NextResponse.json(
        { error: "This listing is no longer available." },
        { status: 400 }
      );
    }

    const sellerEmail = String(listing.seller_email || "")
      .trim()
      .toLowerCase();

    // Find seller's connected Stripe account.
    const { data: sellerAccount, error: sellerError } = await supabaseAdmin
      .from("seller_accounts")
      .select("stripe_account_id, charges_enabled, details_submitted")
      .eq("seller_email", sellerEmail)
      .maybeSingle();

    if (sellerError) throw sellerError;

    if (!sellerAccount?.stripe_account_id) {
      return NextResponse.json(
        { error: "Seller has not connected Stripe yet." },
        { status: 400 }
      );
    }

    if (!sellerAccount.details_submitted) {
      return NextResponse.json(
        { error: "Seller has not completed Stripe onboarding yet." },
        { status: 400 }
      );
    }

    // Verify the connected account directly with Stripe.
    const account = await stripe.accounts.retrieve(
      sellerAccount.stripe_account_id
    );

    if (!account.charges_enabled) {
      return NextResponse.json(
        { error: "Seller's Stripe account cannot accept payments yet." },
        { status: 400 }
      );
    }

    // Convert PHP amount into centavos.
    const amount = Math.round(Number(listing.price) * 100);

    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { error: "Invalid listing price." },
        { status: 400 }
      );
    }

    // Calculate the platform's 10% application fee.
    const platformFee = Math.round(
      amount * (PLATFORM_FEE_PERCENT / 100)
    );

    // Create a direct charge on the connected seller account.
    const session = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        customer_email: buyerEmail,

        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: "php",
              unit_amount: amount,
              product_data: {
                name: listing.title,
              },
            },
          },
        ],

        success_url: `${appUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}&listing_id=${listing.id}`,
        cancel_url: `${appUrl}/item/${listing.id}?checkout=cancel`,

        metadata: {
          listing_id: listing.id,
          buyer_email: buyerEmail,
          seller_email: sellerEmail,
        },

        payment_intent_data: {
          application_fee_amount: platformFee,

          metadata: {
            listing_id: listing.id,
            buyer_email: buyerEmail,
            seller_email: sellerEmail,
          },
        },
      },
      {
        stripeAccount: sellerAccount.stripe_account_id,
      }
    );

    if (!session.url) {
      throw new Error("Stripe did not return a checkout URL.");
    }

    // Save the pending order before sending the buyer to checkout.
    const { error: orderError } = await supabaseAdmin
      .from("orders")
      .insert({
        listing_id: listing.id,
        buyer_email: buyerEmail,
        seller_email: sellerEmail,
        stripe_account_id: sellerAccount.stripe_account_id,
        amount,
        platform_fee: platformFee,
        currency: "php",
        checkout_session_id: session.id,
        payment_status: "pending",
      });

    if (orderError) {
      console.error("Order insert error:", orderError);

      // Expire the session if the order could not be saved.
      try {
        await stripe.checkout.sessions.expire(
          session.id,
          {},
          { stripeAccount: sellerAccount.stripe_account_id }
        );
      } catch (expireError) {
        console.error("Checkout expiration error:", expireError);
      }

      throw new Error("Unable to save the order. Please try again.");
    }

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Stripe checkout error:", error);

    const message =
      error instanceof Stripe.errors.StripeError
        ? error.message
        : error instanceof Error
          ? error.message
          : "Unable to start checkout.";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
