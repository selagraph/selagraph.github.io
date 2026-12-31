import { getCollection } from "astro:content";
import type { APIContext } from "astro";

const SITE = "https://www.selagraph.org";

export async function GET(_context: APIContext) {
  const posts = (await getCollection("blog")).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );

  const feed = {
    version: "https://jsonfeed.org/version/1.1",
    title: "Selagraph",
    home_page_url: `${SITE}/`,
    feed_url: `${SITE}/feed.json`,
    description:
      "Announcements and notes from the Selagraph project — a model graph authoring language.",
    language: "en",
    authors: [{ name: "Selagraph", url: `${SITE}/about/` }],
    items: posts.map((post) => ({
      id: `${SITE}/blog/${post.id}/`,
      url: `${SITE}/blog/${post.id}/`,
      title: post.data.title,
      summary: post.data.description,
      content_text: post.body ? post.body : post.data.description,
      date_published: post.data.pubDate.toISOString(),
      date_modified: post.data.pubDate.toISOString(),
      authors: [{ name: post.data.author || "Selagraph", url: `${SITE}/about/` }],
      tags: post.data.tags,
    })),
  };

  return new Response(`${JSON.stringify(feed, null, 2)}\n`, {
    headers: { "Content-Type": "application/feed+json; charset=utf-8" },
  });
}
