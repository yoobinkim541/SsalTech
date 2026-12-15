import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: "https://ssaltech.ybkim.pe.kr/", changeFrequency: "hourly", priority: 1 },
    { url: "https://ssaltech.ybkim.pe.kr/privacy", changeFrequency: "yearly", priority: 0.2 },
  ];
}
