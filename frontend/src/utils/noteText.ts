export function extractPlainText(html: string): string {
  if (!html) {
    return "";
  }
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, "text/html");
    return (doc.body.textContent ?? "").replace(/\s+/g, " ").trim();
  } catch {
    return html.replace(/<[^<>]*>/g, " ").replace(/\s+/g, " ").trim();
  }
}
