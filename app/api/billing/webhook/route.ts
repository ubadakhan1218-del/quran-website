import crypto from "node:crypto";
import { db } from "@/lib/db";
import { getPlan } from "@/lib/plans";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function verify(payload: string, header: string | null, secret: string) {
  if (!header) return false;
  const parts = Object.fromEntries(
    header.split(",").map((p) => {
      const [k, v] = p.split("=");
      return [k.trim(), v];
    }),
  );
  const timestamp = parts["t"];
  const signature = parts["v1"];
  if (!timestamp || !signature) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${timestamp}.${payload}`)
    .digest("hex");
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
  } catch {
    return false;
  }
}

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!secret) return new Response("Webhook secret not configured", { status: 503 });

  const payload = await req.text();
  if (!verify(payload, req.headers.get("stripe-signature"), secret)) {
    return new Response("Invalid signature", { status: 400 });
  }

  const event = JSON.parse(payload);

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const userId = session?.metadata?.userId || session?.client_reference_id;
    const plan = getPlan(session?.metadata?.plan);
    if (userId) {
      await db.user.update({ where: { id: userId }, data: { plan: plan.key } }).catch(() => {});
      await db.payment
        .create({
          data: {
            userId,
            plan: plan.key,
            amount: Math.round((session.amount_total || 0) / 100),
            currency: session.currency || "usd",
            status: "paid",
            provider: "stripe",
            reference: session.subscription || session.id,
          },
        })
        .catch(() => {});
    }
  }

  if (event.type === "customer.subscription.deleted") {
    const subscription = event.data.object;
    await db.payment
      .findFirst({ where: { reference: subscription.id } })
      .then(async (payment) => {
        if (payment) {
          await db.user.update({ where: { id: payment.userId }, data: { plan: "FREE" } });
          await db.payment.update({ where: { id: payment.id }, data: { status: "cancelled" } });
        }
      })
      .catch(() => {});
  }

  return new Response("ok", { status: 200 });
}
