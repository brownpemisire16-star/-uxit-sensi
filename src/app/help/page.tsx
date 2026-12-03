import SectionPage from "@/components/section-page";

export default function Page() {
  return <SectionPage {...{"eyebrow":"Support centre","title":"Help with UXIT SENSI","description":"Learn how device search, sensitivity recommendations and evidence labels will work.","primaryLabel":"Start generating","primaryHref":"/generator","cards":[{"title":"How the generator works","description":"Choose your device and gameplay preferences.","href":"/generator"},{"title":"Device not listed?","description":"Learn about our expanding global device catalogue.","href":"/devices"},{"title":"Understanding evidence","description":"Learn the difference between tested, community and generated settings.","href":"/research"},{"title":"Contact and feedback","description":"A working support form will be added later.","tag":"Planned"}],"note":"This is the first help-page structure. A complete FAQ and contact form are still to be added."}} />;
}
