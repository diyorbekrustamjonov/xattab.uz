import type { APIRoute } from "astro";
import { readAt } from "../data/site";

/** The site is one page; its last change is when the live figures were read. */
export const GET: APIRoute = ({ site }) => {
  const home = new URL("/", site).href;
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${home}</loc><lastmod>${readAt.slice(0, 10)}</lastmod></url>
</urlset>
`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
