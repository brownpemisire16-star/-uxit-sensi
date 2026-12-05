"use client";

import { useEffect, useRef, useState } from "react";

export type GenerationPaymentRequest = {
  token: string;
  amount: number;
  bank: string;
  accountName: string;
  accountNumber: string;
};

type ApprovedResult = {
  general: number;
  redDot: number;
  scope2x: number;
  scope4x: number;
  sniper: number;
  freeLook: number;
  origin: "database" | "experimental";
  profileType: "tested" | "experimental" | null;
  note: string;
};

export default function GenerationPaymentPanel({
  request,
  onApproved,
}: {
  request: GenerationPaymentRequest;
  onApproved: (result: ApprovedResult) => void;
}) {
  const [status, setStatus] = useState("awaiting_proof");
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [receipt, setReceipt] = useState<File | null>(null);
  const onApprovedRef = useRef(onApproved);
  onApprovedRef.current = onApproved;

  useEffect(() => {
    let active = true;

    async function checkStatus() {
      try {
        const response = await fetch(
          `/api/generation-payments?token=${encodeURIComponent(request.token)}`,
          { cache: "no-store" }
        );
        const data = await response.json();

        if (!active || !response.ok) return;

        const payment = data.payment ?? data;
        if (payment.status) setStatus(payment.status);

        if (payment.status === "approved" && payment.result) {
          onApprovedRef.current(payment.result as ApprovedResult);
        }
      } catch {
        if (active) setMessage("Could not check payment status. Retrying...");
      }
    }

    checkStatus();
    const timer = window.setInterval(checkStatus, 4000);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [request.token]);

  async function uploadReceipt() {
    if (!receipt || uploading) return;

    setUploading(true);
    setMessage("");

    try {
      const body = new FormData();
      body.append("token", request.token);
      body.append("receipt", receipt);

      const response = await fetch("/api/generation-payments/receipt", {
        method: "POST",
        body,
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Receipt upload failed.");
      }

      setStatus("pending");
      setMessage("Proof submitted. Waiting for admin approval.");
      setReceipt(null);
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Receipt upload failed."
      );
    } finally {
      setUploading(false);
    }
  }

  async function copyAccount() {
    try {
      await navigator.clipboard.writeText(request.accountNumber);
      setMessage("Account number copied.");
    } catch {
      setMessage("Please copy the account number manually.");
    }
  }

  return (
    <section className="my-6 rounded-2xl border border-blue-500/30 bg-blue-50 p-4 text-slate-900">
      <h2 className="text-lg font-bold">Payment required</h2>
      <p className="mt-1 text-sm text-slate-600">
        Transfer the exact amount below, then upload your payment receipt.
        Your sensitivity will appear after admin approval.
      </p>

      <div className="mt-4 rounded-xl border border-blue-200 bg-white p-4">
        <p className="text-sm text-slate-500">Amount to pay</p>
        <p className="text-2xl font-extrabold">
          ₦{request.amount.toLocaleString("en-NG")}
        </p>

        <div className="mt-4 grid gap-3 text-sm">
          <div>
            <p className="text-slate-500">Bank</p>
            <p className="font-semibold">{request.bank}</p>
          </div>
          <div>
            <p className="text-slate-500">Account name</p>
            <p className="font-semibold">{request.accountName}</p>
          </div>
          <div>
            <p className="text-slate-500">Account number</p>
            <div className="flex items-center gap-3">
              <p className="text-lg font-bold tracking-wider">
                {request.accountNumber}
              </p>
              <button
                type="button"
                onClick={copyAccount}
                className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white"
              >
                Copy
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-xl bg-white p-4">
        <p className="font-semibold">Payment status</p>
        <p className="mt-1 text-sm capitalize text-blue-700">
          {status.replaceAll("_", " ")}
        </p>

        {status !== "pending" && status !== "approved" && (
          <div className="mt-4">
            <label className="mb-2 block text-sm font-semibold">
              Upload payment screenshot
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) =>
                setReceipt(event.target.files?.[0] ?? null)
              }
              className="block w-full text-sm"
            />
            <button
              type="button"
              onClick={uploadReceipt}
              disabled={!receipt || uploading}
              className="mt-3 w-full rounded-xl bg-blue-600 px-4 py-3 font-bold text-white disabled:opacity-50"
            >
              {uploading ? "UPLOADING..." : "SUBMIT PAYMENT PROOF"}
            </button>
          </div>
        )}

        {status === "pending" && (
          <p className="mt-3 text-sm text-slate-600">
            Your proof has been submitted. This page will check for approval
            automatically.
          </p>
        )}

        {status === "rejected" && (
          <p className="mt-3 text-sm text-red-600">
            The submitted proof was rejected. You can upload a new receipt.
          </p>
        )}

        {status === "approved" && (
          <p className="mt-3 font-semibold text-green-700">
            Payment approved. Your sensitivity is being loaded.
          </p>
        )}

        {message && (
          <p className="mt-3 text-sm text-slate-600">{message}</p>
        )}
      </div>
    </section>
  );
}
