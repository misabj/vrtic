import { ContentPage, VisitAside } from "@/components/site/content-page";
import { pageMetadata } from "@/server/content/metadata";

export function generateMetadata() {
  return pageMetadata("subvencija", "/subvencija");
}

export default function Page() {
  return <ContentPage slug="subvencija" aside={<VisitAside />} />;
}
