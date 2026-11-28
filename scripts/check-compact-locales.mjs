import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { createServer } from "vite";

const root = new URL("../", import.meta.url).pathname;
const { locales } = JSON.parse(await readFile(join(root, "src/generated/compact-locales.json"), "utf8"));
const english = JSON.parse(await readFile(join(root, "content/compact/landing.json"), "utf8"));
const escape = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#x27;");
const headOf = ({ helmet }) => [helmet.title, helmet.meta, helmet.link, helmet.script, helmet.priority].map((part) => part?.toString() ?? "").join("");

const server = await createServer({ root, server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom" });
try {
  const { render } = await server.ssrLoadModule("/src/entry-server.tsx");
  const { render: renderProduction } = await import("../.ssr-dist/entry-server.js");

  const englishContext = {};
  const englishHtml = renderProduction("/compact/", englishContext);
  const englishHead = headOf(englishContext);
  assert.ok(englishHtml.includes(escape(english.headline[0])), "English Compact page did not render");
  assert.ok(englishHead.includes('"@type":"MobileApplication"') && englishHead.includes('"@type":"FAQPage"'), "English structured data missing");
  assert.ok(englishHead.includes('name="apple-itunes-app"'), "English Smart App Banner missing");

  for (const config of locales) {
    const { content } = config;
    for (const suffix of ["", "/"]) {
      const context = {};
      const html = render(config.prefix + suffix, context);
      const head = headOf(context);
      assert.ok(html.includes(escape(content.headline[0])), `${config.locale}: translated headline missing`);
      assert.ok(html.includes(escape(content.eyebrow)), `${config.locale}: translated eyebrow missing`);
      assert.ok(html.includes(escape(content.demo.featureLock)), `${config.locale}: demo labels not translated`);
      for (const leaked of [english.headline[0], english.intro, english.faqHeading, english.demo.featureLock]) {
        assert.ok(!html.includes(escape(leaked)), `${config.locale}: English copy leaked (${leaked})`);
      }
      assert.equal((html.match(/<details>/g) ?? []).length, english.faqs.length, `${config.locale}: FAQ count`);
      assert.ok(context.helmet.htmlAttributes.toString().includes(`lang="${config.languageTag}"`), `${config.locale}: wrong html lang`);
      assert.ok(head.includes(escape(content.seo.title)), `${config.locale}: localized title missing`);
      assert.ok(head.includes(`${config.prefix}/`), `${config.locale}: wrong canonical`);
      assert.ok(head.includes('"@type":"MobileApplication"') && head.includes(`"name":${JSON.stringify(config.appStoreName)}`), `${config.locale}: MobileApplication JSON-LD`);
      assert.ok(head.includes(JSON.stringify(content.faqs[0].question).slice(1, -1)), `${config.locale}: FAQPage JSON-LD`);
      assert.ok(html.includes(`apps.apple.com/${config.appStoreCountry}/`), `${config.locale}: wrong App Store storefront`);
      assert.ok(new RegExp(`<option value="${config.locale}"[^>]*selected=""`).test(html), `${config.locale}: language switcher selection`);
      if (!config.enabled) assert.ok(head.includes("noindex,nofollow"), `${config.locale}: draft must be noindex`);
      for (const [, source] of html.matchAll(/<img[^>]+src="([^"]+)"/g)) {
        assert.ok(existsSync(join(root, "public", source)), `${config.locale}: missing image ${source}`);
      }
      const production = renderProduction(config.prefix + suffix, {});
      assert.equal(production.includes(escape(content.headline[0])), config.enabled, `${config.locale}: release gate was bypassed`);
    }
    if (!config.enabled) {
      assert.ok(!englishHtml.includes(`value="${config.locale}"`), `${config.locale}: draft exposed in production switcher`);
      assert.ok(!englishHead.includes(`hrefLang="${config.languageTag}"`) && !englishHead.includes(`hreflang="${config.languageTag}"`), `${config.locale}: draft exposed in hreflang`);
    }
  }
  const open = locales.filter((locale) => locale.enabled).map((locale) => locale.locale);
  console.log(`Compact Mirror locale checks passed for ${locales.length} locales (open in production: ${open.join(", ") || "none"}).`);
} finally {
  await server.close();
}
