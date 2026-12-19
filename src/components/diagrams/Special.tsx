import { useTranslation } from "../../hooks/progress";
import {
  ArrowDown,
  ArrowRight,
  Database,
  Globe,
  Server,
  Shield,
  Mail,
  Plus,
  Check,
  RotateCcw,
} from "lucide-react";
import { useState } from "react";
const classes = [
  ["Standard", "Frequent", "Higher", "Milliseconds", "Active content"],
  [
    "Intelligent-Tiering",
    "Variable",
    "Automatic tiering",
    "Depends on tier",
    "Unknown access pattern",
  ],
  [
    "Standard-IA",
    "Infrequent",
    "Lower",
    "Milliseconds",
    "Long-lived infrequent data",
  ],
  [
    "One Zone-IA",
    "Infrequent",
    "Lower",
    "Milliseconds",
    "Recreatable data; one AZ",
  ],
  [
    "Glacier Instant Retrieval",
    "Rare",
    "Lower",
    "Milliseconds",
    "Rarely accessed archives",
  ],
  [
    "Glacier Flexible Retrieval",
    "Rare",
    "Lower",
    "Minutes to hours",
    "Archives",
  ],
  [
    "Glacier Deep Archive",
    "Very rare",
    "Lowest",
    "Hours",
    "Long-term retention",
  ],
];
export default function Special({ name }: { name: string }) {
  const t = useTranslation();
  const [on, setOn] = useState(false);
  const [selected, setSelected] = useState("Public subnet");
  const [size, setSize] = useState(1);
  const [messages, setMessages] = useState<number[]>([]);
  const [processed, setProcessed] = useState(0);
  const [nextMessage, setNextMessage] = useState(1);
  const tier = classes.find((row) => row[0] === selected) ?? classes[0];
  if (name === "Vertical scaling")
    return (
      <section className="card lesson-section">
        <h3>{t("Resize one instance")}</h3>
        <p>
          {t(
            "Change the illustrative capacity of a single machine. The instance count stays at one.",
          )}
        </p>
        <div className="vertical-demo">
          <div
            className="vertical-machine"
            style={{ transform: "scale(" + (0.85 + size * 0.14) + ")" }}
          >
            <Server size={64} strokeWidth={1.5} />
          </div>
          <div className="capacity-values">
            <span>{t("1 instance")}</span>
            <strong>{size * 2} vCPU</strong>
            <strong>{size * 4} GB RAM</strong>
          </div>
        </div>
        <label className="demand-control diagram-config">
          {t("Illustrative capacity")}{" "}
          <input
            aria-label={t("Illustrative instance capacity")}
            type="range"
            min="1"
            max="4"
            value={size}
            onChange={(e) => setSize(+e.target.value)}
          />
          <strong>{size * 2} vCPU</strong>
        </label>
        <p>
          {t(
            "Increasing resources on one machine is scale up. Actual EC2 instance types have fixed supported configurations; resizing may require restart or replacement.",
          )}
        </p>
      </section>
    );
  if (name === "Amazon SQS")
    return (
      <section className="card lesson-section">
        <h3>{t("Try a message queue")}</h3>
        <p>
          {t(
            "Send work faster than a consumer can process it, then process queued messages one by one. This simplified example illustrates buffering.",
          )}
        </p>
        <div className="queue-demo">
          <div className="queue-endpoint">
            <Server size={30} />
            <strong>{t("Producer")}</strong>
          </div>
          <ArrowRight className="queue-arrow" size={25} />
          <div className="message-queue">
            <div className="flex items-center justify-between">
              <strong>{t("Messages waiting")}</strong>
              <span className="badge">{messages.length}</span>
            </div>
            <div className="message-slots">
              {messages.length ? (
                messages.map((id) => (
                  <span className="queue-message" key={id}>
                    <Mail size={18} />
                    <small>#{id}</small>
                  </span>
                ))
              ) : (
                <span className="queue-empty">{t("Queue is empty")}</span>
              )}
            </div>
          </div>
          <ArrowRight className="queue-arrow" size={25} />
          <div className="queue-endpoint">
            <Check size={30} />
            <strong>{t("Consumer")}</strong>
            <small>
              {processed} {t("processed")}
            </small>
          </div>
        </div>
        <div className="lesson-actions">
          <button
            className="primary"
            disabled={messages.length >= 8}
            onClick={() => {
              setMessages((xs) => [...xs, nextMessage]);
              setNextMessage((n) => n + 1);
            }}
          >
            <Plus size={17} /> {t("Send message")}
          </button>
          <button
            className="secondary"
            disabled={!messages.length}
            onClick={() => {
              setMessages((xs) => xs.slice(1));
              setProcessed((n) => n + 1);
            }}
          >
            {t("Process one")}
          </button>
          <button
            className="icon-button"
            aria-label={t("Reset message queue")}
            onClick={() => {
              setMessages([]);
              setProcessed(0);
              setNextMessage(1);
            }}
          >
            <RotateCcw size={17} />
          </button>
        </div>
        <p>
          {t(
            "In real SQS, a consumer receives and deletes a successfully processed message. Standard queues may deliver messages more than once or out of order.",
          )}
        </p>
      </section>
    );
  if (/^(S3 Storage Classes|Amazon S3 Glacier)$/.test(name))
    return (
      <div className="card lesson-section">
        <h3>{t("Explore storage classes")}</h3>
        <p>
          {t(
            "Select a class to compare the access pattern and retrieval behavior. Exact prices and retrieval options depend on the class and Region.",
          )}
        </p>
        <div className="storage-tiers">
          {classes.map((row) => (
            <button
              key={row[0]}
              className={
                "storage-tier " + (tier[0] === row[0] ? "selected" : "")
              }
              aria-pressed={tier[0] === row[0]}
              onClick={() => setSelected(row[0])}
            >
              <Database size={25} />
              <strong>{t(row[0])}</strong>
              <small>
                {t(row[1])} {t("access")}
              </small>
            </button>
          ))}
        </div>
        <div className="tier-details" key={tier[0]}>
          <div>
            <small>{t("Retrieval")}</small>
            <strong>{t(tier[3])}</strong>
          </div>
          <div>
            <small>{t("Relative storage cost")}</small>
            <strong>{t(tier[2])}</strong>
          </div>
          <div>
            <small>{t("Typical use")}</small>
            <strong>{t(tier[4])}</strong>
          </div>
        </div>
        <div className="overflow-auto">
          <table className="comparison-table">
            <thead>
              <tr>
                {[
                  "Class",
                  "Access",
                  "Relative storage cost",
                  "Retrieval",
                  "Typical purpose",
                ].map((x) => (
                  <th key={x}>{t(x)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {classes.map((row) => (
                <tr key={row[0]}>
                  {row.map((x) => (
                    <td key={x}>{t(x)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          {t(
            "Minimum storage durations, retrieval charges and availability characteristics vary by class.",
          )}
        </p>
      </div>
    );
  if (name === "Amazon VPC")
    return (
      <div className="card lesson-section network-demo">
        <h3>{t("Network boundaries and routes")}</h3>
        <p>{t("Select a component to understand its role in the VPC.")}</p>
        <div className="vpc-diagram">
          <Globe size={30} />
          <span>{t("Internet")}</span>
          <ArrowDown />
          <button
            onClick={() => setSelected("Internet Gateway")}
            className={
              "node " + (selected === "Internet Gateway" ? "selected" : "")
            }
          >
            <Globe size={30} /> {t("Internet Gateway")}
          </button>
          <div className="boundary">
            <span>{t("AWS Region")}</span>
            <div className="boundary">
              <span>VPC</span>
              <div className="subnet-grid">
                <div className="boundary subnet">
                  <span>{t("Public subnet")}</span>
                  <button
                    className={"node " + (selected === "EC2" ? "selected" : "")}
                    onClick={() => setSelected("EC2")}
                  >
                    <Server />
                    {t("Public EC2")}
                  </button>
                  <button
                    className={
                      "node " + (selected === "NAT Gateway" ? "selected" : "")
                    }
                    onClick={() => setSelected("NAT Gateway")}
                  >
                    <Shield />
                    {t("NAT Gateway")}
                  </button>
                </div>
                <ArrowRight />
                <div className="boundary subnet">
                  <span>{t("Private subnet")}</span>
                  <button
                    className={
                      "node " + (selected === "Private EC2" ? "selected" : "")
                    }
                    onClick={() => setSelected("Private EC2")}
                  >
                    <Server />
                    {t("Private EC2")}
                  </button>
                  <button
                    className={"node " + (selected === "RDS" ? "selected" : "")}
                    onClick={() => setSelected("RDS")}
                  >
                    <Database />
                    RDS
                  </button>
                </div>
              </div>
              <p>{t("Security groups control resource-level traffic.")}</p>
            </div>
          </div>
        </div>
        <p key={selected} className="answer-explanation">
          {t(
            (
              {
                "Internet Gateway":
                  "Public resources with appropriate routes and public IP addresses can communicate with the internet.",
                "NAT Gateway":
                  "Private IPv4 resources initiate outbound connections through the NAT gateway in a public subnet.",
                EC2: "A web server in a public subnet can receive permitted internet requests.",
                "Private EC2":
                  "Private workloads have no direct internet route.",
                RDS: "Database access can be restricted to the application security group.",
                "Public subnet":
                  "A public subnet has a route to an internet gateway.",
              } as Record<string, string>
            )[selected],
          )}
        </p>
      </div>
    );
  if (/Availability Zone|Multi-AZ|High availability|Fault tolerance/.test(name))
    return (
      <div className="card lesson-section availability-demo">
        <h3>{t("Simulate an Availability Zone outage")}</h3>
        <div className="availability-entry">
          <Globe size={27} />
          <span>{t("Incoming requests")}</span>
          <ArrowDown size={20} />
          <div className="availability-balancer">
            <Server size={25} /> {t("Load balancer")}
          </div>
          <ArrowDown size={20} />
        </div>
        <div className="boundary">
          <span>{t("AWS Region")}</span>
          <div className="subnet-grid">
            <div className={"boundary subnet " + (on ? "failed" : "")}>
              <span>{t("Availability Zone A")}</span>
              <Server size={40} />
              <p className={on ? "danger" : "green"}>
                {on ? t("Unavailable") : t("Healthy instance")}
              </p>
            </div>
            <div className="boundary subnet">
              <span>{t("Availability Zone B")}</span>
              <Server size={40} />
              <p className="green">{t("Healthy instance")}</p>
            </div>
          </div>
        </div>
        <button className="secondary mt-3" onClick={() => setOn(!on)}>
          {on ? t("Restore AZ A") : t("Simulate AZ A outage")}
        </button>
        <p>
          {on
            ? t(
                "Requests can be routed to healthy resources in AZ B when configured correctly.",
              )
            : t(
                "Distribute resources across AZs to reduce impact of a single failure.",
              )}
        </p>
      </div>
    );
  if (
    /On-Demand Instances|Savings Plans|Reserved Instances|Spot Instances/.test(
      name,
    )
  )
    return (
      <div className="card mt-4">
        <h3>{t("Illustrative relative compute costs")}</h3>
        <p>
          {t("Example values only, not AWS prices or guaranteed discounts.")}
        </p>
        {[
          [t("On-Demand"), 100],
          [t("Reserved commitment"), 65],
          [t("Savings Plans commitment"), 65],
          [t("Spot (interruptible)"), 30],
        ].map(([label, n]) => (
          <div key={label} className="price-row">
            <span>{label}</span>
            <div className="progress">
              <div style={{ width: n + "%" }} />
            </div>
            <span>{n}</span>
          </div>
        ))}
      </div>
    );
  return null;
}
