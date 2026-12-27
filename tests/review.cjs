const assert = require('node:assert/strict');
const {test} = require('node:test');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const read = file => readFileSync(join(__dirname, '..', file), 'utf8');
const languages = ['', 'pt/', 'fr/', 'de/', 'es/'];
const suite = ["ai-compliance-auditor", "security-awareness-coach", "zion-ai-vendor-risk", "zion-ai-threat-modeler"];
for (const path of languages) {
  const page = read(path + 'index.html');
  test((path || 'en') + ' review form, translations and related apps', () => {
    assert.equal(page.match(/type="checkbox"/g).length, 4);
    assert.equal(page.match(/aria-current="page"/g).length, 1);
    const header = page.match(/<header>[\s\S]*?<\/header>/)[0];
    assert.equal(header.match(/<a [^>]*hreflang=/g).length, 5);
    assert.equal(page.match(/<a [^>]*hreflang=/g).length, path ? 6 : 5);
    assert.match(page, /method="dialog"/);
    for (const app of suite) {
      assert.ok(page.includes('https://ziontechgroup.com/' + app + '/' + path + '"'));
    }
    assert.ok(page.includes('/discovery/#dq'));
    assert.doesNotMatch(page, /discovery-written-pilot-brief|\$99/);
    assert.doesNotMatch(read('review.js'), /fetch\(|localStorage|innerHTML|XMLHttpRequest/);
  });
}
