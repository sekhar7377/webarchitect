// Declarative WebMCP attributes (WebMCP draft, Chrome origin trial). Attribute names follow the current
// explainer; re-check them against the spec before launch, as drafts change.
/* eslint-disable @typescript-eslint/no-unused-vars -- the generic must match React's own declaration to merge */
import "react";

declare module "react" {
  interface FormHTMLAttributes<T> {
    toolname?: string;
    tooldescription?: string;
    toolautosubmit?: "true" | "false";
  }
  interface InputHTMLAttributes<T> {
    toolparamdescription?: string;
  }
  interface TextareaHTMLAttributes<T> {
    toolparamdescription?: string;
  }
  interface SelectHTMLAttributes<T> {
    toolparamdescription?: string;
  }
}
