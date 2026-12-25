import { expect, test } from "vitest";
import * as aboutFile from "../content/about";
import * as ask from "../content/ask";
import * as detect from "../content/detect";
import * as intro from "../content/intros";
import * as journey from "../content/journey";
import * as life from "../content/life";
import * as now from "../content/now";
import * as posts from "../content/posts";
import * as projects from "../content/projects";
import * as siteFile from "../content/site";
import * as tools from "../content/tools";
import * as work from "../content/work";

const strings = (v: unknown): string[] =>
  typeof v === "string" ? [v.replace(/^\d{4}-\d{2}-\d{2}$/, "")] : // a post's date is not a phone number
   v && typeof v === "object" ? Object.values(v).flatMap(strings) : [];
const allStrings = strings([aboutFile, ask, detect, intro, journey, life, now, posts, projects, siteFile, tools, work]);
const { intros } = intro;
const { site } = siteFile;

const BANNED = /sample|placeholder|preview|your photo|real site|lorem|@|\+?\d[\d ()-]{7,}\d/i;

test("no placeholder words, emails or phone numbers", () => {
  for (const s of allStrings) expect(s, s).not.toMatch(BANNED);
});
test("four intros in order", () => {
  expect(intros.map((i) => i.label)).toEqual(["Anyone", "Recruiter", "Engineer", "Friend"]);
});
test("recruiter intro does not read as job hunting", () => {
  expect(intros[1].text).not.toMatch(/looking for|open to work|available|hire me/i);
});
test("contact links are the two approved ones", () => {
  expect(site.linkedin).toBe("https://www.linkedin.com/in/ming-jie-chok/");
  expect(site.github).toBe("https://github.com/JackyChok");
});
