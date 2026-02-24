export default function SqlForm({
    dialect,
    setDialect,
    question,
    setQuestion,
    schemaText,
    setSchemaText,
    onGenerate,
    loading,
}) {
    return (
        <div className="card">
            <h3 style={{ marginTop: 0 }}>Input</h3>

            <label className="label">
                Dialect
                <select value={dialect} onChange={(e) => setDialect(e.target.value)}>
                    <option value="Postgres">Postgres</option>
                    <option value="MySQL">MySQL</option>
                    <option value="SQLite">SQLite</option>
                    <option value="MSSQL">MSSQL</option>
                </select>
            </label>

            <label className="label">
                Question
                <textarea
                    rows={3}
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="e.g., Show the top 10 customers by total spend in the last 30 days"
                />
            </label>

            <label className="label">
                Schema (JSON)
                <textarea
                    rows={14}
                    value={schemaText}
                    onChange={(e) => setSchemaText(e.target.value)}
                    className="mono"
                />
            </label>

            <button onClick={onGenerate} disabled={loading}>
                {loading ? "Generating..." : "Generate SQL"}
            </button>
        </div>
    );
}