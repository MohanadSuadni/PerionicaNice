
import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";

const BASE_URL = "https://www.perionica-vesa-nice.rs";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

const languages = ["sr", "en", "ru"] as const;

const staticRoutes = [
  "",
  "blog",
  "faq",
  "pricing",
  "usluge",
  "laundry-service-belgrade-waterfront",
  "Perionica-vesa-Beograd-na-vodi",
  "perionica-vesa-za-firme-novi-beograd",
  "prachehnava-belgrad-na-vode",
];

type BlogPost = {
  slug: string;
  updated_at: string;
  published_at: string | null;
  blog_post_translations: {
    language: string;
  }[];
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages: MetadataRoute.Sitemap = languages.flatMap((lang) =>
    staticRoutes.map((route) => ({
      url: `${BASE_URL}/${lang}${route ? `/${route}` : ""}`,
      lastModified: new Date(),
    }))
  );

  const { data, error } = await supabase
    .from("blog_posts")
    .select(`
      slug,
      updated_at,
      published_at,
      blog_post_translations!inner (
        language
      )
    `)
    .eq("status", "published")
    .in("blog_post_translations.language", [...languages]);

  if (error) {
    console.error("Sitemap Supabase error:", error);
    return staticPages;
  }

  const posts = (data ?? []) as unknown as BlogPost[];

  const blogPages: MetadataRoute.Sitemap = posts.flatMap((post) =>
    post.blog_post_translations
      .filter((translation) =>
        languages.includes(translation.language as (typeof languages)[number])
      )
      .map((translation) => ({
        url: `${BASE_URL}/${translation.language}/blog/${post.slug}`,
        lastModified: new Date(
          post.updated_at || post.published_at || new Date().toISOString()
        ),
      }))
  );

  return [...staticPages, ...blogPages];
}
