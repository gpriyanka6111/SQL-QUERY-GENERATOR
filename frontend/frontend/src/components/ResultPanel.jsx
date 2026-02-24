export default function ResultPanel({ result }) {
    async function copySql() {
        try {
            await navigator.clipboard.writeText(result?.sql || "");
        } catch {
            // ignore
        }
    }

    return (
        <div className="card">
            <div className="row">
                <h3 style={{ margin: 0 }}>Output</h3>
                <button onClick={copySql} disabled={!result?.sql}>
                    Copy SQL
                </button>
            </div>

            <div className="block">
                <div className="muted">SQL</div>
                <pre className="code">{result.sql}</pre>
            </div>

            <div className="block">
                <div className="muted">Explanation</div>
                <div>{result.explanation}</div>
            </div>

            <details className="block">
                <summary className="muted">Params</summary>
                <pre className="code">{JSON.stringify(result.params ?? {}, null, 2)}</pre>
            </details>

            {Array.isArray(result.warnings) && result.warnings.length > 0 && (
                <details className="block">
                    <summary className="muted">Warnings</summary>
                    <ul>
                        {result.warnings.map((w, i) => (
                            <li key={i}>{w}</li>
                        ))}
                    </ul>
                </details>
            )}
        </div>
    );
}