"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CustomerAccessGate() {
  const router = useRouter();
  const [licenceKey, setLicenceKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function activate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/customer-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ licenceKey }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Access could not be activated.");
      }

      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not verify your code."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-[#080d12] px-4 py-12 text-[#edf7fa]">
      <section className="w-full max-w-md rounded-3xl border border-[#1b3540] bg-[#111d25] p-7 shadow-xl sm:p-9">
        <p className="mb-3 text-center text-xs font-black uppercase tracking-[0.25em] text-[#20d9e8]">
          UXIT SENSI
        </p>

        <h1 className="text-center text-2xl font-black">
          Customer Access
        </h1>

        <p className="mt-3 text-center text-sm leading-6 text-[#a9bec5]">
          Enter the private access code provided by the UXIT SENSI owner.
        </p>

        <form onSubmit={activate} className="mt-7 space-y-4">
          <label className="block text-sm font-semibold">
            Your access code
          </label>

          <input
            required
            autoComplete="off"
            spellCheck={false}
            value={licenceKey}
            onChange={(event) => setLicenceKey(event.target.value.toUpperCase())}
            placeholder="UXIT-..."
            className="w-full rounded-xl border border-[#29434d] bg-[#080d12] px-4 py-4 text-sm text-white outline-none focus:border-[#20d9e8]"
          />

          {error && (
            <p role="alert" className="text-sm text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !licenceKey.trim()}
            className="w-full rounded-xl bg-[#20d9e8] px-5 py-4 font-black text-[#080d12] transition hover:bg-[#08aebe] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Verifying access..." : "Activate Access"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs leading-5 text-[#8299a2]">
          Access codes are issued and managed only by the UXIT SENSI owner.
          Contact the owner if you need access or renewal.
        </p>
      </section>
    </main>
  );
}
