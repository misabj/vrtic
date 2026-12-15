import { sqliteTable, text, integer, index, uniqueIndex } from "drizzle-orm/sqlite-core";

const timestamps = {
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
};

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  role: text("role", { enum: ["admin", "editor"] }).notNull(),
  lastLoginAt: integer("last_login_at", { mode: "timestamp_ms" }),
  ...timestamps,
});

export const sessions = sqliteTable(
  "sessions",
  {
    id: text("id").primaryKey(), // sha256 of the cookie token
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: integer("expires_at", { mode: "timestamp_ms" }).notNull(),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(), // JSON
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
});

export const media = sqliteTable("media", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  fileKey: text("file_key").notNull().unique(),
  originalName: text("original_name").notNull(),
  width: integer("width").notNull(),
  height: integer("height").notNull(),
  variants: text("variants").notNull(), // JSON number[] of generated widths
  placeholder: text("placeholder").notNull(), // tiny base64 webp data URI
  alt: text("alt").notNull().default(""),
  bytes: integer("bytes").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
});

export const pages = sqliteTable("pages", {
  slug: text("slug").primaryKey(),
  title: text("title").notNull(),
  lead: text("lead").notNull().default(""),
  bodyHtml: text("body_html").notNull().default(""),
  seoTitle: text("seo_title").notNull().default(""),
  seoDescription: text("seo_description").notNull().default(""),
  imageId: integer("image_id").references(() => media.id, { onDelete: "set null" }),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" }).notNull(),
});

export const ageGroups = sqliteTable("age_groups", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  ageLabel: text("age_label").notNull(),
  summary: text("summary").notNull().default(""),
  bodyHtml: text("body_html").notNull().default(""),
  capacity: integer("capacity"),
  freeSpots: integer("free_spots").notNull().default(0),
  imageId: integer("image_id").references(() => media.id, { onDelete: "set null" }),
  sort: integer("sort").notNull().default(0),
  ...timestamps,
});

export const teamMembers = sqliteTable("team_members", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  role: text("role").notNull(),
  bio: text("bio").notNull().default(""),
  photoId: integer("photo_id").references(() => media.id, { onDelete: "set null" }),
  visible: integer("visible", { mode: "boolean" }).notNull().default(true),
  sort: integer("sort").notNull().default(0),
  ...timestamps,
});

export const pricePlans = sqliteTable("price_plans", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  audience: text("audience").notNull().default(""),
  price: integer("price").notNull(),
  period: text("period").notNull().default("mesečno"),
  features: text("features").notNull().default("[]"), // JSON string[]
  highlighted: integer("highlighted", { mode: "boolean" }).notNull().default(false),
  sort: integer("sort").notNull().default(0),
  ...timestamps,
});

export const scheduleItems = sqliteTable("schedule_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  time: text("time").notNull(),
  title: text("title").notNull(),
  note: text("note").notNull().default(""),
  sort: integer("sort").notNull().default(0),
});

export const posts = sqliteTable(
  "posts",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    excerpt: text("excerpt").notNull().default(""),
    bodyHtml: text("body_html").notNull().default(""),
    coverId: integer("cover_id").references(() => media.id, { onDelete: "set null" }),
    published: integer("published", { mode: "boolean" }).notNull().default(false),
    publishedAt: integer("published_at", { mode: "timestamp_ms" }),
    ...timestamps,
  },
  (t) => [index("posts_published_idx").on(t.published, t.publishedAt)],
);

export const albums = sqliteTable(
  "albums",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    coverId: integer("cover_id").references(() => media.id, { onDelete: "set null" }),
    published: integer("published", { mode: "boolean" }).notNull().default(true),
    eventDate: text("event_date"), // YYYY-MM-DD
    sort: integer("sort").notNull().default(0),
    ...timestamps,
  },
  (t) => [index("albums_published_idx").on(t.published, t.sort)],
);

export const albumPhotos = sqliteTable(
  "album_photos",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    albumId: integer("album_id")
      .notNull()
      .references(() => albums.id, { onDelete: "cascade" }),
    mediaId: integer("media_id")
      .notNull()
      .references(() => media.id, { onDelete: "cascade" }),
    caption: text("caption").notNull().default(""),
    sort: integer("sort").notNull().default(0),
  },
  (t) => [
    index("album_photos_album_idx").on(t.albumId, t.sort),
    uniqueIndex("album_photos_unique").on(t.albumId, t.mediaId),
  ],
);

export const messages = sqliteTable(
  "messages",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    kind: text("kind", { enum: ["kontakt", "poseta"] }).notNull(),
    name: text("name").notNull(),
    email: text("email").notNull().default(""),
    phone: text("phone").notNull().default(""),
    childAge: text("child_age").notNull().default(""),
    preferredDate: text("preferred_date").notNull().default(""),
    body: text("body").notNull().default(""),
    read: integer("read", { mode: "boolean" }).notNull().default(false),
    createdAt: integer("created_at", { mode: "timestamp_ms" }).notNull(),
  },
  (t) => [index("messages_created_idx").on(t.createdAt), index("messages_read_idx").on(t.read)],
);

export type User = typeof users.$inferSelect;
export type Media = typeof media.$inferSelect;
export type Page = typeof pages.$inferSelect;
export type AgeGroup = typeof ageGroups.$inferSelect;
export type TeamMember = typeof teamMembers.$inferSelect;
export type PricePlan = typeof pricePlans.$inferSelect;
export type ScheduleItem = typeof scheduleItems.$inferSelect;
export type Post = typeof posts.$inferSelect;
export type Album = typeof albums.$inferSelect;
export type AlbumPhoto = typeof albumPhotos.$inferSelect;
export type Message = typeof messages.$inferSelect;
