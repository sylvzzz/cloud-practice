import concepts from "../data/concepts.json";

// Original practice scenarios inspired by chapters 2–5 of the course.
export const courseUrl = "https://www.youtube.com/watch?v=5SpDmO47G8Q";
export const courseText: Record<string,string> = {};
function pair(en:string, pt:string) {
  courseText[en] = pt;
  return en;
}
const groups = [
  [
    ["elasticity","A shop adds servers during a sale and releases them automatically when traffic falls. Which property avoids paying for idle capacity?","Uma loja adiciona servidores durante uma campanha e liberta-os automaticamente quando o tráfego baixa. Que propriedade evita pagar por capacidade ociosa?","Elasticity follows demand in both directions. Adding servers alone only describes how capacity grows.","A elasticidade acompanha a procura nos dois sentidos. Adicionar servidores só descreve como a capacidade aumenta."],
    ["horizontal-scaling","A team doubles throughput by running eight identical workers instead of four. The size of each worker stays the same. What changed?","Uma equipa duplica o débito ao passar de quatro para oito servidores idênticos. O tamanho de cada servidor mantém-se. Que tipo de escala utilizou?","Horizontal scaling changes the number of instances. It can be manual or automatic.","A escala horizontal altera o número de instâncias. Pode ser manual ou automática."],
    ["vertical-scaling","A database must stay on one machine. The team moves it to an instance with twice the memory. Which approach is this?","Uma base de dados tem de ficar numa única máquina. A equipa muda para uma instância com o dobro da memória. Que abordagem utilizou?","Vertical scaling changes the capacity of an individual machine.","A escala vertical altera a capacidade de uma máquina individual."],
    ["high-availability","A checkout runs in two zones so customers can still pay if one zone goes offline. Which goal drives the design?","Uma loja permite pagamentos em duas zonas para que os clientes possam pagar se uma zona falhar. Qual é o objetivo?","High availability limits downtime. Redundancy across zones protects against a zone outage.","A alta disponibilidade reduz o tempo de indisponibilidade. A redundância entre zonas protege contra a falha de uma zona."]
  ],[
    ["aws-cloudtrail","A security group was deleted yesterday. Which service helps identify the principal that requested deletion?","Alguém eliminou ontem um grupo de segurança. Que serviço permite identificar a identidade que pediu a eliminação?","CloudTrail records API activity. Look for the identity and time of the deletion event.","O CloudTrail regista atividade da API. Procura a identidade e a hora no evento de eliminação."],
    ["aws-config","An auditor wants the recorded configuration of a security group before and after a rule change. Which service provides that timeline?","Um auditor quer comparar a configuração registada de um grupo de segurança antes e depois de uma alteração. Que serviço fornece esse histórico?","AWS Config tracks resource states over time for resources being recorded.","O AWS Config acompanha a evolução do estado dos recursos para os quais a gravação está ativa."],
    ["amazon-cloudwatch","An EC2 fleet slows down at noon. Where can an engineer plot CPU utilization and set an alarm for sustained load?","Um conjunto de instâncias EC2 fica lento ao meio-dia. Onde se pode visualizar a utilização de CPU e criar um alarme para carga prolongada?","CloudWatch uses metrics and alarms to monitor operational performance.","O CloudWatch usa métricas e alarmes para acompanhar o desempenho operacional."],
    ["amazon-guardduty","A team needs managed threat detection to flag suspicious use of AWS credentials. Which service generates these findings?","Uma equipa precisa de deteção gerida de ameaças para sinalizar o uso suspeito de credenciais AWS. Que serviço gera estes alertas?","GuardDuty analyses activity for threats. An event record alone does not classify suspicious behaviour.","O GuardDuty analisa a atividade para detetar ameaças. Um registo de eventos, por si só, não classifica comportamentos suspeitos."]
  ],[
    ["aws-pricing-calculator","Before deploying anything, an architect wants to compare two proposed EC2 configurations for 730 hours of use. Which tool should she use?","Antes de implementar a solução, uma arquiteta quer comparar duas configurações EC2 para 730 horas de utilização. Que ferramenta deve usar?","Pricing Calculator estimates a proposed workload from the resources and usage you enter.","O Pricing Calculator estima o custo de uma solução a partir dos recursos e da utilização que indicas."],
    ["aws-cost-explorer","Last month’s bill doubled. Finance wants an interactive chart grouped by service to locate the increase. Which tool fits?","A fatura do mês passado duplicou. A equipa financeira quer um gráfico interativo por serviço para localizar o aumento. Que ferramenta deve usar?","Cost Explorer breaks down past costs and uses historical data to forecast spending.","O Cost Explorer discrimina custos anteriores e usa o histórico para prever despesas."],
    ["aws-budgets","Finance wants an email when forecast spending exceeds 90% of a monthly target. What should the team configure?","A equipa financeira quer um email quando a previsão de despesa ultrapassar 90% do objetivo mensal. O que deve configurar?","Budgets compares actual or forecast spending with a threshold. An alert alone does not stop resources.","O Budgets compara gastos reais ou previstos com um limite. Um alerta por si só não interrompe os recursos."],
    ["aws-cost-and-usage-reports","Analysts need detailed billing line items in S3 to join with internal records using SQL. Which billing output meets this need?","Os analistas precisam de dados de faturação detalhados por linha no S3 para cruzar com registos internos através de SQL. Que relatório devem usar?","Cost and Usage Reports provide detailed line items for custom analysis.","Os Cost and Usage Reports fornecem linhas detalhadas de faturação para análises personalizadas."]
  ]
];
export const courseQuestions = groups.flatMap(group => group.map(([conceptId,en,pt],index)=>{
  const topic = concepts.find(c=>c.id===conceptId)!;
  const options = group.map(([id,,,why,porque],i)=>({
    id:"abcd"[i], text:concepts.find(c=>c.id===id)!.name, explanation:pair(why,porque)
  }));
  const id = "course-"+conceptId;
  return {id, conceptId, scenarioGroupId:id, domain:topic.domain, difficulty:"medium",
    services:[] as string[], type:"single", requiredSelections:1, question:pair(en,pt), options,
    correctAnswers:[options[index].id], explanation:options[index].explanation,
    examTip:pair("Compare the requested outcome with each alternative below.","Compara o objetivo do cenário com cada alternativa abaixo."),
    reference:"https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html"};
}));
