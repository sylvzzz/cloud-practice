import {it,expect} from "vitest";
import {domains,questions,type Question} from "../utils/data";
import {courseQuestions} from "../utils/course";
import {translate} from "../utils/language";
import {readiness,latestAnswers} from "../utils/readiness";

const answer=(q:Question,correct=true)=>({
 id:q.id,date:1,session:"test",selected:q.correctAnswers,correct,fresh:true
});

it("counts the last complete answer once",()=>{
 const a=answer(questions[0]);
 const h=[{...a,correct:false},a,{...a,selected:[],correct:false}];
 expect(latestAnswers(h).get(a.id)).toEqual(a);
 expect(readiness(h).score).toBeNull();
 expect(readiness(h).rows[0].count).toBe(1);
});
it("weights distinct recent answers by domain",()=>{
 const h=domains.flatMap(d=>questions.filter(q=>q.domain===d.id).slice(0,25).map(q=>answer(q,d.id!=="security")));
 const result=readiness(h);
 expect(result.target.id).toBe("security");
 expect(result.score).toBe(70);
 expect(result.rows.every(r=>r.count===20)).toBe(true);
});
it("includes a translated course scenario and rationale for every option",()=>{
 expect(new Set(courseQuestions.map(q=>q.id)).size).toBe(12);
 for(const q of courseQuestions){
   expect(translate("pt",q.question)).not.toBe(q.question);
   expect(q.options.filter(o=>q.correctAnswers.includes(o.id))).toHaveLength(1);
   for(const o of q.options) expect(translate("pt",o.explanation)).not.toBe(o.explanation);
 }
});
