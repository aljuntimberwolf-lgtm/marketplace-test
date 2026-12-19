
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

    const { data: existingAccount, error: lookupError } =
      await supabaseAdmin
        .from("seller_accounts")
        .select("stripe_account_id")
        .eq("seller_email", email)
        .maybeSingle();

    if (lookupError) {
      throw lookupError;
    }

    let accountId = existingAccount?.stripe_account_id;

    if (!accountId) {
      const account = await stripe.accounts.create({
        type: "standard",
        email,
        metadata: {
          seller_email: email,
        },
      });

      accountId = account.id;

      const { error: insertError } = await supabaseAdmin
        .from("seller_accounts")
        .insert({
          seller_email: email,
          stripe_account_id: accountId,
        });

      if (insertError) {
        await stripe.accounts.del(accountId);
        throw insertError;
      }
    }

    const appUrl = process.env.APP_URL;

    if (!appUrl) {
      throw new Error("Missing APP_URL environment variable.");
    }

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
