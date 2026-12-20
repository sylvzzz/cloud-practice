import './scenarios';
import {decisionText} from './decisions';
import { courseText } from './course';
import portuguese from "./pt.json";
import portugueseContent from "../data/pt-content.json";

export type Language = "en" | "pt";

const translations: Record<string, string> = {
  ...decisionText, ...courseText, ...portugueseContent,
  ...portuguese,
};

export function translate(
  language: Language | undefined,
  text: string,
): string {
  if (language !== "pt") return text;
  return Object.hasOwn(translations, text) ? translations[text] : text;
}

// Search the selected language and the canonical AWS terminology without accents.
function normalized(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

export function matchesSearch(
  language: Language | undefined,
  text: string,
  query: string,
) {
  const term = normalized(query);
  return (
    normalized(text).includes(term) ||
    normalized(translate(language, text)).includes(term)
  );
}
