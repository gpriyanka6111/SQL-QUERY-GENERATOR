export async function generateSql({ dialect, question, schema }) {
    const resp = await fetch("/api/sql/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dialect, question, schema }),
    });

    let data = null;
    try {
        data = await resp.json();
    } catch {
        // ignore
    }

    if (!resp.ok) {
        throw new Error(data?.error || data?.message || `Request failed (HTTP ${resp.status})`);
    }

    return data;
}