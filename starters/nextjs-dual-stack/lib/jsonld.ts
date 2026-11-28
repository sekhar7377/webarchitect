// Typed Schema.org JSON-LD helpers. Every required field is a required TypeScript property,
// so a missing "ghost attribute" (price, GTIN, availability, return policy) is a compile error.
import type { Product } from "./content";

type Thing = { "@context": "https://schema.org"; "@type": string; [k: string]: unknown };

export function organizationLd(o: { name: string; url: string; logo?: string; sameAs?: string[] }): Thing {
  return { "@context": "https://schema.org", "@type": "Organization", ...o };
}

export function productLd(p: Product, siteUrl: string): Thing {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description,
    sku: p.sku,
    gtin: p.gtin,
    weight: { "@type": "QuantitativeValue", value: p.weightKg, unitCode: "KGM" },
    offers: {
      "@type": "Offer",
      url: siteUrl,
      price: p.price.toFixed(2),
      priceCurrency: p.currency,
      availability: `https://schema.org/${p.availability}`,
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: p.returnDays,
      },
    },
  };
}

/** Serialize for a <script type="application/ld+json"> tag; escapes "<" so data can't close the script element. */
export function jsonLdScript(data: Thing | Thing[]): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
