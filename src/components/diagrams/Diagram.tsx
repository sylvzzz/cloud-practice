import { useTranslation } from "../../hooks/progress";
import {
  Activity,
  ArrowDown,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Code2,
  Database,
  Globe,
  HardDrive,
  Layers,
  Mail,
  Network,
  Pause,
  Play,
  RotateCcw,
  Server,
  Shield,
  User,
  Workflow,
} from "lucide-react";
import { useEffect, useState } from "react";
import { concepts, services } from "../../utils/data";
import learningDetails from "../../data/learning-details.json";

const details = learningDetails as Record<
  string,
  { how: string; flow?: string[] }
>;

function nodeIcon(name: string) {
  if (
    /user|client|viewer|employee|customer|producer|publisher|developer/i.test(
      name,
    )
  )
    return User;
  if (/database|RDS|DynamoDB|Aurora|Redshift|Neptune|SQL/i.test(name))
    return Database;
  if (/storage|bucket|EBS|EFS|S3|file|backup|vault|disk/i.test(name))
    return HardDrive;
  if (
    /security|policy|IAM|permission|encrypt|key|firewall|shield|WAF/i.test(name)
  )
    return Shield;
  if (/queue|message|topic|SNS|SQS|notification|email/i.test(name)) return Mail;
  if (
    /internet|gateway|edge|DNS|Route 53|CloudFront|network|VPC|subnet|load balanc/i.test(
      name,
    )
  )
    return Network;
  if (/instance|EC2|host|server|compute|machine/i.test(name)) return Server;
  if (/code|function|Lambda|deploy|application/i.test(name)) return Code2;
  if (/metric|alarm|monitor|log|event|CloudWatch/i.test(name)) return Activity;
  if (/region|global|location/i.test(name)) return Globe;
  if (/container|task|group|cluster|layer/i.test(name)) return Layers;
  if (/rule|operation|workflow|process/i.test(name)) return Workflow;
  return Cloud;
}

const roleDescriptions: Record<string, string> = {
  viewer: "The person or browser requesting content.",
  client: "The application initiating a request.",
  "client requests":
    "Incoming requests create work that can be distributed across available application instances.",
  demand:
    "A demand signal, such as utilization, can inform how much capacity is needed.",
  "aws geography":
    "AWS infrastructure is organized into geographic Regions and their Availability Zones.",
  "availability zone a":
    "A separate failure domain containing independent infrastructure within the Region.",
  "availability zone b":
    "Another failure domain in the same Region, used for redundant deployment.",
  "activity and state":
    "Different signals describe operational performance, API activity and resource configurations.",
  "nfs access": "Compatible clients mount the shared file system over NFS.",
  "allow or deny":
    "The result of the applicable policy evaluation determines whether the request can proceed.",
  "restore when required":
    "For archived objects that require restoration, a restore request makes a retrievable copy available according to the selected retrieval option.",
  user: "The person or application initiating an action.",
  producer: "Creates a work message independently of the consumer.",
  consumer:
    "Retrieves the work item, processes it and acknowledges completion.",
  publisher: "Sends an event or notification to the messaging service.",
  queue: "Buffers messages until a worker is available to process them.",
  topic:
    "Receives a publication and distributes it to each configured subscription.",
  "edge cache":
    "Serves a cached response close to viewers. A miss reaches the origin.",
  origin: "Holds the original content retrieved when the edge needs it.",
  "load balancer": "Distributes requests across healthy targets.",
  "scaling policy":
    "Uses configured demand signals to adjust desired capacity.",
  "ec2 group": "A group of instances whose capacity is managed together.",
  "guest os": "The operating system and packages managed by the EC2 customer.",
  "sql endpoint": "The application connects here and submits SQL queries.",
  "event bus": "Receives events and evaluates routing rules.",
  policy: "Defines actions, resources and conditions that determine access.",
  function: "Runs deployed application logic when invoked.",
  "s3 bucket": "The named container for objects and their metadata.",
  "objects and keys": "Data is stored as objects, each addressed by a key.",
};

export default function Diagram({
  flow,
  name,
  onNode,
}: {
  flow: string[];
  name: string;
  onNode?: (id: string) => void;
}) {
  const t = useTranslation();
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [count, setCount] = useState(2);
  const [mode, setMode] = useState("Amazon EC2");
  const [allowed, setAllowed] = useState(false);
  const [cached, setCached] = useState(false);
  const [completed, setCompleted] = useState(false);

  const subject = concepts.find((c) => c.name === name);
  const detail = subject ? details[subject.id] : undefined;
  const shared = name === "Shared responsibility model";
  const scaling =
    /^(EC2 Auto Scaling|Elastic web application|Elastic Load Balancing|Horizontal scaling)$/.test(
      name,
    );
  const fanout = /Amazon SNS|^Notifications$/.test(name);
  const monitoring = name === "Monitoring and auditing";
  const sharedFiles = name === "Amazon EFS";
  const availability =
    /^(Region|Availability Zone|High availability|Fault tolerance)$/.test(name);
  const iam = name === "AWS IAM";
  const cdn = /CloudFront|Content delivery|Static website hosting/.test(name);
  const branch = scaling || fanout || monitoring || sharedFiles || availability;
  const sourceFlow = detail?.flow ?? flow;
  const nodes = shared
    ? [
        "Customer: Data and access",
        mode === "Amazon EC2"
          ? "Customer: Guest OS and applications"
          : mode === "Amazon S3"
            ? "Customer: Bucket access configuration"
            : mode === "Amazon RDS"
              ? "Customer: Database users and schema"
              : "Customer: Function code and permissions",
        mode === "Amazon EC2"
          ? "AWS: Hypervisor and hosts"
          : mode === "Amazon RDS"
            ? "AWS: Database engine and OS maintenance"
            : mode === "AWS Lambda"
              ? "AWS: Execution environment and hosts"
              : "AWS: Storage platform",
        "AWS: Physical facilities",
      ]
    : scaling
      ? [
          name === "EC2 Auto Scaling" ? "Demand" : "Client requests",
          name === "EC2 Auto Scaling" ? "Scaling policy" : "Load balancer",
          ...Array.from({ length: count }, (_, i) => "EC2 instance " + (i + 1)),
        ]
      : fanout
        ? [
            "Publisher",
            "SNS topic",
            "SQS subscriber",
            "Lambda subscriber",
            "Email subscriber",
          ]
        : monitoring
          ? [
              "AWS resources",
              "Activity and state",
              "Amazon CloudWatch",
              "AWS CloudTrail",
              "AWS Config",
            ]
          : sharedFiles
            ? [
                "Shared EFS file system",
                "NFS access",
                "EC2 instance 1",
                "EC2 instance 2",
                "EC2 instance 3",
              ]
            : availability
              ? [
                  name === "Region" || name === "Availability Zone"
                    ? "AWS geography"
                    : "Client requests",
                  name === "Region" || name === "Availability Zone"
                    ? "AWS Region"
                    : "Load balancer",
                  "Availability Zone A",
                  "Availability Zone B",
                ]
              : sourceFlow;
  const last =
    iam && !allowed
      ? Math.min(1, nodes.length - 1)
      : cdn && cached
        ? Math.min(1, nodes.length - 1)
        : branch
          ? Math.min(2, nodes.length - 1)
          : nodes.length - 1;
  const current = Math.min(active, nodes.length - 1);
  const selectedNode = nodes[current];
  const aliases: Record<string, string> = {
    "Load balancer": "Elastic Load Balancing",
    "SNS topic": "Amazon SNS",
    "Shared EFS file system": "Amazon EFS",
    "Edge cache": "Amazon CloudFront",
    "AWS Region": "Region",
  };
  function serviceFor(label: string) {
    return (
      services.find((s) => s.name === (aliases[label] ?? label)) ||
      (/^EC2 instance/.test(label)
        ? services.find((s) => s.id === "amazon-ec2")
        : undefined)
    );
  }
  const selected = concepts.find(
    (c) => c.name === (aliases[selectedNode] ?? selectedNode),
  );
  const selectedService = serviceFor(selectedNode);
  const explanation =
    selected?.summary ??
    roleDescriptions[selectedNode?.toLowerCase()] ??
    (shared
      ? current < 2
        ? "This part stays under the customer's responsibility."
        : "AWS operates this component for the selected service."
      : /^EC2 instance/.test(selectedNode)
        ? "An independent compute instance handles its share of the workload."
        : selectedNode?.endsWith("subscriber")
          ? "This configured subscription receives a copy of the published message."
          : null);

  useEffect(() => {
    if (!playing) return;
    if (active >= last) {
      setPlaying(false);
      setCompleted(true);
      return;
    }
    const timer = window.setTimeout(() => setActive((i) => i + 1), 900);
    return () => window.clearTimeout(timer);
  }, [playing, active, last]);

  const reset = () => {
    setPlaying(false);
    setActive(0);
    setCompleted(false);
  };
  function choose(index: number) {
    setPlaying(false);
    setCompleted(false);
    setActive(index);
    const service = serviceFor(nodes[index]);
    if (service) onNode?.(service.id);
  }
  function togglePlay() {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (completed || active >= last) setActive(0);
    setCompleted(false);
    setPlaying(true);
  }
  function renderNode(label: string, index: number) {
    const Icon = nodeIcon(label);
    const iconKind =
      Icon === Database || Icon === HardDrive
        ? "storage"
        : Icon === Shield
          ? "security"
          : Icon === Network || Icon === Globe
            ? "network"
            : Icon === Server || Icon === Code2 || Icon === Layers
              ? "compute"
              : Icon === Mail || Icon === Workflow || Icon === Activity
                ? "integration"
                : "neutral";
    const reached =
      playing || completed
        ? index <= current || (branch && current === 2 && index >= 2)
        : index < current;
    const highlighted =
      index === current ||
      (branch && (playing || completed) && current === 2 && index >= 2);
    return (
      <button
        key={label}
        type="button"
        className={
          "flow-node " +
          (highlighted ? "flow-node-active " : "") +
          (reached ? "flow-node-reached " : "") +
          (shared
            ? index < 2
              ? "responsibility-customer"
              : "responsibility-aws"
            : "")
        }
        onClick={() => choose(index)}
        aria-pressed={index === current}
      >
        <span className="flow-node-icon" data-kind={iconKind}>
          <Icon size={34} strokeWidth={1.6} />
        </span>
        <span className="flow-node-label">{t(label)}</span>
        {highlighted && (
          <span className="flow-node-indicator" aria-hidden="true" />
        )}
      </button>
    );
  }
  function connector(index: number) {
    return (
      <span
        aria-hidden="true"
        className={
          "flow-connector " +
          (index <= current ? "flow-connector-lit " : "") +
          (playing && index === current + 1 ? "flow-connector-moving" : "")
        }
      >
        <ArrowRight size={17} />
        <span />
      </span>
    );
  }
  const outcome = iam
    ? allowed
      ? "Access allowed in this simplified policy example."
      : "Access denied because no allow grants the action."
    : cdn
      ? cached
        ? "Cache hit. The edge serves the response without contacting the origin."
        : "Cache miss. The request travels to the origin for the content."
      : scaling
        ? "Requests can be spread across the healthy instances. Auto Scaling adjusts capacity when configured."
        : fanout
          ? "Each configured subscription receives the publication independently."
          : monitoring
            ? "Metrics, API history and configuration records serve different monitoring purposes."
            : sharedFiles
              ? "All configured clients can mount the same shared file hierarchy using NFS."
              : availability
                ? "Availability Zones are independent failure domains within the Region. Redundant workloads can reduce the impact of a localized failure."
                : "Walkthrough complete. Select any component to explore it again.";

  return (
    <section
      className="diagram learning-diagram"
      aria-label={t(name) + t(" interactive walkthrough")}
    >
      <div className="diagram-heading">
        <div>
          <h3>{t("Visual walkthrough")}</h3>
          <p>
            {shared
              ? t("Explore the division of responsibilities.")
              : t("Follow the process or select a component to inspect it.")}
          </p>
        </div>
        <span className="badge">{t("Illustrative model")}</span>
      </div>
      {(shared || scaling || iam || cdn) && (
        <div className="diagram-config">
          {shared && (
            <label>
              {t("Service")}{" "}
              <select
                value={mode}
                onChange={(e) => {
                  setMode(e.target.value);
                  reset();
                }}
              >
                {["Amazon EC2", "Amazon RDS", "AWS Lambda", "Amazon S3"].map(
                  (x) => (
                    <option key={x}>{x}</option>
                  ),
                )}
              </select>
            </label>
          )}
          {scaling && (
            <label className="demand-control">
              {t("Instance capacity")}{" "}
              <input
                type="range"
                min="1"
                max="5"
                value={count}
                onChange={(e) => {
                  setCount(+e.target.value);
                  reset();
                }}
              />
              <strong>
                {count} {t("instances")}
              </strong>
            </label>
          )}
          {iam && (
            <label>
              <input
                type="checkbox"
                checked={allowed}
                onChange={(e) => {
                  setAllowed(e.target.checked);
                  reset();
                }}
              />{" "}
              {t("Allow access in policy")}
            </label>
          )}
          {cdn && (
            <label>
              <input
                type="checkbox"
                checked={cached}
                onChange={(e) => {
                  setCached(e.target.checked);
                  reset();
                }}
              />{" "}
              {t("Object already cached")}
            </label>
          )}
        </div>
      )}
      <div className="flow-canvas">
        {shared ? (
          <div className="responsibility-grid">
            <div className="responsibility-group">
              <strong>{t("Security in the cloud")}</strong>
              {nodes.slice(0, 2).map(renderNode)}
            </div>
            <div className="responsibility-group">
              <strong>{t("Security of the cloud")}</strong>
              {nodes.slice(2).map((n, i) => renderNode(n, i + 2))}
            </div>
          </div>
        ) : branch ? (
          <div className="branch-flow">
            <div className="branch-source">
              <div className="branch-input">
                {renderNode(nodes[0], 0)}
                {connector(1)}
              </div>
              {renderNode(nodes[1], 1)}
            </div>
            <div
              className={
                "branch-stem " +
                (current >= 2 ? "branch-lit " : "") +
                (playing && current === 1 ? "branch-moving" : "")
              }
            >
              <ArrowDown size={20} />
              <span />
            </div>
            <div
              className={"branch-targets " + (current >= 2 ? "branch-lit" : "")}
            >
              {nodes.slice(2).map((n, i) => (
                <div className="branch-target" key={n}>
                  <span className="branch-line" />
                  {renderNode(n, i + 2)}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flow-track">
            {nodes.map((node, i) => (
              <div className="flow-track-item" key={node + i}>
                {i > 0 && connector(i)}
                {renderNode(node, i)}
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="walkthrough-toolbar">
        <button className="primary" onClick={togglePlay}>
          {playing ? <Pause size={17} /> : <Play size={17} />}
          {playing
            ? t("Pause")
            : completed
              ? t("Replay")
              : t("Play walkthrough")}
        </button>
        <div className="walkthrough-steps">
          <button
            className="icon-button"
            aria-label={t("Previous step")}
            disabled={current === 0}
            onClick={() => choose(current - 1)}
          >
            <ChevronLeft size={20} />
          </button>
          <span>
            {branch && current >= 2
              ? t("Parallel components")
              : t("Step ") +
                (current + 1) +
                t(" of ") +
                (branch ? 3 : nodes.length)}
          </span>
          <button
            className="icon-button"
            aria-label={t("Next step")}
            disabled={current === nodes.length - 1}
            onClick={() => choose(current + 1)}
          >
            <ChevronRight size={20} />
          </button>
          <button
            className="icon-button"
            aria-label={t("Reset walkthrough")}
            onClick={reset}
          >
            <RotateCcw size={17} />
          </button>
        </div>
      </div>
      <div className="walkthrough-progress" aria-hidden="true">
        <div
          style={{
            transform:
              "scaleX(" + (completed ? 1 : (current + 1) / nodes.length) + ")",
          }}
        />
      </div>
      <div className="diagram-caption" aria-live="polite">
        <div className="step-explanation" key={selectedNode}>
          <div>
            <small>
              {t("STEP")} {current + 1}
            </small>
            <h4>{t(selectedNode)}</h4>
          </div>
          <div>
            <p>
              {t(
                explanation ||
                  detail?.how ||
                  "This component is part of the illustrated architecture.",
              )}
            </p>
            {selectedService && (
              <a
                className="orange text-sm"
                href={selectedService.reference}
                target="_blank"
                rel="noreferrer"
              >
                {t("Read service documentation ↗")}
              </a>
            )}
          </div>
        </div>
        {completed && (
          <div className="walkthrough-outcome">
            <Check size={18} />
            <span>{t(outcome)}</span>
          </div>
        )}
      </div>
    </section>
  );
}
