import { chromium, expect, test } from "@playwright/test";

// Agent-readiness contract: what a human sees AND what an agent can rely on.

test("semantic landmarks exist for people and agents", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("banner")).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();
  await expect(page.getByRole("main")).toHaveCount(1);
  await expect(page.getByRole("search")).toBeVisible();
  await expect(page.getByRole("contentinfo")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
});

test("JSON-LD is valid and products carry required offer fields", async ({ page }) => {
  await page.goto("/");
  const raw = await page.locator('script[type="application/ld+json"]').first().textContent();
  const data = JSON.parse(raw ?? "[]") as Array<{ "@type"?: string; gtin?: string; gtin14?: string; offers: { price?: string; priceCurrency?: string } }>;
  const product = data.find((d) => d["@type"] === "Product");
  expect(product).toBeTruthy();
  expect(product!.gtin ?? product!.gtin14).toBeTruthy();
  expect(product!.offers.price).toBeTruthy();
  expect(product!.offers.priceCurrency).toBeTruthy();
});

test("Accept: text/markdown returns Markdown with negotiation headers", async ({ request }) => {
  const res = await request.get("/", { headers: { Accept: "text/markdown" } });
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("text/markdown");
  expect(res.headers()["vary"]?.toLowerCase()).toContain("accept");
  expect(Number(res.headers()["x-markdown-tokens"])).toBeGreaterThan(0);
  expect(await res.text()).toMatch(/^# /m);
});

test("HTML responses also vary on Accept (no cache poisoning)", async ({ request }) => {
  const res = await request.get("/", { headers: { Accept: "text/html" } });
  expect(res.headers()["content-type"]).toContain("text/html");
  expect(res.headers()["vary"]?.toLowerCase()).toContain("accept");
});

test("/.well-known/mcp manifest lists the search tool", async ({ request }) => {
  const res = await request.get("/.well-known/mcp");
  expect(res.ok()).toBeTruthy();
  const body = await res.json();
  const names = (body.tools ?? []).map((t: { name: string }) => t.name);
  expect(names).toContain("search_catalog");
});

test("/api/mcp/search validates input and returns the documented schema", async ({ request }) => {
  const bad = await request.get("/api/mcp/search");
  expect(bad.status()).toBe(400);
  const ok = await request.get("/api/mcp/search?q=example&limit=5");
  expect(ok.status()).toBe(200);
  const body = await ok.json();
  expect(Array.isArray(body.results)).toBeTruthy();
  for (const r of body.results) {
    expect(typeof r.sku).toBe("string");
    expect(typeof r.price.amount).toBe("number");
    expect(typeof r.price.currency).toBe("string");
  }
});

test("contact form is a human-confirmed WebMCP tool", async ({ page }) => {
  await page.goto("/");
  const form = page.locator('form[toolname="contact_studio"]');
  await expect(form).toHaveAttribute("toolautosubmit", "false");
  await expect(form.locator("[toolparamdescription]")).toHaveCount(3);
});

test("hero falls back to the poster when WebGPU and WebGL are disabled", async ({ baseURL }, testInfo) => {
  test.skip(testInfo.project.name !== "desktop", "one run is enough");
  const browser = await chromium.launch({ args: ["--disable-gpu", "--disable-webgl", "--disable-webgpu"] });
  const page = await browser.newPage();
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "gpu", { value: undefined });
    const orig = HTMLCanvasElement.prototype.getContext;
    // @ts-expect-error test override
    HTMLCanvasElement.prototype.getContext = function (type: string, ...rest: unknown[]) {
      return type === "webgl2" || type === "webgpu" ? null : orig.apply(this, [type, ...rest] as never);
    };
  });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(baseURL!);
  await expect(page.locator(".hero-canvas")).toHaveAttribute("data-render-mode", "poster");
  await expect(page.locator(".hero-poster")).toBeVisible();
  expect(errors).toEqual([]);
  await browser.close();
});
