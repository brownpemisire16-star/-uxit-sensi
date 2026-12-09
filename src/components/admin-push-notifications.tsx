"use client";

import { useState } from "react";

function decodeVapidKey(value: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (value.length % 4)) % 4);
  const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  const output = new Uint8Array(raw.length);

  for (let i = 0; i < raw.length; i++) {
    output[i] = raw.charCodeAt(i);
  }

  return output;
}

export default function AdminPushNotifications() {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function enableNotifications() {
    if (busy) return;

    setBusy(true);
    setMessage("");

    try {
      if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
        throw new Error("This browser does not support web push notifications.");
      }

      const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
      const isInstalled =
        window.matchMedia("(display-mode: standalone)").matches ||
        (navigator as Navigator & { standalone?: boolean }).standalone === true;

      if (isIOS && !isInstalled) {
        throw new Error(
          "On iPhone or iPad, first use Share → Add to Home Screen, open the installed UXIT SENSI app, then enable notifications here.",
        );
      }

      if (!("Notification" in window)) {
        throw new Error("Notifications are not available in this browser.");
      }

      const permission = await Notification.requestPermission();

      if (permission !== "granted") {
        throw new Error("Notification permission was not granted.");
      }

      const keyResponse = await fetch("/api/admin/push-public-key", {
        cache: "no-store",
      });
      const keyData = await keyResponse.json();

      if (!keyResponse.ok || !keyData.publicKey) {
        throw new Error(keyData.error || "Could not load notification settings.");
      }

      const registration = await navigator.serviceWorker.register("/sw.js", {
        scope: "/",
      });

      await navigator.serviceWorker.ready;

      let subscription = await registration.pushManager.getSubscription();

      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: decodeVapidKey(keyData.publicKey),
        });
      }

      const saveResponse = await fetch("/api/admin/push-subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(subscription.toJSON()),
      });

      const saveData = await saveResponse.json();

      if (!saveResponse.ok) {
        throw new Error(saveData.error || "Could not register this device.");
      }

      setMessage("Notifications enabled on this device.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not enable notifications.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function disableNotifications() {
    if (busy) return;

    setBusy(true);
    setMessage("");

    try {
      const registration = await navigator.serviceWorker.getRegistration("/");
      const subscription = await registration?.pushManager.getSubscription();

      if (subscription) {
        const response = await fetch("/api/admin/push-subscription", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: subscription.endpoint }),
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Could not remove this device.");
        }

        await subscription.unsubscribe();
      }

      setMessage("Notifications disabled on this device.");
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Could not disable notifications.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-5 rounded-2xl border border-[#29414b] bg-[#111d25] p-5 shadow-sm">
      <p className="text-xs font-black uppercase tracking-widest text-[#20d9e8]">
        Payment alerts
      </p>
      <h2 className="mt-2 text-xl font-black">Phone notifications</h2>
      <p className="mt-2 text-sm leading-6 text-[#a8bbc2]">
        Get an alert when a player submits payment proof. Enable notifications
        separately on each phone or browser you want to receive alerts on.
      </p>

      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={enableNotifications}
          disabled={busy}
          className="rounded-xl bg-[#20d9e8] px-4 py-3 text-sm font-bold text-[#080d12] disabled:opacity-50"
        >
          {busy ? "Please wait..." : "Enable notifications"}
        </button>

        <button
          type="button"
          onClick={disableNotifications}
          disabled={busy}
          className="rounded-xl border border-[#29414b] px-4 py-3 text-sm font-bold text-[#edf7fa] disabled:opacity-50"
        >
          Disable on this device
        </button>
      </div>

      {message && (
        <p role="status" className="mt-3 text-sm leading-6 text-[#a8bbc2]">
          {message}
        </p>
      )}
    </section>
  );
}
