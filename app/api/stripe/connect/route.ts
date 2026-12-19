
import { NextRequest, NextResponse } from "next/server";
import stripe from "@/lib/stripe";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid seller email." },
        { status: 400 }
      );
    }

    const configuredAppUrl = process.env.APP_URL;

    if (!configuredAppUrl) {
      throw new Error("Missing APP_URL environment variable.");
    }

    const appUrl = configuredAppUrl.replace(/\/+$/, "");

    // Check whether this seller already has a connected account.
    const { data: existingAccount, error: lookupError } =
      await supabaseAdmin
        .from("seller_accounts")
        .select("id, stripe_account_id")
        .eq("seller_email", email)
        .maybeSingle();

    if (lookupError) {
      throw lookupError;
    }

    let accountId = existingAccount?.stripe_account_id;

    // Create a Stripe account if one does not exist.
    if (!accountId) {
      const account = await stripe.accounts.create({
        type: "standard",
        email,
        metadata: {
          seller_email: email,
        },
      });

      accountId = account.id;

      // Save the connected account ID in Supabase.
      const { error: saveError } = existingAccount
        ? await supabaseAdmin
            .from("seller_accounts")
            .update({
              stripe_account_id: accountId,
              updated_at: new Date().toISOString(),
            })
            .eq("id", existingAccount.id)
        : await supabaseAdmin
            .from("seller_accounts")
            .insert({
              seller_email: email,
              stripe_account_id: accountId,
            });

      if (saveError) {
        // Clean up the newly created Stripe account if saving fails.
        try {
          await stripe.accounts.del(accountId);
        } catch (cleanupError) {
          console.error(
            "Stripe account cleanup error:",
            cleanupError
          );
        }

        throw saveError;
      }
    }

    // Generate Stripe-hosted onboarding link.
    const accountLink = await stripe.accountLinks.create({
      account: accountId,
      refresh_url: `${appUrl}/connect/refresh`,
      return_url: `${appUrl}/connect/return`,
      type: "account_onboarding",
    });

    return NextResponse.json({
      url: accountLink.url,
    });
  } catch (error) {
    console.error("Stripe Connect onboarding error:", error);

    return NextResponse.json(
      { error: "Unable to start Stripe onboarding." },
      { status: 500 }
    );
  }
}
