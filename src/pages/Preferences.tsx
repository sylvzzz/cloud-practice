import { useTranslation } from "../hooks/progress";
import { Download, Moon, Sun, Upload, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import Heading from "../components/learning/Heading";
import { useProgress } from "../hooks/progress";
import { initial, validProgress } from "../utils/data";
export default function Preferences() {
  const t = useTranslation();
  const { p, set } = useProgress();
  const [msg, setMsg] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  return (
    <>
      <Heading
        eyebrow={t("YOUR WORKSPACE")}
        title={t("Settings")}
        description={t("Manage local study data and appearance.")}
      />
      <div className="card setup settings-group">
        <h3>{t("Appearance")}</h3>
        <label>
          {t("Language")}
          <select
            aria-label={t("Language")}
            value={p.language ?? "en"}
            onChange={(e) => {
              const language = e.target.value === "pt" ? "pt" : "en";
              set((x) => ({ ...x, language }));
            }}
          >
            <option value="en">{t("English")}</option>
            <option value="pt">{t("Portuguese")}</option>
          </select>
        </label>
        <p>
          {t(
            "The selected language applies to the entire platform, including study content and exams.",
          )}
        </p>
        <button
          className="secondary"
          onClick={() =>
            set((x) => ({ ...x, theme: x.theme === "dark" ? "light" : "dark" }))
          }
        >
          {p.theme === "dark" ? <Sun /> : <Moon />} {t("Switch theme")}
        </button>
        <h3>{t("Study data")}</h3>
        <button
          className="secondary"
          onClick={() => {
            const a = document.createElement("a");
            a.href = URL.createObjectURL(
              new Blob([JSON.stringify(p, null, 2)], {
                type: "application/json",
              }),
            );
            a.download = "aws-cloud-progress.json";
            a.click();
            URL.revokeObjectURL(a.href);
          }}
        >
          <Download size={18} /> {t("Export progress")}
        </button>
        <button
          className="secondary"
          onClick={() => fileInput.current?.click()}
        >
          <Upload size={18} /> {t("Import progress")}
        </button>
        <input
          ref={fileInput}
          hidden
          aria-label={t("Import progress file")}
          type="file"
          accept=".json"
          onChange={async (e) => {
            try {
              const file = e.target.files?.[0];
              if (!file) return;
              const data = JSON.parse(await file.text());
              if (!validProgress(data)) throw Error();
              set((x) => ({ ...data, language: data.language ?? x.language }));
              setMsg("Progress imported.");
            } catch {
              setMsg("Invalid progress file.");
            } finally {
              e.target.value = "";
            }
          }}
        />
        <button
          className="secondary danger"
          onClick={() => {
            if (confirm(t("Reset all study progress?")))
              set({ ...initial, theme: p.theme, language: p.language });
          }}
        >
          <Trash2 size={18} /> {t("Reset progress")}
        </button>
        <p role="status">{t(msg)}</p>
      </div>
    </>
  );
}
