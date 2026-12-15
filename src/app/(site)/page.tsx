import Link from "next/link";
import { Check, Clock, MapPin, Phone } from "lucide-react";
import { Hero } from "@/components/site/hero";
import { GrowthPath } from "@/components/site/growth-path";
import { PostCard, Schedule, SectionHeading } from "@/components/site/blocks";
import { Picture } from "@/components/site/picture";
import { MessageForm } from "@/components/site/message-form";
import { telHref } from "@/lib/nav";
import {
  getAgeGroups,
  getHomeHero,
  getPage,
  getPosts,
  getRecentPhotos,
  getSchedule,
  getSettings,
} from "@/server/content/queries";

export default async function HomePage() {
  const [settings, heroImage, groups, schedule, posts, recentPhotos, space] = await Promise.all([
    getSettings(),
    getHomeHero(),
    getAgeGroups(),
    getSchedule(),
    getPosts(3),
    getRecentPhotos(7),
    getPage("vrtic-i-jasle"),
  ]);
  const { home, contact, site } = settings;
  const photos = recentPhotos.map((p) => p.image);

  return (
    <>
      <Hero
        title={home.heroTitle}
        text={home.heroText}
        image={heroImage}
        phone={contact.phones[0] ?? null}
        enrollmentOpen={site.enrollmentOpen}
      />

      {home.highlights.length > 0 && (
        <section aria-label="Zašto Mala višnja" className="border-y border-line bg-white">
          <ul className="container-page grid gap-x-8 gap-y-6 py-10 sm:grid-cols-2 lg:grid-cols-4">
            {home.highlights.map((h) => (
              <li key={h.title} className="flex gap-3">
                <Check aria-hidden className="mt-1 size-5 shrink-0 rounded-full bg-leaf p-0.5 text-white" strokeWidth={3} />
                <span>
                  <span className="block font-semibold">{h.title}</span>
                  <span className="block text-pit-muted">{h.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="container-page py-20 md:py-28" aria-labelledby="grupe">
        <SectionHeading
          id="grupe"
          title="Od cveta do zrele višnje"
          lead="Šest grupa, za svaki uzrast po jedna. Deca kod nas rastu od jasli do polaska u školu, uz iste vaspitače i drugare."
          action={{ href: "/program", label: "Pogledajte program" }}
        />
        <GrowthPath groups={groups} showSpots={site.enrollmentOpen} />
      </section>

      {space && (
        <section className="bg-danube" aria-labelledby="prostor">
          <div className="container-page grid items-center gap-10 py-20 md:py-24 lg:grid-cols-2 lg:gap-16">
            <div className="grid grid-cols-5 grid-rows-5 gap-3 sm:gap-4">
              {photos[0] && (
                <div className="col-span-3 row-span-5 overflow-hidden rounded-[2rem]">
                  <Picture image={space.image ?? photos[0]} sizes="(min-width: 1024px) 320px, 55vw" fill />
                </div>
              )}
              {photos[1] && (
                <div className="col-span-2 row-span-3 overflow-hidden rounded-[2rem]">
                  <Picture image={photos[1]} sizes="(min-width: 1024px) 220px, 38vw" fill />
                </div>
              )}
              {photos[2] && (
                <div className="col-span-2 row-span-2 overflow-hidden rounded-[2rem]">
                  <Picture image={photos[2]} sizes="(min-width: 1024px) 220px, 38vw" fill />
                </div>
              )}
            </div>
            <div>
              <h2 id="prostor" className="text-3xl sm:text-4xl">
                Vila sa dvorištem, na pet kilometara od centra
              </h2>
              <p className="mt-5 text-lg text-pit-muted">{space.lead}</p>
              <ul className="mt-6 space-y-3">
                {[
                  "Ograđena prostrana dvorišta sa voćkama i mnogo hlada",
                  "Svetle, klimatizovane sobe i sala za fizičko",
                  "Mirna i bezbedna ulica, sa parkingom",
                  "Pedijatar redovno posećuje vrtić",
                ].map((t) => (
                  <li key={t} className="flex gap-3">
                    <Check aria-hidden className="mt-1 size-5 shrink-0 text-leaf" strokeWidth={3} />
                    {t}
                  </li>
                ))}
              </ul>
              <Link href="/vrtic-i-jasle" className="btn btn-secondary mt-8">
                Više o prostoru
              </Link>
            </div>
          </div>
        </section>
      )}

      {schedule.length > 0 && (
        <section className="container-page grid gap-12 py-20 md:py-28 lg:grid-cols-[1fr_1.1fr] lg:gap-20" aria-labelledby="dan">
          <div>
            <h2 id="dan" className="text-3xl sm:text-4xl">
              Jedan dan u Maloj višnji
            </h2>
            <p className="mt-4 text-lg text-pit-muted">
              Vrtić radi od 7 do 18 časova, a vi birate kada ćete dovesti dete i kada ćete doći po njega. Četiri obroka se
              kuvaju u našoj kuhinji.
            </p>
            <dl className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl bg-blossom p-5">
                <dt className="flex items-center gap-2 font-semibold">
                  <Clock aria-hidden className="size-5 text-cherry" /> Radno vreme
                </dt>
                <dd className="mt-1 text-pit-muted">{contact.hours}</dd>
              </div>
              <div className="rounded-3xl bg-leaf-soft p-5">
                <dt className="flex items-center gap-2 font-semibold">
                  <MapPin aria-hidden className="size-5 text-leaf" /> Adresa
                </dt>
                <dd className="mt-1 text-pit-muted">
                  {contact.address}, {contact.addressNote}
                </dd>
              </div>
            </dl>
            <Link href="/dnevni-ritam" className="mt-8 inline-block font-semibold text-cherry-deep underline decoration-2 underline-offset-4">
              Ceo dnevni raspored i obroci
            </Link>
          </div>
          <Schedule items={schedule} />
        </section>
      )}

      {photos.length > 3 && (
        <section className="bg-white py-20 md:py-24" aria-labelledby="galerija">
          <div className="container-page">
            <SectionHeading
              id="galerija"
              title="Iz naše galerije"
              lead="Igra u dvorištu, priredbe, maskenbali i izleti."
              action={{ href: "/galerija", label: "Sve fotografije" }}
            />
            <div className="grid auto-rows-[9rem] grid-cols-2 gap-3 sm:auto-rows-[11rem] sm:grid-cols-4 sm:gap-4">
              {recentPhotos.slice(0, 5).map(({ image, albumSlug }, i) => (
                <Link
                  key={image.id}
                  href={`/galerija/${albumSlug}`}
                  aria-label={`Otvori album: ${image.alt || "fotografije"}`}
                  className={`group relative block overflow-hidden rounded-3xl focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-cherry ${i === 0 ? "col-span-2 row-span-2" : ""}`}
                >
                  <div className="relative h-full w-full transition-transform duration-500 group-hover:scale-[1.04]">
                    <Picture image={image} sizes={i === 0 ? "(min-width: 640px) 50vw, 92vw" : "(min-width: 640px) 25vw, 45vw"} fill />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {posts.length > 0 && (
        <section className="container-page py-20 md:py-28" aria-labelledby="vesti">
          <SectionHeading id="vesti" title="Vesti" action={{ href: "/vesti", label: "Sve vesti" }} />
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        </section>
      )}

      <section id="poseta" className="bg-cherry text-white" aria-labelledby="poseta-naslov">
        <div className="container-page grid gap-10 py-20 md:py-24 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
          <div>
            <h2 id="poseta-naslov" className="text-3xl text-white sm:text-4xl">
              Dođite da upoznate vrtić
            </h2>
            <p className="mt-4 text-lg text-white/85">
              Najbolje je da vrtić vidite uživo, sa detetom. Ostavite kontakt i javićemo vam se da dogovorimo termin, ili
              nas pozovite.
            </p>
            <ul className="mt-6 space-y-2">
              {contact.phones.map((phone) => (
                <li key={phone}>
                  <a href={telHref(phone)} className="inline-flex items-center gap-2 text-xl font-semibold hover:underline">
                    <Phone aria-hidden className="size-5" />
                    {phone}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[2rem] bg-paper p-6 text-pit sm:p-8">
            <MessageForm kind="poseta" submitLabel="Pošaljite zahtev za posetu" />
          </div>
        </div>
      </section>
    </>
  );
}
