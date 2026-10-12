import type { MetadataRoute } from "next";

import { getAllTags, getPostsByDate } from "@/lib/posts";
import { site } from "@/site.config";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  // 고정 글 순서가 아니라 날짜순이어야 홈·목록의 lastmod 가 가장 최근 글 날짜가 된다.
  const posts = getPostsByDate();
  const newestByTag = (tag: string) => posts.find((post) => post.tags.includes(tag))?.date;

  return [
    { url: `${site.url}/`, lastModified: posts[0]?.date, priority: 1 },
    { url: `${site.url}/blog/`, lastModified: posts[0]?.date, priority: 0.8 },
    ...posts.map((post) => ({
      url: `${site.url}/blog/${post.slug}/`,
      lastModified: post.date,
      priority: 0.7,
    })),
    ...getAllTags().map(({ tag }) => ({
      url: `${site.url}/tags/${encodeURIComponent(tag)}/`,
      lastModified: newestByTag(tag),
      priority: 0.3,
    })),
  ];
}
