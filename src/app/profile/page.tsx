import SectionPage from "@/components/section-page";

export default function Page() {
  return <SectionPage {...{"eyebrow":"Your account","title":"Your UXIT SENSI profile","description":"A personal space for your preferred device, gameplay settings and sensitivity history.","primaryLabel":"Go to generator","primaryHref":"/generator","cards":[{"title":"Personal details","description":"Manage your account after secure sign-in is implemented.","tag":"Planned"},{"title":"My gaming setup","description":"Keep your phone, gyro preference, finger count and play style together.","tag":"Planned"},{"title":"Generation history","description":"Review previous recommendations and settings you tried.","tag":"Planned"}],"note":"Profile and authentication are not connected yet. Do not enter passwords on this placeholder page."}} />;
}
