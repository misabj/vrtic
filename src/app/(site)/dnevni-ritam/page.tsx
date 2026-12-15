import { Clock } from "lucide-react";
import { ContentPage } from "@/components/site/content-page";
import { Schedule } from "@/components/site/blocks";
import { pageMetadata } from "@/server/content/metadata";
import { getSchedule, getSettings } from "@/server/content/queries";

export function generateMetadata() {
  return pageMetadata("dnevni-ritam", "/dnevni-ritam");
}

export default async function Page() {
  const [schedule, { contact }] = await Promise.all([getSchedule(), getSettings()]);
  return (
    <ContentPage
      slug="dnevni-ritam"
      bodyFirst={false}
      aside={
        <div className="rounded-[2rem] bg-blossom p-6">
          <h2 className="flex items-center gap-2 text-2xl">
            <Clock aria-hidden className="size-6 text-cherry" /> Radno vreme
          </h2>
          <p className="mt-3 text-lg font-semibold">{contact.hours}</p>
          {contact.hoursNote && <p className="mt-2 text-pit-muted">{contact.hoursNote}</p>}
          {contact.callWindow && <p className="mt-4 border-t border-cherry-soft pt-4 text-pit-muted">{contact.callWindow}</p>}
        </div>
      }
    >
      <h2 className="mb-8 text-3xl">Okvirni dnevni raspored</h2>
      <Schedule items={schedule} />
    </ContentPage>
  );
}
