import {Link} from "react-router-dom";
import {useProgress,useTranslation} from "../../hooks/progress";
import {readiness} from "../../utils/readiness";

export default function Readiness(){
  const {p}=useProgress();
  const t=useTranslation();
  const pt=p.language==="pt";
  const {score,rows,target}=readiness(p.attempts);
  const strong=score!==null && score>=85 && target.accuracy>=70;
  const exams=p.exams.slice(-2);
  const consistent=strong && exams.length===2 && exams.every(e=>e.score>=85);
  const status=score===null ? (pt?"Diagnóstico em curso":"Collecting evidence")
    : consistent ? (pt?"Resultados consistentes":"Consistent results")
    : strong ? (pt?"Hora de simular o exame":"Try a mock exam")
    : (pt?"Reforça o domínio mais fraco":"Strengthen your weakest domain");
  const collected=rows.reduce((n,r)=>n+Math.min(10,r.count),0);
  return <section className="card readiness">
    <div className="study-row">
      <div><small>{pt?"Preparação para o exame":"Exam readiness"}</small>
      <h2>{score!==null && Math.floor(score)+"% · "}{status}</h2></div>
      <Link className="primary" to={strong?"/exams":"/practice?domain="+target.id+(score===null?"&filter=new":"")}>
        {strong?(pt?"Simulados":"Mock exams"):(pt?"Treinar · ":"Practice · ")+t(target.name)} →</Link>
    </div>
    {score===null && <p className="diagnostic-count">{collected}/40 · {pt?"Responde a 10 perguntas diferentes em cada domínio para veres a estimativa.":"Answer 10 distinct questions per domain to see your estimate."}</p>}
    <div className="study-domains">{rows.map(r=>
      <Link key={r.id} to={"/practice?domain="+r.id}>
        <strong>{t(r.name)}</strong>
        <b>{r.count?Math.round(r.accuracy)+"%":"—"}</b>
        <progress max={100} value={r.accuracy} aria-label={t(r.name)}/>
        <small>{r.count} {pt?"perguntas":"questions"} · {pt?"peso":"weight"} {r.weight}%</small>
      </Link>)}</div>
    <div className="exam-history"><span>{pt?"Últimos simulados":"Recent mock exams"}</span>{exams.length?exams.map((e,i)=><strong key={i}>{e.score}%</strong>):<span>{pt?"Ainda sem resultados":"No results yet"}</span>}<span>{pt?"Meta":"Goal"} 85%</span></div>
    <details><summary>{pt?"Como é calculado?":"How is this calculated?"}</summary>
      <p>{pt?"A partir de 10 perguntas distintas por domínio, ponderamos os acertos pelo peso de cada domínio. Contamos a última resposta completa às 20 perguntas distintas mais recentes por domínio. Para sugerir um simulado, usamos 85% no total e pelo menos 70% em cada domínio. Para confirmar consistência, procuramos também 85% em cada um dos dois últimos simulados. São metas de estudo, não uma previsão da nota AWS.":"After 10 distinct questions per domain, accuracy is weighted by domain. We use the last complete answer to each of the 20 most recent distinct questions per domain. Aim for 85% overall and 70% in every domain, then 85% in each of your last two mock exams for consistency. These study targets do not predict your AWS score."}</p>
    </details>
  </section>;
}
