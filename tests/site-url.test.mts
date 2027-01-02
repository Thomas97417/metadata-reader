import assert from "node:assert/strict";
import { AsyncLocalStorage } from "node:async_hooks";
import { test } from "node:test";
import { siteOrigin } from "../lib/site-url.mjs";
import nextConfig from "../next.config.mjs";

test("production SEO URLs use HTTPS and www even with the legacy site URL", () => {
  for (const url of [undefined, "https://metadata-reader.com/", "http://www.metadata-reader.com"]) {
    assert.equal(siteOrigin(url), "https://www.metadata-reader.com");
  }
});

test("local and preview origins keep their own host and port", () => {
  assert.equal(siteOrigin("http://localhost:3000/"), "http://localhost:3000");
  assert.equal(siteOrigin("https://preview.vercel.app"), "https://preview.vercel.app");
});

test("only the bare domain redirects permanently, preserving the path and query", async () => {
  // Next normally provides this global when starting its server.
  Object.assign(globalThis, { AsyncLocalStorage });
  const { unstable_getResponseFromNextConfig } = await import("next/experimental/testing/server.js");
  const request = (url: string) => unstable_getResponseFromNextConfig({ nextConfig, url });
  const target = "https://www.metadata-reader.com/clean?source=example";
  const response = await request("https://metadata-reader.com/clean?source=example");
  assert.equal(response.status, 308);
  assert.equal(response.headers.get("location"), target);

  for (const url of [target, "http://localhost:3000/", "https://preview.vercel.app/"]) {
    assert.equal((await request(url)).status, 200);
  }
});
