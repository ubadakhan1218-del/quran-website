import { currentUser, readJson, json, badRequest } from "@/lib/auth";
import { db } from "@/lib/db";
import { getPlan, PLANS } from "@/lib/plans";
import { originOf } from "@/lib/google";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const stripeKey = () => process.env.STRIPE_SECRET_KEY?.trim() || "";

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return json({ error: "Unauthorized" }, 401);

  const { plan } = await readJson<{ plan?: string }>(req);
  const target = getPlan(plan);
  if (target.key === "FREE") {
    await db.user.update({ where: { id: user.id }, data: { plan: "FREE" } });
    return json({ ok: true, plan: "FREE" });
  }

  if (!stripeKey()) {
    return json(
      {
        error:
          "Payments aren't connected yet. Add STRIPE_SECRET_KEY in Secrets and checkout goes live — every plan here is already wired for it.",
        code: "BILLING_NOT_CONFIGURED",
      },
      503,
    );
  }

  const origin = originOf(req);
  const form = new URLSearchParams();
  form.set("mode", "subscription");
  form.set("success_url", `${origin}/pricing?status=success&plan=${target.key}`);
  form.set("cancel_url", `${origin}/pricing?status=cancelled`);
  form.set("client_reference_id", user.id);
  form.set("metadata[userId]", user.id);
  form.set("metadata[plan]", target.key);
  form.set("line_items[0][quantity]", "1");
  form.set("line_items[0][price_data][currency]", "usd");
  form.set("line_items[0][price_data][unit_amount]", String(target.price * 100));
  form.set("line_items[0][price_data][recurring][interval]", "month");
  form.set("line_items[0][price_data][product_data][name]", `Nexus AI ${target.name}`);
  form.set(
    "line_items[0][price_data][product_data][description]",
    PLANS[target.key].features.slice(0, 2).join(" · "),
  );
  form.set("customer_email", user.email);

  const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${stripeKey()}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: form,
  });

  const data = await res.json();
  if (!res.ok) {
    return json(
      { error: data?.error?.message || "Stripe could not create a checkout session." },
      502,
    );
  }
  if (!data?.url) return badRequest("Stripe returned no checkout URL.", 502);
  return json({ url: data.url });
}
