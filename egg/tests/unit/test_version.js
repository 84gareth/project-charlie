// The version is stamped on every file the page loads, so the iPad fetches
// new copies. Forgot `python3 tools/stamp.py`? This fails.
import { test, assert } from "../framework.js";
import { VERSION } from "../../js/version.js";

test("index.html is stamped with the current version", async () => {
  const html = await (await fetch("../index.html", { cache: "no-store" })).text();
  const map = JSON.parse(/<script type="importmap">([\s\S]*?)<\/script>/.exec(html)[1]).imports;
  for (const f of ["main", "version", "rules", "art", "input", "controls"]) {
    assert.eq(map[`./js/${f}.js`], `./js/${f}.js?v=${VERSION}`, f);
  }
  assert.ok(html.includes(`js/main.js?v=${VERSION}"`));
});
