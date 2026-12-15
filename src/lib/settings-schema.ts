import { z } from "zod";

/** Site-wide settings stored as JSON rows in the `settings` table. */
export const siteSettingsSchema = z.object({
  name: z.string().trim().min(1).max(80),
  tagline: z.string().trim().max(160),
  announcement: z.string().trim().max(160),
  announcementActive: z.boolean(),
  enrollmentOpen: z.boolean(),
});

export const contactSettingsSchema = z.object({
  address: z.string().trim().min(1).max(120),
  addressNote: z.string().trim().max(120),
  city: z.string().trim().max(80),
  phones: z.array(z.string().trim().min(3).max(40)).max(4),
  email: z.union([z.literal(""), z.email().max(120)]),
  hours: z.string().trim().max(120),
  hoursNote: z.string().trim().max(160),
  callWindow: z.string().trim().max(160),
  facebook: z.union([z.literal(""), z.url().max(300)]),
  instagram: z.union([z.literal(""), z.url().max(300)]),
  mapQuery: z.string().trim().max(200),
  pib: z.string().trim().max(20),
  registryNumber: z.string().trim().max(20),
});

export const homeSettingsSchema = z.object({
  heroTitle: z.string().trim().min(1).max(120),
  heroText: z.string().trim().max(400),
  heroImageId: z.number().int().positive().nullable(),
  highlights: z
    .array(z.object({ title: z.string().trim().min(1).max(60), text: z.string().trim().max(220) }))
    .max(6),
});

export const mealsSettingsSchema = z.object({
  items: z.array(z.object({ label: z.string().trim().min(1).max(60), time: z.string().trim().max(40) })).max(8),
});

export const settingsSchemas = {
  site: siteSettingsSchema,
  contact: contactSettingsSchema,
  home: homeSettingsSchema,
  meals: mealsSettingsSchema,
} as const;

export type SettingsKey = keyof typeof settingsSchemas;
export type SiteSettings = z.infer<typeof siteSettingsSchema>;
export type ContactSettings = z.infer<typeof contactSettingsSchema>;
export type HomeSettings = z.infer<typeof homeSettingsSchema>;
export type MealsSettings = z.infer<typeof mealsSettingsSchema>;
export type AllSettings = {
  site: SiteSettings;
  contact: ContactSettings;
  home: HomeSettings;
  meals: MealsSettings;
};

export const defaultSettings: AllSettings = {
  site: {
    name: "Mala višnja",
    tagline: "Privatna predškolska ustanova u Višnjičkoj Banji",
    announcement: "Upis je u toku. Zakažite posetu vrtiću.",
    announcementActive: true,
    enrollmentOpen: true,
  },
  contact: {
    address: "Todora Manojlovića 24",
    addressNote: "Višnjička Banja, kod Idea prodavnice",
    city: "Beograd",
    phones: ["063 8390482", "011 27 58 773"],
    email: "",
    hours: "Ponedeljak – petak, 7.00–18.00",
    hoursNote: "Subotom, nedeljom i za državne praznike vrtić ne radi.",
    callWindow: "Sa vaspitačima se možete čuti između 12.30 i 13.30.",
    facebook: "",
    instagram: "",
    mapQuery: "Todora Manojlovića 24, Beograd",
    pib: "108395005",
    registryNumber: "17852957",
  },
  home: {
    heroTitle: "Vrtić u kući sa dvorištem i pogledom na Dunav",
    heroText:
      "Jasle i vrtić za decu od 6 meseci do polaska u školu. Male grupe, kuvani obroci iz naše kuhinje i učenje kroz igru po NTC sistemu.",
    heroImageId: null,
    highlights: [],
  },
  meals: { items: [] },
};
