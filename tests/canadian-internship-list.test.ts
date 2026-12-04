import { describe, expect, it } from "vitest";
import { parseCanadianInternshipList } from "../scripts/sources/canadian-internship-list";

describe("parseCanadianInternshipList", () => {
  it("parses linked listings, continuation companies, entities, dates, and ranking markers", () => {
    const markdown = `| Company | Role | Location | Apply | Posted |
| --- | --- | --- | --- | --- |
| Example &amp; Co. | Software Intern | Montreal, QC | [Apply](https://example.com/jobs/software) | Dec 3, 2026 |
| ↳ | 🔥 Data &amp; Analytics Intern | Toronto, ON | [Apply](https://example.com/jobs/data_(intern)?ref=list) | — |`;

    expect(parseCanadianInternshipList(markdown)).toEqual([
      {
        source: "canadian-internship-list",
        company: "Example & Co.",
        role: "Software Intern",
        location: "Montreal, QC",
        applicationLink: "https://example.com/jobs/software",
        postedAt: new Date("2026-12-03T12:00:00.000Z"),
        isFaang: false,
      },
      {
        source: "canadian-internship-list",
        company: "Example & Co.",
        role: "Data & Analytics Intern",
        location: "Toronto, ON",
        applicationLink: "https://example.com/jobs/data_(intern)?ref=list",
        postedAt: undefined,
        isFaang: true,
      },
    ]);
  });

  it("skips entries without an HTTP or HTTPS application link", () => {
    const markdown = `| Company | Role | Location | Apply | Posted |
| --- | --- | --- | --- | --- |
| Example | Software Intern | Toronto, ON | Closed | Dec 3, 2026 |
| Example | Data Intern | Toronto, ON | [Apply](/internal) | Dec 3, 2026 |`;

    expect(parseCanadianInternshipList(markdown)).toEqual([]);
  });
});
