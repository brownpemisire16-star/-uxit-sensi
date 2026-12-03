import SectionPage from "@/components/section-page";

export default function Page() {
  return <SectionPage {...{"eyebrow":"Player community","title":"Learn from other players","description":"A place for players to share device-specific experiences and help improve recommendations.","primaryLabel":"Explore devices","primaryHref":"/devices","cards":[{"title":"Community settings","description":"Browse player-submitted sensitivity suggestions.","tag":"Planned"},{"title":"Submit your setup","description":"Share your phone model and gameplay preferences.","tag":"Planned"},{"title":"Feedback and reports","description":"Report incorrect device details or recommendations.","tag":"Planned"}],"note":"Community posting, accounts and moderation are not connected yet."}} />;
}
