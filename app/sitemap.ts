import type { MetadataRoute } from "next";
import { homeUrl, lastUpdated } from "./site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: homeUrl, lastModified: new Date(lastUpdated), changeFrequency: "monthly", priority: 1 }];
}
