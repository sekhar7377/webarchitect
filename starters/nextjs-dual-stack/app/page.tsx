import Link from "next/link";
import ProgressiveHeroCanvas from "@/components/ProgressiveHeroCanvas";
import WebMcpContactForm from "@/components/WebMcpContactForm";
import { products, site } from "@/lib/content";
import { jsonLdScript, organizationLd, productLd } from "@/lib/jsonld";

export default function Home() {
  const ld = [organizationLd({ name: site.name, url: site.url }), ...products.map((p) => productLd(p, site.url))];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(ld) }} />

      <header className="site-header">
        <Link href="/" className="brand">{site.name}</Link>
        <nav aria-label="Primary">
          <ul>
            <li><a href="#products">Products</a></li>
            <li><a href="#contact-title">Contact</a></li>
            <li><a href="/llms.txt">For agents</a></li>
          </ul>
        </nav>
      </header>

      <main id="main">
        <section className="hero" aria-labelledby="hero-title">
          <ProgressiveHeroCanvas />
          <div className="hero-copy">
            <h1 id="hero-title">{site.tagline}</h1>
            <p>Semantic HTML for people. Markdown, JSON-LD and MCP endpoints for the agents working on their behalf.</p>
          </div>
        </section>

        <search aria-label="Catalog">
          <form action="/api/mcp/search" method="get">
            <label htmlFor="q">Search the catalog</label>
            <input id="q" name="q" type="search" required minLength={1} maxLength={200} />
            <button type="submit">Search</button>
          </form>
        </search>

        <section id="products" aria-labelledby="products-title">
          <h2 id="products-title">Products</h2>
          <ul className="products">
            {products.map((p) => (
              <li key={p.sku}>
                <article aria-labelledby={`p-${p.sku}`}>
                  <h3 id={`p-${p.sku}`}>{p.name}</h3>
                  <p>{p.description}</p>
                  <dl>
                    <dt>Price</dt>
                    {/* <data> carries the machine-readable value; the text is for people. */}
                    <dd><data value={p.price.toFixed(2)}>{new Intl.NumberFormat("en-US", { style: "currency", currency: p.currency }).format(p.price)}</data></dd>
                    <dt>Weight</dt>
                    <dd><data value={p.weightKg}>{p.weightKg} kg</data></dd>
                    <dt>SKU</dt>
                    <dd><data value={p.sku}>{p.sku}</data></dd>
                  </dl>
                </article>
              </li>
            ))}
          </ul>
        </section>

        <WebMcpContactForm />
      </main>

      <footer className="site-footer">
        <p>
          Agents: <a href="/agents.md">agents.md</a> · <a href="/llms.txt">llms.txt</a> · <a href="/.well-known/mcp">MCP manifest</a>
        </p>
      </footer>
    </>
  );
}
