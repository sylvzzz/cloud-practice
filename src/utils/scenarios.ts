import {decisions,decisionText} from "./decisions";
import concepts from "../data/concepts.json";

// First two entries solve the scenario. QuestionView shuffles the presentation.
const scenarios:[string,string,string,string,string[]][]=[
  ["A retailer is migrating between incompatible database engines. It needs to adapt stored procedures and keep records synchronised until cutover. Which two tools address these separate tasks?",
  "Uma loja migra entre motores de bases de dados incompatíveis. Precisa de adaptar procedimentos armazenados e manter registos sincronizados até à mudança. Que duas ferramentas cobrem estas tarefas?",
  "Use SCT for schema and code conversion, reviewing unsupported objects manually. DMS replicates data changes until cutover.",
  "Usa o SCT para converter o esquema e o código, revendo manualmente os objetos incompatíveis. O DMS replica alterações de dados até à mudança.",
  ["aws-schema-conversion-tool","aws-database-migration-service","aws-datasync","aws-application-migration-service","aws-transfer-family"]],
  ["A media company stores original videos by object key. Editors on Linux servers in two zones must also mount a shared working directory over NFS. Which two services fit?",
  "Uma produtora guarda vídeos originais por chave de objeto. Editores em servidores Linux em duas zonas também precisam de montar uma pasta de trabalho partilhada por NFS. Que dois serviços se adequam?",
  "Use S3 for the originals and a Regional EFS file system for the shared directory. A single EBS volume is tied to one zone.",
  "Usa S3 para os originais e EFS Regional para a pasta partilhada. Um volume EBS está associado a uma única zona.",
  ["amazon-s3","amazon-efs","amazon-ebs","amazon-elasticache","aws-backup"]],
  ["After a firewall change, auditors need both the identity behind the API call and a timeline of recorded security group configurations. Which two services should they consult?",
  "Após uma alteração à firewall, os auditores precisam da identidade associada à chamada da API e do histórico de configurações do grupo de segurança. Que dois serviços devem consultar?",
  "CloudTrail identifies the caller. Config provides recorded resource states before and after the change.",
  "O CloudTrail identifica quem fez o pedido. O Config mostra os estados registados antes e depois da alteração.",
  ["aws-cloudtrail","aws-config","aws-artifact","amazon-inspector","amazon-macie"]],
  ["An EC2 web tier spans two zones. It must route requests to healthy instances and automatically restore the desired instance count after failures. Which two services work together?",
  "Uma aplicação web em EC2 abrange duas zonas. Tem de encaminhar pedidos para instâncias saudáveis e repor automaticamente o número pretendido de instâncias após falhas. Que dois serviços se complementam?",
  "The load balancer directs traffic to healthy targets. An Auto Scaling group replaces unhealthy instances to maintain capacity.",
  "O balanceador distribui o tráfego por destinos saudáveis. Um grupo Auto Scaling substitui instâncias com falhas para manter a capacidade.",
  ["elastic-load-balancing","ec2-auto-scaling","amazon-cloudfront","aws-direct-connect","aws-global-accelerator"]],
  ["Finance needs to chart the past quarter by service and receive an email if this month is forecast to exceed a target. Which two tools cover both tasks?",
  "A equipa financeira quer um gráfico por serviço do trimestre anterior e um email se a previsão deste mês ultrapassar um objetivo. Que duas ferramentas cobrem as duas tarefas?",
  "Cost Explorer provides the historical chart. Budgets compares the forecast with a configured threshold and sends the alert.",
  "O Cost Explorer fornece o gráfico histórico. O Budgets compara a previsão com um limite configurado e envia o alerta.",
  ["aws-cost-explorer","aws-budgets","aws-pricing-calculator","aws-license-manager","aws-service-quotas"]],
  ["A team keeps its Kubernetes manifests and wants AWS to operate the control plane. Compatible pods must run without the team maintaining worker nodes. Which two services meet the constraints?",
  "Uma equipa mantém os manifestos Kubernetes e quer que a AWS opere o plano de controlo. Os pods compatíveis devem correr sem a equipa manter os nós de trabalho. Que dois serviços cumprem os requisitos?",
  "EKS provides a managed Kubernetes control plane. Fargate supplies compute for compatible pods without customer-managed nodes.",
  "O EKS fornece o plano de controlo Kubernetes gerido. O Fargate executa os pods compatíveis sem nós geridos pelo cliente.",
  ["amazon-eks","aws-fargate","amazon-ecs","amazon-ecr","amazon-lightsail"]]
];
export const pairedQuestions=scenarios.map(([question,pt,explanation,why,ids])=>{
  decisionText[question]=pt;
  decisionText[explanation]=why;
  const [conceptId]=ids;
  const topic=concepts.find(c=>c.id===conceptId)!;
  const id="paired-"+conceptId;
  return {id,domain:topic.domain,conceptId,scenarioGroupId:id,services:[] as string[],
    type:"multiple",difficulty:"hard",requiredSelections:2,question,
    options:ids.map((key,i)=>({...decisions.find(q=>q.conceptId===key)!.options[0],id:"abcde"[i]})),
    correctAnswers:["a","b"],explanation,examTip:topic.summary,reference:topic.reference};
});
