import assert from "node:assert/strict";
import { test } from "node:test";
import { parseProject, type RepoNode } from "./github-fetcher";

const repo = (frontmatter: string, files: string[] = []): RepoNode => ({
  name: "demo",
  url: "https://github.com/DereckAn/demo",
  isPrivate: false,
  metadata: { text: `---\n${frontmatter}\n---\n# Demo` },
  images: { entries: files.map((name) => ({ name })) },
});
const valid = "title: Demo\ncategory: Web\ntype: small";
const raw = "https://raw.githubusercontent.com/DereckAn/demo/HEAD/proj-images/";

test("reads a valid project", () => {
  assert.deepEqual(parseProject(repo(valid)), {
    name: "demo",
    title: "Demo",
    category: "Web",
    type: "small",
    cover: null,
    href: "https://github.com/DereckAn/demo",
  });
});

test("never returns a private repo", () => {
  assert.equal(parseProject({ ...repo(valid), isPrivate: true }), null);
});

test("skips missing, invalid and broken metadata", () => {
  assert.equal(parseProject(null), null);
  assert.equal(parseProject({ ...repo(valid), metadata: null }), null);
  assert.equal(parseProject(repo("title: Demo\ncategory: Web\ntype: big")), null);
  assert.equal(parseProject(repo("title: [oops\n  : :")), null);
});

test("does not run code in the metadata", () => {
  const text = "---js\n{ title: (globalThis.hacked = true) }\n---\n";
  assert.equal(parseProject({ ...repo(valid), metadata: { text } }), null);
  assert.equal("hacked" in globalThis, false);
});

test("picks a cover that exists", () => {
  const cover = (files: string[]) =>
    parseProject(repo(`${valid}\nimages:\n  cover: /proj-images/main.png`, files))?.cover;
  assert.equal(cover(["cover.webp", "main.png"]), `${raw}main.png`);
  assert.equal(cover(["a.png", "cover.webp"]), `${raw}cover.webp`);
  assert.equal(cover(["README.md", "my shot.png"]), `${raw}my%20shot.png`);
  assert.equal(cover(["README.md"]), null);
});

test("only links to http demos", () => {
  assert.equal(parseProject(repo(`${valid}\ndemo: https://a.dev`))?.href, "https://a.dev");
  assert.equal(
    parseProject(repo(`${valid}\ndemo: "javascript:alert(1)"`))?.href,
    "https://github.com/DereckAn/demo",
  );
});
