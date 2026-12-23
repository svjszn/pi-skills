import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { stripVTControlCharacters } from "node:util";
import { standaloneCommand } from "./test/standalone-command.ts";

const entry = new URL("./dist/index.js", import.meta.url);

test("installed skills stay discoverable when disabled and toggling preserves other settings", async t => {
  const views: string[] = [];
  const f = await standaloneCommand(t, entry, "skills", async create => {
    let reload = false;
    const panel = create({ terminal: { rows: 24 }, requestRender() {}, children: [] },
      { bold: s => s, fg: (_role, s) => s }, {}, result => { reload = result === true; });
    try {
      await panel.ready;
      views.push(stripVTControlCharacters(panel.render(80).join("\n")));
      panel.handleInput(" ");
      assert.ok("whenIdle" in panel && typeof panel.whenIdle === "function");
      await panel.whenIdle();
      panel.handleInput("\x1b");
      return reload;
    } finally { panel.dispose(); }
  });
  const dir = join(f.agentDir, "skills", "fixture-skill"), settings = join(f.agentDir, "settings.json");
  mkdirSync(dir, { recursive: true });
  const text = "---\nname: fixture-skill\ndescription: Offline skill\n---\n# Test";
  writeFileSync(join(dir, "SKILL.md"), text);
  writeFileSync(settings, JSON.stringify({ theme: "dark" }));
  assert.equal(await f.run(), 1);
  assert.match(views[0], /fixture-skill/);
  assert.equal(await f.run(), 2);
  assert.match(views[1], /Disabled/);
  assert.equal(JSON.parse(readFileSync(settings, "utf8")).theme, "dark");
  assert.equal(readFileSync(join(dir, "SKILL.md"), "utf8"), text);
});

test("noninteractive search returns catalog matches without installing them", async t => {
  const f = await standaloneCommand(t, entry, "skills");
  t.mock.method(globalThis, "fetch", async (url: string) => {
    assert.equal(new URL(url).searchParams.get("q"), "offline test");
    return Response.json({ skills: [{ name: "sample", skillId: "sample", source: "fixture/skills", installs: 5 }] });
  });
  assert.equal(await f.run("offline test"), 0);
  assert.match(f.notices.join(" "), /sample/);
});
