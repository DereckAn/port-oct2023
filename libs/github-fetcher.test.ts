import assert from "node:assert/strict";
import { test } from "node:test";
import { parseProject, parseSections, type RepoNode } from "./github-fetcher";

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
    gallery: [],
    technologies: [],
    facts: {},
    sections: [],
    repoUrl: "https://github.com/DereckAn/demo",
    demo: null,
  });
});

test("never returns a private repo", () => {
  assert.equal(parseProject({ ...repo(valid), isPrivate: true }), null);
});

test("skips a project that asks to be left out", () => {
  assert.equal(parseProject(repo(`${valid}\nportfolio: false`)), null);
  assert.notEqual(parseProject(repo(`${valid}\nportfolio: true`)), null);
});

test("skips missing, invalid and broken metadata", () => {
  assert.equal(parseProject(null), null);
  assert.equal(parseProject({ ...repo(valid), metadata: null }), null);
  assert.equal(
    parseProject(repo("title: Demo\ncategory: Web\ntype: big")),
    null,
  );
  assert.equal(parseProject(repo("title: [oops\n  : :")), null);
});

test("does not run code in the metadata", () => {
  const text = "---js\n{ title: (globalThis.hacked = true) }\n---\n";
  assert.equal(parseProject({ ...repo(valid), metadata: { text } }), null);
  assert.equal("hacked" in globalThis, false);
});

test("picks a cover that exists", () => {
  const cover = (files: string[]) =>
    parseProject(
      repo(`${valid}\nimages:\n  cover: /proj-images/main.png`, files),
    )?.cover;
  assert.equal(cover(["cover.webp", "main.png"]), `${raw}main.png`);
  assert.equal(cover(["a.png", "cover.webp"]), `${raw}cover.webp`);
  assert.equal(cover(["README.md", "my shot.png"]), `${raw}my%20shot.png`);
  assert.equal(cover(["README.md"]), null);
});

test("puts the other images in the gallery", () => {
  const project = parseProject(repo(valid, ["a.png", "cover.webp", "b.png"]));
  assert.deepEqual(project?.gallery, [`${raw}a.png`, `${raw}b.png`]);
});

test("splits the text in sections and leaves out the template", () => {
  assert.deepEqual(
    parseSections(`
# Demo

## Description

[Add your project description here]

## Key Features

- Feature 1
- Feature 2

## Challenges

### Speed

It was slow.

## Future Improvements

- [ ] Improvement 1
- [ ] Dark mode
`),
    [
      { title: "Challenges", body: "### Speed\n\nIt was slow." },
      { title: "Future Improvements", body: "- Dark mode" },
    ],
  );
  assert.deepEqual(parseSections("# Demo\nJust text"), [
    { title: "Description", body: "Just text" },
  ]);
});

test("only links to http demos", () => {
  assert.equal(
    parseProject(repo(`${valid}\ndemo: https://a.dev`))?.demo,
    "https://a.dev",
  );
  assert.equal(
    parseProject(repo(`${valid}\ndemo: "javascript:alert(1)"`))?.demo,
    null,
  );
});
