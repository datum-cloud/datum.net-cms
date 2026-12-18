#!/usr/bin/env node
/**
 * Seed the Blog Type entries for blog posts (issue datum-cloud/datum.net#1953).
 * Idempotent: skips any blog type whose name already exists.
 *
 * Usage: node scripts/seed-blog-types.js
 */

const BLOG_TYPES = ['Engineering', 'Product', 'Perspectives', 'Community', 'Company'];
// Blog Types that get their own "latest posts" row on the blog index; editors can toggle it later.
const SHOW_ROW_ON_BLOG_INDEX = ['Engineering'];

const slugify = (name) =>
  name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

async function seedBlogTypes(app) {
  for (const name of BLOG_TYPES) {
    const existing = await app.documents('api::blog-type.blog-type').findFirst({
      filters: { name },
    });
    const showRowOnBlogIndex = SHOW_ROW_ON_BLOG_INDEX.includes(name);
    if (existing) {
      // null = never set (entry predates the field); an editor's explicit choice is kept.
      if (showRowOnBlogIndex && existing.showRowOnBlogIndex == null) {
        await app
          .documents('api::blog-type.blog-type')
          .update({ documentId: existing.documentId, data: { showRowOnBlogIndex } });
        console.log(`Turned on the blog index row for "${name}"`);
        continue;
      }
      console.log(`Skipping "${name}" (already exists)`);
      continue;
    }
    await app
      .documents('api::blog-type.blog-type')
      .create({ data: { name, slug: slugify(name), showRowOnBlogIndex } });
    console.log(`Created blog type "${name}"`);
  }
}

async function main() {
  const { createStrapi, compileStrapi } = require('@strapi/strapi');

  const appContext = await compileStrapi();
  const app = await createStrapi(appContext).load();

  app.log.level = 'error';

  await seedBlogTypes(app);
  await app.destroy();

  process.exit(0);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
