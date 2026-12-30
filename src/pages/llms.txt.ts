import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { DATA } from "@/data/resume";

export const prerender = true;

export const GET: APIRoute = async () => {
  const posts = await getCollection("blog");
  const essays = [...posts].sort((a, b) =>
    a.data.publishedAt < b.data.publishedAt ? 1 : -1,
  );
  const name = DATA.name.split(" - ")[0];
  const lines = [
    `# ${name}`,
    "",
    `> ${DATA.description}`,
    "",
    `Canonical: ${DATA.url}`,
    "",
    "Personal essays on service delivery, diving, faith, and the changes I am living through.",
    "",
    "## Essays",
    "",
    ...essays.map(
      (post) =>
        `- [${post.data.title}](${DATA.url}/blog/${post.id}/): ${post.data.summary.replace(/\s+/g, " ").trim()}`,
    ),
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
