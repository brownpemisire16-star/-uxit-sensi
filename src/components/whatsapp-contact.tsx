const WHATSAPP_URL =
  "https://wa.me/2349161249880?text=Hello%2C%20I%20need%20help%20with%20UXIT%20SENSI.";

export default function WhatsAppContact() {
  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contact UXIT SENSI through WhatsApp"
      className="fixed bottom-5 right-4 z-50 inline-flex items-center gap-2 rounded-full border border-white/30 bg-[#087bff] px-4 py-3 text-sm font-extrabold text-white shadow-xl transition hover:bg-[#0564dc] focus:outline-none focus:ring-4 focus:ring-blue-300 sm:bottom-6 sm:right-6"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20l1.2-5.3A8.4 8.4 0 1 1 21 11.5Z" />
        <path d="M8.5 8.5c.5 2.5 2.5 4.5 5 5" />
      </svg>
      Contact us
    </a>
  );
}
