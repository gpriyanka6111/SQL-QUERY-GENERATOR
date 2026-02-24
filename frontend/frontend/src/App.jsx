import { useEffect, useMemo, useState } from "react";
import "./App.css";

const DEFAULT_SCHEMA = {
  tables: [
    { name: "customers", columns: ["id", "name"] },
    { name: "orders", columns: ["id", "customer_id", "total_amount", "created_at"] },
  ],
  relationships: [
    { fromTable: "orders", fromColumn: "customer_id", toTable: "customers", toColumn: "id" },
  ],
};

function prettyJson(obj) {
  return JSON.stringify(obj, null, 2);
}

export default function App() {
  const [dialect, setDialect] = useState("Postgres");
  const [question, setQuestion] = useState(
    "Show the top 10 customers by total spend in the last 30 days"
  );
  const [schemaText, setSchemaText] = useState(prettyJson(DEFAULT_SCHEMA));

  const [activeTab, setActiveTab] = useState("sql"); // sql | explanation | raw
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const schemaObj = useMemo(() => {
    try {
      return JSON.parse(schemaText);
    } catch {
      return null;
    }
  }, [schemaText]);

  const schemaError = useMemo(() => {
    if (schemaObj) return "";
    try {
      JSON.parse(schemaText);
      return "";
    } catch (e) {
      return e?.message || "Invalid JSON";
    }
  }, [schemaObj, schemaText]);

  useEffect(() => {
    // when new result arrives, default to SQL tab
    if (result?.sql) setActiveTab("sql");
  }, [result]);

  async function onGenerate() {
    setError("");
    setResult(null);

    if (!question.trim()) return setError("Please enter a question.");
    if (!schemaObj) return setError(`Schema JSON is invalid: ${schemaError}`);

    setLoading(true);
    try {
      const resp = await fetch("/api/sql/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dialect, question, schema: schemaObj }),
      });

      const data = await resp.json();
      if (!resp.ok) throw new Error(data?.error || data?.message || `HTTP ${resp.status}`);

      setResult(data);
    } catch (e) {
      setError(e?.message || "Failed to generate SQL.");
    } finally {
      setLoading(false);
    }
  }

  async function onCopy(text) {
    try {
      await navigator.clipboard.writeText(text || "");
    } catch {
      // ignore
    }
  }

  function onFormatSchema() {
    if (!schemaObj) return;
    setSchemaText(prettyJson(schemaObj));
  }

  return (
    <div className="page">
      <header className="topbar">
        <div>
          <div className="title">SQL Query Generator</div>
          <div className="subtitle">
            Natural language → SQL ({dialect})
          </div>
        </div>

        <div className="topbarActions">
          <select value={dialect} onChange={(e) => setDialect(e.target.value)} className="select">
            <option value="Postgres">Postgres</option>
            <option value="MySQL">MySQL</option>
            <option value="SQLite">SQLite</option>
            <option value="MSSQL">MSSQL</option>
          </select>

          <button className="btn" onClick={onGenerate} disabled={loading}>
            {loading ? "Generating..." : "Generate"}
          </button>
        </div>
      </header>

      <main className="layout">
        <section className="card">
          <div className="cardHeader">
            <div className="cardTitle">Inputs</div>
          </div>

          <label className="field">
            <div className="labelRow">
              <span>Question</span>
              <span className="hint">Be specific (time window, filters, group by)</span>
            </div>
            <textarea
              className="textarea"
              rows={4}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask a question..."
            />
          </label>

          <label className="field">
            <div className="labelRow">
              <span>Schema (JSON)</span>
              <div className="inlineActions">
                <button className="btnSecondary" onClick={onFormatSchema} disabled={!schemaObj}>
                  Format
                </button>
              </div>
            </div>

            <textarea
              className={`textarea mono ${schemaObj ? "" : "invalid"}`}
              rows={14}
              value={schemaText}
              onChange={(e) => setSchemaText(e.target.value)}
            />

            {!schemaObj && (
              <div className="inlineError">Invalid JSON: {schemaError}</div>
            )}
          </label>

          {error && <div className="errorBox"><b>Error:</b> {error}</div>}
        </section>

        <section className="card">
          <div className="cardHeader">
            <div className="cardTitle">Output</div>
            <div className="inlineActions">
              <button
                className="btnSecondary"
                onClick={() => onCopy(result?.sql)}
                disabled={!result?.sql}
              >
                Copy SQL
              </button>
            </div>
          </div>

          <div className="tabs">
            <button
              className={`tab ${activeTab === "sql" ? "active" : ""}`}
              onClick={() => setActiveTab("sql")}
            >
              SQL
            </button>
            <button
              className={`tab ${activeTab === "explanation" ? "active" : ""}`}
              onClick={() => setActiveTab("explanation")}
              disabled={!result}
            >
              Explanation
            </button>
            <button
              className={`tab ${activeTab === "raw" ? "active" : ""}`}
              onClick={() => setActiveTab("raw")}
              disabled={!result}
            >
              Raw JSON
            </button>
          </div>

          {!result && !loading && (
            <div className="placeholder">
              Click <b>Generate</b> to see results.
            </div>
          )}

          {loading && (
            <div className="placeholder">
              <div className="spinner" />
              Generating SQL…
            </div>
          )}

          {result && activeTab === "sql" && (
            <pre className="code">{result.sql}</pre>
          )}

          {result && activeTab === "explanation" && (
            <div className="textBlock">
              {result.explanation || "No explanation returned."}
              {Array.isArray(result.warnings) && result.warnings.length > 0 && (
                <div className="warnings">
                  <div className="warningsTitle">Warnings</div>
                  <ul>
                    {result.warnings.map((w, i) => <li key={i}>{w}</li>)}
                  </ul>
                </div>
              )}
            </div>
          )}

          {result && activeTab === "raw" && (
            <pre className="code">{JSON.stringify(result, null, 2)}</pre>
          )}
        </section>
      </main>
    </div>
  );
}