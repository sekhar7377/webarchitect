// Declarative WebMCP attributes (draft; Chrome origin trial / flag). Browsers without WebMCP ignore them.
/* eslint-disable @typescript-eslint/no-unused-vars -- the generic must match React's declaration to merge */
import "react";

declare module "react" {
  interface FormHTMLAttributes<T> {
    toolname?: string;
    tooldescription?: string;
    toolautosubmit?: "true" | "false";
  }
  interface InputHTMLAttributes<T> { toolparamdescription?: string }
  interface TextareaHTMLAttributes<T> { toolparamdescription?: string }
  interface SelectHTMLAttributes<T> { toolparamdescription?: string }
}
