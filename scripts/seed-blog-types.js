#!/usr/bin/env node
/**
 * Seed the Blog Type entries for blog posts (issue datum-cloud/datum.net#1953).
 * Idempotent: skips any blog type whose name already exists.
 *
 * Usage: node scripts/seed-blog-types.js
 */

const BLOG_TYPES = ['Engineering', 'Product', 'Perspectives', 'Community', 'Company'];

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
    if (existing) {
      console.log(`Skipping "${name}" (already exists)`);
      continue;
    }
    await app.documents('api::blog-type.blog-type').create({ data: { name, slug: slugify(name) } });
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
