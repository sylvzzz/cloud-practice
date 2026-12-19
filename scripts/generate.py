import json, pathlib, random, re
root=pathlib.Path('src/data')
rng=random.Random(42)
def save(p,v): (root/(p+'.json')).write_text(json.dumps(v,indent=2,ensure_ascii=False)+'\n')
def slug(s): return re.sub(r'[^a-z0-9]+','-',s.lower()).strip('-')
guide='https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html'
domains=[dict(id=k,name=n,weight=w) for k,n,w in [('cloud-concepts','Cloud Concepts',24),('security','Security and Compliance',30),('technology','Cloud Technology and Services',34),('billing','Billing, Pricing and Support',12)]]
save('domains',domains)
services=[]
for line in pathlib.Path('scripts/content.tsv').read_text().splitlines():
 c,n,desc,use,price,gcp,flow,ref=line.split('|')
 d='security' if c=='Security' or n in ['AWS CloudTrail','AWS Config','AWS Trusted Advisor'] else 'billing' if c=='Billing' else 'technology'
 services.append(dict(id=slug(n),name=n,category=c,domain=d,summary=desc,example=use,pricing=price,gcp=gcp,flow=flow.split(','),reference='https://docs.aws.amazon.com/'+ref+'/',diagram=slug(n)))
for s in services:
 s['related']=[x['id'] for x in services if x['category']==s['category'] and x!=s][:5]
 s['avoid']='Choose a different service when the requirement is '+next(x['summary'].lower() for x in services if x['id']==s['related'][0])+'.'
 s['features']=[s['summary'],s['example']]
save('services',services)
concepts=[]
for line in pathlib.Path('scripts/concepts.tsv').read_text().splitlines():
 d,n,desc,use=line.split('|')
 concepts.append(dict(id=slug(n),domain=d,name=n,summary=desc,example=use,reference=guide,flow=['Requirement',n,'Business outcome'],diagram=slug(n)))
for s in services:
 concepts.append({k:s[k] for k in ['id','domain','name','summary','example','reference','flow','diagram']})
save('concepts',concepts)
for d in domains: save('lessons/'+d['id'],[c for c in concepts if c['domain']==d['id']])
groups=[
('S3 vs EBS vs EFS','Amazon S3','Amazon EBS','Amazon EFS'),('S3 storage classes','Amazon S3','S3 Storage Classes'),('EC2 vs Lambda vs Fargate','Amazon EC2','AWS Lambda','AWS Fargate'),('ECS vs EKS','Amazon ECS','Amazon EKS'),('EC2 vs Elastic Beanstalk','Amazon EC2','AWS Elastic Beanstalk'),('RDS vs Aurora vs DynamoDB','Amazon RDS','Amazon Aurora','Amazon DynamoDB'),('RDS vs Redshift','Amazon RDS','Amazon Redshift'),('GuardDuty vs Inspector vs Macie','Amazon GuardDuty','Amazon Inspector','Amazon Macie'),('Shield vs WAF','AWS Shield','AWS WAF'),('KMS vs Secrets Manager','AWS KMS','AWS Secrets Manager'),('CloudWatch vs CloudTrail vs Config','Amazon CloudWatch','AWS CloudTrail','AWS Config'),('SQS vs SNS vs EventBridge','Amazon SQS','Amazon SNS','Amazon EventBridge'),('Direct Connect vs VPN','AWS Direct Connect','AWS Site-to-Site VPN'),('Security Groups vs Network ACLs','Security Groups','Network ACLs'),('Internet Gateway vs NAT Gateway','Internet Gateway','NAT Gateway'),('Region vs AZ vs Edge','Region','Availability Zone','Edge location'),('Cost management tools','AWS Budgets','AWS Cost Explorer','AWS Pricing Calculator'),('EC2 purchasing options','Savings Plans','Reserved Instances','Spot Instances'),('Organizations vs Control Tower','AWS Organizations','AWS Control Tower'),('Availability vs resilience','High availability','Fault tolerance','Disaster recovery'),('Scalability vs elasticity','Horizontal scaling','Vertical scaling','Elasticity')]
save('comparisons',[dict(id=slug(g[0]),name=g[0],items=[slug(x) for x in g[1:]]) for g in groups])
arch=[
('Static website hosting','Viewer','Amazon CloudFront','Amazon S3'),('Web application on EC2','Viewer','Amazon EC2'),('Elastic web application','Viewer','Elastic Load Balancing','EC2 Auto Scaling','Amazon EC2'),('Serverless application','Client','AWS Lambda','Amazon DynamoDB'),('REST API','Client','Amazon API Gateway','AWS Lambda'),('Relational application','Amazon EC2','Amazon RDS'),('NoSQL application','AWS Lambda','Amazon DynamoDB'),('Asynchronous processing','Producer','Amazon SQS','Consumer'),('Notifications','Publisher','Amazon SNS','Subscribers'),('Event-driven architecture','Source','Amazon EventBridge','AWS Lambda'),('Content delivery','Viewer','Amazon CloudFront','Amazon S3'),('Backup and recovery','Amazon RDS','AWS Backup','Recovery vault'),('Multi-AZ application','Elastic Load Balancing','Amazon EC2','Amazon RDS'),('Hybrid network','On-premises','AWS Site-to-Site VPN','Amazon VPC'),('Monitoring and auditing','AWS resources','Amazon CloudWatch','AWS CloudTrail','AWS Config')]
save('architectures',[dict(id=slug(a[0]),name=a[0],flow=list(a[1:]),services=[slug(x) for x in a[1:] if slug(x) in {s['id'] for s in services}]) for a in arch])
save('flashcards',[dict(id=c['id'],question='What is '+c['name']+' used for?',answer=c['summary'],example=c['example']) for c in concepts])
# Use several assessment perspectives, with different related distractors.
for d,count in zip(domains,[120,150,170,60]):
 pool=[c for c in concepts if c['domain']==d['id']]
 qs=[]
 for i in range(count):
  c=pool[i%len(pool)]
  related=[x for x in pool if x!=c]
  s=next((x for x in services if x['id']==c['id']),None)
  preferred=[x for x in related if (s and x['id'] in s['related'])]
  others=rng.sample(preferred, min(3,len(preferred)))
  others+=rng.sample([x for x in related if x not in others],3-len(others))
  mode=i//len(pool)
  if mode%4==0:
   prompt='A company needs to '+c['example'][0].lower()+c['example'][1:].rstrip('.')+'. Which option best meets this requirement?'
   key='name'
  elif mode%4==1:
   prompt='Which statement best describes '+c['name']+'?'
   key='summary'
  elif mode%4==2:
   prompt='Which use case is most appropriate for '+c['name']+'?'
   key='example'
  else:
   prompt='An organization wants to '+c['summary'][0].lower()+c['summary'][1:].rstrip('.')+'. Which option should it choose?'
   key='name'
  if mode>=4:
   # paired assessment uses two distinct facts and plausible alternatives
   second=others[0]
   combo=[c,second]
   rest=[x for x in related if x!=second]
   distract=rng.sample(rest,3)
   candidates=combo+distract
   prompt='Which TWO options address these requirements: '+c['example'].lower()+'; and '+second['example'].lower()+'? (Select TWO.)'
   key='name'
  else:
   combo=[c]; candidates=[c]+others
  rng.shuffle(candidates)
  opts=[dict(id=chr(97+j),text=x[key],explanation=x['name']+' — '+x['summary']+'.') for j,x in enumerate(candidates)]
  qs.append(dict(id=d['id']+'-'+str(i+1).zfill(3),domain=d['id'],difficulty=['easy','medium','medium','hard'][i%4],conceptId=c['id'],scenarioGroupId=c['id']+'-'+str(mode),services=[x['name'] for x in candidates if x['id'] in {s['id'] for s in services}],type='multiple' if len(combo)>1 else 'single',requiredSelections=len(combo),question=prompt,options=opts,correctAnswers=[o['id'] for o,x in zip(opts,candidates) if x in combo],explanation='; '.join(x['name']+' — '+x['summary'] for x in combo),examTip='Focus on the required outcome: '+c['example']+'.',reference=c['reference']))
 save('questions/'+d['id'],qs)
# Individually authored business scenarios supplement knowledge checks.
by_name={c['name']:c for c in concepts}
for line in pathlib.Path('scripts/scenarios.tsv').read_text().splitlines():
 d,name,prompt,answer,wrong=line.split('|')
 c=by_name[name]
 path=root/('questions/'+d+'.json')
 items=json.loads(path.read_text())
 matches=[q for q in items if q['conceptId']==c['id']]
 # Preserve distinct scenario groups and every concept's coverage.
 available=[q for q in matches if '-authored' not in q['scenarioGroupId']]
 if not available:continue
 q=available[-1]
 answers=answer.split(';')
 choices=answers+wrong.split(';')
 rng.shuffle(choices)
 opts=[]
 for i,x in enumerate(choices):
  if x in by_name: explanation=by_name[x]['summary']+'.'
  elif x in answers: explanation='The customer is responsible for '+x[0].lower()+x[1:]+'.'
  else: explanation='AWS is responsible for this underlying infrastructure activity.'
  opts.append(dict(id=chr(97+i),text=x,explanation=explanation))
 q.update(question=prompt,options=opts,correctAnswers=[o['id'] for o in opts if o['text'] in answers],type='multiple' if len(answers)>1 else 'single',requiredSelections=len(answers),scenarioGroupId=c['id']+'-authored-'+q['id'],explanation=' '.join(o['explanation'] for o in opts if o['text'] in answers),services=[x for x in choices if slug(x) in {s['id'] for s in services}])
 save('questions/'+d,items)
details={}
for line in pathlib.Path('scripts/architecture-details.tsv').read_text().splitlines():
 n,summary,rationale,benefit,limitation,alternative=line.split('|')
 details[n]=dict(summary=summary,rationale=rationale,benefit=benefit,limitation=limitation,alternative=alternative)
architectures=json.loads((root/'architectures.json').read_text())
for a in architectures:a.update(details[a['name']])
save('architectures',architectures)

# Preserve the original bank and append stable IDs for supplementary exam topics.
from add_exam_supplement import append_supplement
append_supplement()
