import { ContentPage, VisitAside } from "@/components/site/content-page";
import { pageMetadata } from "@/server/content/metadata";

export function generateMetadata() {
  return pageMetadata("o-nama", "/o-nama");
}

export default function Page() {
  return <ContentPage slug="o-nama" aside={<VisitAside />} />;
}
