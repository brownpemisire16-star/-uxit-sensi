"use client";

import { useCallback, useEffect, useState } from "react";

type Payment = {
  id: string;
  deviceName?: string;
  amount?: number;
  status?: string;
  createdAt?: string;
  receiptUrl?: string;
  reviewNote?: string;
};

export default function AdminGenerationPayments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  const loadPayments = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/generation-payments", {
        cache: "no-store",
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not load payment requests.");
      }

      const rows = Array.isArray(data.payments)
        ? data.payments
        : Array.isArray(data.requests)
          ? data.requests
          : [];

      setPayments(rows);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load payment requests."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  async function review(id: string, status: "approved" | "rejected") {
    if (busy) return;

    setBusy(id);
    setError("");

    try {
      const response = await fetch("/api/admin/generation-payments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status, note: note }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not review this payment.");
      }

      setNote("");
      await loadPayments();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Review failed.");
    } finally {
      setBusy("");
    }
  }

  return (
    <section className="my-8 rounded-2xl border border-blue-500/30 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Generation payments</h2>
          <p className="text-sm opacity-70">
            Review receipts and approve or reject sensitivity requests.
          </p>
        </div>
        <button
          type="button"
          onClick={loadPayments}
          className="rounded-lg border px-4 py-2 text-sm font-semibold"
        >
          Refresh
        </button>
      </div>

      {error && (
        <p className="my-3 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="py-5 text-sm">Loading payment requests...</p>
      ) : payments.length === 0 ? (
        <p className="py-5 text-sm opacity-70">No payment requests yet.</p>
      ) : (
        <div className="mt-4 space-y-4">
          {payments.map((payment) => {
            const proof =
              payment.receiptUrl;

            return (
              <article
                key={payment.id}
                className="rounded-xl border p-4"
              >
                <div className="flex flex-wrap justify-between gap-2">
                  <div>
                    <h3 className="font-bold">
                      {payment.deviceName || "Device not supplied"}
                    </h3>
                    <p className="text-sm opacity-70">
                      ₦{(payment.amount || 0).toLocaleString("en-NG")}
                    </p>
                  </div>
                  <span className="text-sm font-semibold capitalize">
                    {(payment.status || "unknown").replaceAll("_", " ")}
                  </span>
                </div>

                {payment.createdAt && (
                  <p className="mt-2 text-xs opacity-60">
                    {new Date(payment.createdAt).toLocaleString()}
                  </p>
                )}

                {proof ? (
                  <a
                    href={proof}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-block font-semibold text-blue-600 underline"
                  >
                    View payment proof
                  </a>
                ) : (
                  <p className="mt-3 text-sm opacity-60">
                    No receipt uploaded yet.
                  </p>
                )}

                {payment.status === "pending" && (
                  <div className="mt-4 space-y-3">
                    <input
                      value={note}
                      onChange={(event) => setNote(event.target.value)}
                      placeholder="Optional review note"
                      className="w-full rounded-lg border bg-transparent px-3 py-2 text-sm"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={Boolean(busy)}
                        onClick={() => review(payment.id, "approved")}
                        className="rounded-lg bg-green-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
                      >
                        {busy === payment.id ? "PROCESSING..." : "APPROVE"}
                      </button>
                      <button
                        type="button"
                        disabled={Boolean(busy)}
                        onClick={() => review(payment.id, "rejected")}
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-50"
                      >
                        REJECT
                      </button>
                    </div>
                  </div>
                )}

                {payment.reviewNote && (
                  <p className="mt-3 text-sm opacity-70">
                    Review note: {payment.reviewNote}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
