import { ContentPage, VisitAside } from "@/components/site/content-page";
import { pageMetadata } from "@/server/content/metadata";

export function generateMetadata() {
  return pageMetadata("polazak-u-vrtic", "/polazak-u-vrtic");
}

export default function Page() {
  return <ContentPage slug="polazak-u-vrtic" aside={<VisitAside />} />;
}
