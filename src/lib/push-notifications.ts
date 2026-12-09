import * as webpush from "web-push";
import type { PushSubscription } from "web-push";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

type PushPayload = {
  title: string;
  body: string;
  url: string;
};

export async function notifyAdminDevices(payload: PushPayload) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const publicKey = process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT || "https://uxit-sensi.netlify.app";

  if (!url || !serviceKey || !publicKey || !privateKey) {
    console.error("Admin push notifications are not fully configured.");
    return;
  }

  try {
    webpush.setVapidDetails(subject, publicKey, privateKey);

    const db = createSupabaseClient(url, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data, error } = await db
      .from("admin_push_subscriptions")
      .select("id, subscription");

    if (error) {
      console.error("Could not load admin push subscriptions.");
      return;
    }

    const subscriptions = data ?? [];

    await Promise.allSettled(
      subscriptions.map(async (row) => {
        try {
          await webpush.sendNotification(
            row.subscription as PushSubscription,
            JSON.stringify(payload),
          );
        } catch (error) {
          const statusCode =
            typeof error === "object" &&
            error !== null &&
            "statusCode" in error
              ? (error as { statusCode?: number }).statusCode
              : undefined;

          if (statusCode === 404 || statusCode === 410) {
            await db
              .from("admin_push_subscriptions")
              .delete()
              .eq("id", row.id);
          } else {
            console.error("An admin push notification could not be delivered.");
          }
        }
      }),
    );
  } catch {
    console.error("Admin push notification service failed.");
  }
}
