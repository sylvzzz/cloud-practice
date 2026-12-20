import groups from "../data/decisions.json";
import concepts from "../data/concepts.json";
import details from "../data/learning-details.json";

const topics = new Map(concepts.map(c=>[c.id,c]));
const lessons: Record<string,{exam:string;reference:string}> = details;
export const decisionText: Record<string,string> = {};
export const decisions = groups.flatMap(group => group.map(([conceptId,en,pt],i)=>{
  const topic=topics.get(conceptId)!;
  const question = "Which option best meets this requirement? " + en + ".";
  decisionText[question] = "Qual é a melhor opção para este requisito? " + pt + ".";
  const choices = [...group.slice(i),...group.slice(0,i)].slice(0,4);
  // Keep the correct key stable when resuming an exam.
  const options = choices.map(([id,english,portuguese],j)=>{
    decisionText[english+"."]=portuguese+".";
    return {id:"abcd"[(i+j)%4],text:topics.get(id)!.name,explanation:english+"."};
  });
  const id="decision-"+conceptId;
  return {id,conceptId,domain:topic.domain,scenarioGroupId:id,services:[] as string[],
    type:"single",difficulty:"easy",requiredSelections:1,question,options,
    correctAnswers:[options[0].id],explanation:lessons[conceptId].exam,
    examTip:topic.summary,reference:lessons[conceptId].reference};
}));
export const decisionByConcept=new Map(decisions.map(q=>[q.conceptId,q]));
