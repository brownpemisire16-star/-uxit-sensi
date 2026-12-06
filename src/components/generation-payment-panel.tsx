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

  useEffect(() => {
    onApprovedRef.current = onApproved;
  }, [onApproved]);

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

  const statusLabel: Record<string, string> = {
    awaiting_proof: "AWAITING PROOF",
    pending: "UNDER REVIEW",
    approved: "APPROVED",
    rejected: "PROOF REJECTED",
  };

  return (
    <section className="my-6 rounded-2xl border border-blue-500/40 bg-[#071426] p-4 text-white shadow-lg sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-extrabold text-white">
          Payment Instructions
        </h2>
        <span className="rounded-full border border-amber-400/50 bg-amber-400/10 px-3 py-1 text-[10px] font-extrabold tracking-wider text-amber-300">
          {statusLabel[status] ?? status.replaceAll("_", " ").toUpperCase()}
        </span>
      </div>

      <div className="mt-4 rounded-xl border border-blue-400/40 bg-[#0b2040] p-4">
        <p className="text-sm font-semibold text-white">
          Amount to pay per sensitivity generation
        </p>
        <p className="mt-2 text-3xl font-black tracking-wide text-white">
          ₦{request.amount.toLocaleString("en-NG")}
        </p>
      </div>

      <div className="mt-4 space-y-3 rounded-xl border border-white/15 bg-[#0b1b30] p-4">
        <div>
          <p className="text-xs font-semibold text-white/80">Bank name</p>
          <p className="mt-1 font-bold text-white">{request.bank}</p>
        </div>

        <div className="border-t border-white/10 pt-3">
          <p className="text-xs font-semibold text-white/80">Account name</p>
          <p className="mt-1 font-bold text-white">{request.accountName}</p>
        </div>

        <div className="border-t border-white/10 pt-3">
          <p className="text-xs font-semibold text-white/80">Account number</p>
          <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xl font-extrabold tracking-wider text-white">
              {request.accountNumber}
            </p>
            <button
              type="button"
              onClick={copyAccount}
              className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700"
            >
              Copy
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-white/15 bg-[#0b1b30] p-4">
        <h3 className="font-bold text-white">How to complete payment</h3>
        <p className="mt-2 text-sm leading-6 text-white">
          Transfer the exact amount to the account above. Then upload your
          payment receipt or screenshot below.
        </p>
        <p className="mt-3 text-sm leading-6 text-white">
          Your payment will be reviewed by the administrator. Once approved,
          your sensitivity settings will appear automatically.
        </p>

        {status !== "pending" && status !== "approved" && (
          <div className="mt-5 border-t border-white/10 pt-4">
            <label className="mb-2 block text-sm font-bold text-white">
              Upload payment screenshot
            </label>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) =>
                setReceipt(event.target.files?.[0] ?? null)
              }
              className="block w-full rounded-lg border border-white/20 bg-[#071426] p-3 text-sm text-white file:mr-3 file:rounded-md file:border-0 file:bg-blue-600 file:px-3 file:py-2 file:font-bold file:text-white"
            />
            <button
              type="button"
              onClick={uploadReceipt}
              disabled={!receipt || uploading}
              className="mt-3 w-full rounded-xl bg-blue-600 px-4 py-3 font-extrabold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {uploading ? "UPLOADING..." : "SUBMIT PAYMENT PROOF"}
            </button>
          </div>
        )}

        {status === "pending" && (
          <>
            <p className="mt-4 rounded-lg border border-amber-400/30 bg-amber-400/10 p-3 text-sm font-semibold text-white">
              Your proof has been submitted. This page will check for approval
              automatically.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <a
                href="https://wa.me/2349161249880?text=Hello%2C%20I%20have%20submitted%20my%20UXIT%20SENSI%20payment%20proof%20and%20need%20assistance."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-xl bg-[#087bff] px-4 py-3 text-sm font-extrabold text-white transition hover:bg-[#0564dc]"
              >
                Contact Owner on WhatsApp
              </a>

              <a
                href="tel:+2349014279449"
                className="inline-flex items-center justify-center rounded-xl border border-blue-400/50 bg-[#0b2040] px-4 py-3 text-sm font-extrabold text-white transition hover:bg-blue-900"
              >
                Call Owner
              </a>
            </div>
            <p className="mt-2 text-xs leading-5 text-white/70">
              Need help while waiting? Contact the owner directly.
            </p>
          </>
        )}

        {status === "rejected" && (
          <p className="mt-4 rounded-lg border border-red-400/30 bg-red-400/10 p-3 text-sm font-semibold text-white">
            The submitted proof was rejected. You can upload a new receipt.
          </p>
        )}

        {status === "approved" && (
          <p className="mt-4 rounded-lg border border-green-400/30 bg-green-400/10 p-3 text-sm font-bold text-white">
            Payment approved. Your sensitivity is being loaded.
          </p>
        )}

        {message && (
          <p className="mt-3 text-sm font-semibold text-white">{message}</p>
        )}
      </div>
    </section>
  );
}
