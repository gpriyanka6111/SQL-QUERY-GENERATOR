package com.example.sqlgen.util;

import java.util.Locale;
import java.util.Set;

public final class SqlSafetyValidator {

    private SqlSafetyValidator() {
    }

    /**
     * Result returned to the controller.
     * ok(): whether SQL is safe
     * message(): reason if not ok
     * sql(): sanitized SQL (trimmed; optional trailing ';' handling)
     */
    public record Result(boolean ok, String message, String sql) {
        public static Result ok(String fixedSql) {
            return new Result(true, "", fixedSql);
        }

        public static Result invalid(String message) {
            return new Result(false, message, "");
        }
    }

    private static final Set<String> FORBIDDEN = Set.of(
            "insert", "update", "delete", "drop", "truncate", "alter", "create", "merge",
            "grant", "revoke", "exec", "execute", "call", "do",
            "copy", "load", "outfile");

    /**
     * Validates the SQL is read-only and safe, and returns a "fixed" SQL string.
     * Rules:
     * - Exactly one statement
     * - SELECT only
     * - Semicolons allowed only as a single trailing ';' (optional)
     */
    public static Result validateAndFix(String sql) {
        if (sql == null || sql.isBlank()) {
            return Result.invalid("SQL is empty.");
        }

        String trimmed = sql.trim();

        // Simple hardening: disallow SQL comments (often used in injection tricks)
        if (trimmed.contains("--") || trimmed.contains("/*") || trimmed.contains("*/")) {
            return Result.invalid("Comments are not allowed.");
        }

        // Semicolon rule: allow 0 or 1 trailing semicolon only; forbid any in the
        // middle
        int firstSemi = trimmed.indexOf(';');
        if (firstSemi != -1) {
            boolean onlyTrailing = firstSemi == trimmed.length() - 1 && trimmed.lastIndexOf(';') == firstSemi;
            if (!onlyTrailing) {
                return Result.invalid("Semicolons are only allowed as a single trailing ';' at the end of the query.");
            }

            // IMPORTANT:
            // Your earlier validator rejected semicolons. Your new requirement is to
            // "include semicolons".
            // Keep it allowed, but for consistent downstream checks we validate using a
            // version without ';'
            // and then return the ORIGINAL trimmed SQL (with trailing ';') as fixed SQL.
            String withoutTrailing = trimmed.substring(0, trimmed.length() - 1).trim();
            Result inner = validateSingleSelectNoForbidden(withoutTrailing);
            return inner.ok() ? Result.ok(trimmed) : inner;
        }

        // No semicolon present; validate as-is
        Result inner = validateSingleSelectNoForbidden(trimmed);
        return inner.ok() ? Result.ok(trimmed) : inner;
    }

    private static Result validateSingleSelectNoForbidden(String s) {
        String lower = s.toLowerCase(Locale.ROOT);

        // Must be SELECT (allow leading parentheses)
        String scan = lower.stripLeading();
        while (scan.startsWith("(")) {
            scan = scan.substring(1).stripLeading();
        }
        if (!scan.startsWith("select")) {
            return Result.invalid("Only SELECT queries are allowed.");
        }

        // Forbid keywords as standalone words
        for (String kw : FORBIDDEN) {
            if (containsWord(lower, kw)) {
                return Result.invalid("Forbidden keyword detected: " + kw);
            }
        }

        return Result.ok(s.trim());
    }

    /**
     * Checks if 'word' appears as a standalone word in 's' (not part of another
     * identifier).
     * Example: blocks "drop" but not "dropdown".
     */
    private static boolean containsWord(String s, String word) {
        int idx = 0;
        while (true) {
            idx = s.indexOf(word, idx);
            if (idx == -1)
                return false;

            boolean leftOk = idx == 0 || (!Character.isLetterOrDigit(s.charAt(idx - 1)) && s.charAt(idx - 1) != '_');
            int end = idx + word.length();
            boolean rightOk = end >= s.length() || (!Character.isLetterOrDigit(s.charAt(end)) && s.charAt(end) != '_');

            if (leftOk && rightOk)
                return true;
            idx = end;
        }
    }
}