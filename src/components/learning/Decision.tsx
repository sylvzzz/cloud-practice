import {useState,useMemo} from "react";
import {useProgress,useTranslation} from "../../hooks/progress";
import {decisionByConcept} from "../../utils/decisions";
import {shuffle} from "../../utils/data";

export default function Decision({id}:{id:string}){
  const q=decisionByConcept.get(id)!;
  const {p}=useProgress();
  const t=useTranslation();
  const pt=p.language==="pt";
  const [picked,pick]=useState("");
  const options=useMemo(()=>shuffle(q.options),[q]);
  const answer=options.find(o=>o.id===picked);
  const win=q.correctAnswers.includes(picked);
  return <section className="card lesson-section decision">
    <small>CLF-C02 · {pt?"Teste rápido":"Quick check"}</small>
    <h2>{pt?"Quando escolherias ":"When would you choose "}{t(q.options[0].text)}?</h2>
    <div className="decision-grid">{options.map(o=>
      <button key={o.id} aria-pressed={picked===o.id}
        className={picked===o.id?(win?"hit":"miss"):""}
        onClick={()=>pick(o.id)}>{t(o.explanation)}</button>)}</div>
    <div aria-live="polite">{answer && <p>{win?t("Correct!") + " " + t(q.explanation):
      (pt?"Esse requisito aponta para ":"That requirement points to ")+t(answer.text)+(pt?". Tenta outra opção.":". Try another option.")}</p>}</div>
    <details><summary>{pt?"E se o requisito mudar?":"What if the requirement changes?"}</summary>
      {options.map(o=><p key={o.id}><strong>{t(o.text)}</strong> · {t(o.explanation)}</p>)}
    </details>
  </section>;
}
