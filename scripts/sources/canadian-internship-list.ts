import { load } from "cheerio";
import fetch from "node-fetch";
import { parseCanadianMarkdown } from "./canadian-tech";
import { cleanText } from "./simplify";
import type { InternshipSourceAdapter, ScrapedInternship } from "./types";

const SOURCE = "canadian-internship-list";
const URL = "https://raw.githubusercontent.com/Bobwillrule/Canadian-Internship-List/main/README.md";

function displayText(value: string): string {
  return load(value).root().text();
}

export function parseCanadianInternshipList(markdown: string): ScrapedInternship[] {
  const rows = parseCanadianMarkdown(markdown, SOURCE, (cell) =>
    cell.match(/^\[[^\]]+\]\((https?:\/\/\S+)\)$/i)?.[1],
  );
  return rows.map((row) => {
    const company = displayText(row.company);
    const role = displayText(row.role);
    return {
      ...row,
      company: cleanText(company),
      role: cleanText(role),
      location: displayText(row.location),
      isFaang: company.includes("🔥") || role.includes("🔥"),
    };
  });
}

async function fetchAndParse(): Promise<ScrapedInternship[]> {
  const response = await fetch(URL, { signal: AbortSignal.timeout(15_000) });
  if (!response.ok) throw new Error(`Failed to fetch README: ${response.status} ${response.statusText}`);
  const rows = parseCanadianInternshipList(await response.text());
  if (rows.length === 0) throw new Error("No internship rows found in the README");
  return rows;
}

export const canadianInternshipListSource: InternshipSourceAdapter = { source: SOURCE, url: URL, fetchAndParse };
