import Link from "next/link";
import type { ReactNode } from "react";
import { Picture } from "./picture";
import { formatDate } from "@/lib/format";
import type { MediaImage } from "@/lib/media";
import type { PostSummary } from "@/server/content/queries";

export function SectionHeading({
  title,
  lead,
  action,
  id,
}: {
  title: string;
  lead?: string;
  action?: { href: string; label: string };
  id?: string;
}) {
  return (
    <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <h2 id={id} className="text-3xl sm:text-4xl">
          {title}
        </h2>
        {lead && <p className="mt-3 text-lg text-pit-muted">{lead}</p>}
      </div>
      {action && (
        <Link
          href={action.href}
          className="shrink-0 font-semibold text-cherry-deep underline decoration-2 underline-offset-4 hover:decoration-cherry"
        >
          {action.label}
        </Link>
      )}
    </div>
  );
}

/** Header for inner pages: title, lead and an optional photo. */
export function PageHeader({
  title,
  lead,
  image,
  children,
}: {
  title: string;
  lead?: string;
  image?: MediaImage | null;
  children?: ReactNode;
}) {
  return (
    <section className="bg-blossom/60">
      <div
        className={`container-page grid items-center gap-8 py-12 md:py-16 ${image ? "lg:grid-cols-[1.2fr_1fr] lg:gap-14" : ""}`}
      >
        <div className="max-w-3xl">
          <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem]">{title}</h1>
          {lead && <p className="mt-5 text-lg text-pit-muted sm:text-xl">{lead}</p>}
          {children}
        </div>
        {image && (
          <div className="aspect-[4/3] overflow-hidden rounded-[var(--radius-blob)]">
            <Picture image={image} sizes="(min-width: 1024px) 480px, 92vw" fill priority />
          </div>
        )}
      </div>
    </section>
  );
}

export function RichText({ html, className = "" }: { html: string; className?: string }) {
  if (!html) return null;
  // Content is sanitized with an allow-list when it is saved in the admin panel.
  return <div className={`prose-mv ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}

export function PostCard({ post, headingLevel = "h3" }: { post: PostSummary; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <article className="group relative flex flex-col">
      <div className="aspect-[3/2] overflow-hidden rounded-3xl bg-blossom">
        {post.cover && (
          <Picture
            image={post.cover}
            sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 92vw"
            fill
            className="transition-transform duration-500 group-hover:scale-[1.03]"
          />
        )}
      </div>
      <p className="mt-4 text-sm text-pit-muted">
        <time dateTime={post.publishedAt?.toISOString()}>{formatDate(post.publishedAt)}</time>
      </p>
      <Heading className="mt-1 text-xl">
        <Link href={`/vesti/${post.slug}`} className="after:absolute after:inset-0 group-hover:text-cherry-deep">
          {post.title}
        </Link>
      </Heading>
      {post.excerpt && <p className="mt-2 text-pit-muted">{post.excerpt}</p>}
    </article>
  );
}

export function Schedule({ items }: { items: { id: number; time: string; title: string; note: string }[] }) {
  return (
    <ol className="relative border-l-2 border-dashed border-cherry-soft pl-0">
      {items.map((item) => (
        <li key={item.id} className="relative grid grid-cols-[4.5rem_1fr] gap-4 pb-5 pl-6 last:pb-0">
          <span className="absolute top-1.5 -left-[0.45rem] size-3 rounded-full bg-cherry ring-4 ring-paper" aria-hidden />
          <time className="font-display text-lg font-bold text-cherry-deep">{item.time}</time>
          <span>
            <span className="block font-semibold">{item.title}</span>
            {item.note && <span className="block text-pit-muted">{item.note}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}
