import { z } from "zod";

const schema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
});

const environment = {
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
};

export function isSupabaseConfigured() {
  return schema.safeParse(environment).success;
}

export function getPublicEnvironment() {
  return schema.parse(environment);
}

export function getSiteUrl(fallbackOrigin: string) {
  const configuredSiteUrl = z.url().safeParse(environment.NEXT_PUBLIC_SITE_URL);
  return configuredSiteUrl.success ? new URL(configuredSiteUrl.data).origin : fallbackOrigin;
}
