import { ContentPage, VisitAside } from "@/components/site/content-page";
import { pageMetadata } from "@/server/content/metadata";

export function generateMetadata() {
  return pageMetadata("vrtic-i-jasle", "/vrtic-i-jasle");
}

export default function Page() {
  return <ContentPage slug="vrtic-i-jasle" aside={<VisitAside />} />;
}
