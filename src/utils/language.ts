import portuguese from "./pt.json";

export type Language = "en" | "pt";

export function translate(
  language: Language | undefined,
  text: string,
): string {
  if (language !== "pt") return text;
  return Object.hasOwn(portuguese, text)
    ? (portuguese as Record<string, string>)[text]
    : text;
}
