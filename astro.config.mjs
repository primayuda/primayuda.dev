// @ts-check
import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import remarkGfm from 'remark-gfm';
import rehypePrettyCode from 'rehype-pretty-code';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { remarkCodeMeta } from './src/lib/remark-code-meta.ts';
import { CONFIG } from './src/data/config.ts';

function blogLastmods() {
  const dir = join(process.cwd(), 'src/content/blog');
  const dates = new Map();
  for (const file of readdirSync(dir)) {
    if (!file.endsWith('.mdx')) continue;
    const raw = readFileSync(join(dir, file), 'utf8');
    const published = raw.match(/^publishedAt:\s*"([^"]+)"/m)?.[1];
    const updated = raw.match(/^updatedAt:\s*"([^"]+)"/m)?.[1];
    if (!published) continue;
    const lastmod = updated && updated > published ? updated : published;
    dates.set(file.slice(0, -'.mdx'.length), lastmod);
  }
  const newest = [...dates.values()].sort().at(-1);
  return { dates, newest };
}

/** @type {import('rehype-pretty-code').Options} */
const prettyCodeOptions = {
  theme: {
    light: 'github-light',
    dark: 'github-dark',
  },
  keepBackground: false,
};

const { dates: blogDates, newest: newestPost } = blogLastmods();

// https://astro.build/config
export default defineConfig({
  site: CONFIG.site.url,
  output: 'server',
  trailingSlash: 'always',

  adapter: cloudflare(),

  vite: {
    plugins: [tailwindcss()],
  },

  integrations: [
    react(),
    mdx({
      remarkPlugins: [remarkGfm, remarkCodeMeta],
      rehypePlugins: [[rehypePrettyCode, prettyCodeOptions]],
      syntaxHighlight: false,
    }),
    sitemap({
      serialize(item) {
        const post = item.url.match(/\/blog\/([^/]+)\/?$/);
        const bare = item.url.replace(/\/$/, '');
        const lastmod = post
          ? blogDates.get(post[1])
          : bare === CONFIG.site.url || bare.endsWith('/blog')
            ? newestPost
            : undefined;
        if (lastmod) item.lastmod = lastmod;
        return item;
      },
    }),
  ],

  markdown: {
    syntaxHighlight: false,
    remarkPlugins: [remarkGfm, remarkCodeMeta],
    rehypePlugins: [[rehypePrettyCode, prettyCodeOptions]],
  },
});
