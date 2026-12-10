import { MetadataRoute } from "next";
import { fetchAllMatches, SPORT_CATEGORIES } from "@/lib/api";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const matches = await fetchAllMatches();
  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_URL || "https://www.kicktvstreams.my.id";

  const categoryUrls: MetadataRoute.Sitemap = SPORT_CATEGORIES.filter(
    (c) => c !== "All"
  ).map((cat) => ({
    url: `${baseUrl}/kategori/${cat.toLowerCase()}`,
    lastModified: new Date(),
    changeFrequency: "hourly",
    priority: 0.9,
  }));

  const staticUrls: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "always",
      priority: 1,
    },
    {
      url: `${baseUrl}/jadwal`,
      lastModified: new Date(),
      changeFrequency: "hourly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/dmca`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];

  const matchUrls: MetadataRoute.Sitemap = matches.map((match) => ({
    url: `${baseUrl}/watch/${match.stream_key}`,
    lastModified: new Date(),
    changeFrequency: "always",
    priority: 0.85,
  }));

  return [...staticUrls, ...categoryUrls, ...matchUrls];
}
