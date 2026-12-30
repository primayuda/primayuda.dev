import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { DATA } from "@/data/resume";

export const prerender = true;

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export const GET: APIRoute = async () => {
  const posts = await getCollection("blog");
  const essays = [...posts].sort((a, b) =>
    a.data.publishedAt < b.data.publishedAt ? 1 : -1,
  );
  const name = DATA.name.split(" - ")[0];
  const feedUrl = `${DATA.url}/rss.xml`;
  const items = essays
    .map((post) => {
      const url = `${DATA.url}/blog/${post.id}/`;
      const published = new Date(`${post.data.publishedAt}T00:00:00Z`).toUTCString();
      return [
        "    <item>",
        `      <title>${escapeXml(post.data.title)}</title>`,
        `      <link>${url}</link>`,
        `      <guid isPermaLink="true">${url}</guid>`,
        `      <pubDate>${published}</pubDate>`,
        `      <description>${escapeXml(post.data.summary)}</description>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(name)}</title>
    <link>${DATA.url}</link>
    <description>${escapeXml(`${DATA.description} Personal essays on service delivery, diving, faith, and the changes I am living through.`)}</description>
    <language>en</language>
    <atom:link href="${feedUrl}" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
};
