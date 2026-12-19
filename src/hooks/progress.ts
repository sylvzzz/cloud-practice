import { translate } from "../utils/language";
import React from "react";
import { Attempt, Progress, domains, initial } from "../utils/data";
export const pct = (a: Attempt[]) =>
  a.length
    ? Math.round((a.filter((x) => x.correct).length / a.length) * 100)
    : 0;
export const title = (s: string) => domains.find((d) => d.id === s)?.name || s;
export const progressContext = React.createContext<{
  p: Progress;
  set: React.Dispatch<React.SetStateAction<Progress>>;
}>({ p: initial, set: () => {} });
export const useProgress = () => React.useContext(progressContext);

export function useTranslation() {
  const { p } = useProgress();
  return (text: string) => translate(p.language, text);
}
