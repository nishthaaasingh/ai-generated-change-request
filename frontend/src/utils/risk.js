// Freshservice returns priority/impact as numeric codes
// (1 = Low, 2 = Medium, 3 = High, 4 = Urgent for priority;
// 1 = Low, 2 = Medium, 3 = High for impact), not text — this
// normalizes either numbers or strings before comparing.
export const PRIORITY_MAP = { 1: "low", 2: "medium", 3: "high", 4: "urgent" };
export const IMPACT_MAP = { 1: "low", 2: "medium", 3: "high" };

export function normalize(value, map) {
  if (value === null || value === undefined) return "";
  if (map[value] !== undefined) return map[value];
  return String(value).toLowerCase();
}

export function riskLevel(ticket) {
  const p = normalize(ticket.priority, PRIORITY_MAP);
  const i = normalize(ticket.impact, IMPACT_MAP);

  if (p.includes("urgent") || p.includes("high") || i.includes("high")) {
    return { label: "High risk", bg: "#FEE9E9", fg: "#DC2626" };
  }
  if (p.includes("medium") || i.includes("medium")) {
    return { label: "Medium risk", bg: "#FEF3C7", fg: "#D97706" };
  }
  return { label: "Low risk", bg: "#E9FBF0", fg: "#16A34A" };
}

export function labelFor(value, map, fallback = "—") {
  if (map[value]) {
    const w = map[value];
    return w[0].toUpperCase() + w.slice(1);
  }
  return value || fallback;
}
