import SectionPage from "@/components/section-page";

export default function Page() {
  return <SectionPage {...{"eyebrow":"Saved profiles","title":"Keep your favourite settings","description":"Your saved sensitivity profiles will be organised by device and gameplay setup.","primaryLabel":"Create a sensitivity profile","primaryHref":"/generator","cards":[{"title":"Saved sensitivities","description":"Keep generated settings for each device.","tag":"Planned"},{"title":"Compare profiles","description":"Compare values from different sessions.","tag":"Planned"},{"title":"Export and copy","description":"Copy or export a profile for your reference.","tag":"Planned"}],"note":"Saving is not active yet because accounts and persistent storage are not implemented."}} />;
}
