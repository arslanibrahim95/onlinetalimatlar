export function normalizeDepartmentInput(input: unknown): string[] {
  if (!input) return [];

  if (Array.isArray(input)) {
    return input
      .map((entry) => sanitize(entry))
      .filter((entry): entry is string => Boolean(entry));
  }

  if (typeof input === "string") {
    const trimmed = input.trim();
    if (!trimmed) return [];

    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed
          .map((entry) => sanitize(entry))
          .filter((entry): entry is string => Boolean(entry));
      }
    } catch {
      // not JSON, fallback to comma-separated parsing below
    }

    if (trimmed.includes(",")) {
      return trimmed
        .split(",")
        .map((part) => part.trim())
        .filter(Boolean);
    }

    return [trimmed];
  }

  return [];
}

export function ensureDepartmentList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((entry) => sanitize(entry))
      .filter((entry): entry is string => Boolean(entry));
  }

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed
          .map((entry) => sanitize(entry))
          .filter((entry): entry is string => Boolean(entry));
      }
    } catch {
      // fall through and treat as single entry
    }
    return value ? [value] : [];
  }

  if (typeof value === "object" && value !== null) {
    const maybeArray = (value as { value?: unknown }).value;
    if (Array.isArray(maybeArray)) {
      return maybeArray
        .map((entry) => sanitize(entry))
        .filter((entry): entry is string => Boolean(entry));
    }
  }

  return [];
}

function sanitize(entry: unknown): string | undefined {
  if (typeof entry === "string") {
    const trimmed = entry.trim();
    return trimmed || undefined;
  }

  if (typeof entry === "number" || typeof entry === "bigint") {
    return String(entry);
  }

  return undefined;
}
