"""AI Compliance Auditor: accessibility link language and menu context."""
from html.parser import HTMLParser
from pathlib import Path
from unittest import TestCase, main

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "https://ziontechgroup.com/"
BASE = ORIGIN + "zion-ai-accessibility-auditor/"
EXPECTED = {
    "en": (BASE, None, "Zion AI Accessibility Auditor"),
    "pt": (BASE + "index-pt.html", "pt-BR", "Planejar uma revisão de acessibilidade"),
    "es": (BASE + "index-es.html", "es", "Planificar una revisión de accesibilidad"),
    "fr": (BASE + "index-fr.html", "fr", "Planifier une revue d’accessibilité"),
    "de": (BASE + "index-de.html", "de", "Eine Barrierefreiheitsprüfung planen"),
}
NATIVE = ["security-awareness-coach", "zion-ai-vendor-risk", "zion-ai-threat-modeler", "synthetic-data-lab"]
ENGLISH = [
    "ops-runbook-ai", "ai-governance-checklist", "zion-ai-chatbot-builder",
    "zion-smart-analytics-dashboard", "zion-security-shield", "zion-crm-intelligence",
    "zion-ai-workflow-automator", "zion-invoice-genius", "zion-ai-prompt-forge",
    "zion-ai-rfp-responder", "prompt-shield", "model-observatory", "ai-eval-harness",
    "rag-forge", "quantum-safe-migrator",
]


class AccessibilityLinks(HTMLParser):
    def __init__(self):
        super().__init__()
        self.current = None
        self.links = []
        self.details = 0
        self.nav = []
        self.native_links = []
        self.english_links = []
        self.page_lang = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "html":
            self.page_lang = attrs.get("lang")
        if tag == "details":
            self.details += 1
        if tag == "nav":
            self.nav.append((attrs.get("class", "").split(), attrs.get("lang")))
        if tag == "a":
            href = attrs.get("href", "")
            native = bool(self.nav and "tools" in self.nav[-1][0])
            in_english_nav = any(lang == "en" for _, lang in self.nav)
            if native:
                self.native_links.append(href)
            if self.details and in_english_nav:
                self.english_links.append(href)
            if href.startswith(BASE):
                self.current = [href, attrs.get("hreflang"), [], native, self.details, in_english_nav]

    def handle_data(self, data):
        if self.current is not None:
            self.current[2].append(data)

    def handle_endtag(self, tag):
        if tag == "a" and self.current is not None:
            href, language, label, native, details, in_english_nav = self.current
            self.links.append((href, language, "".join(label).strip(), native, details, in_english_nav))
            self.current = None
        if tag == "nav" and self.nav:
            self.nav.pop()
        if tag == "details":
            self.details -= 1


class LocalizedAccessibilityLink(TestCase):
    def test_native_accessibility_planner_destination(self):
        for locale, expected in EXPECTED.items():
            with self.subTest(locale=locale):
                path = "index.html" if locale == "en" else f"{locale}/index.html"
                parser = AccessibilityLinks()
                parser.feed((ROOT / path).read_text(encoding="utf-8"))
                suffix = "" if locale == "en" else locale + "/"
                expected_native = [ORIGIN + app + "/" + suffix for app in NATIVE]
                expected_english = [ORIGIN + app + "/" for app in ENGLISH]
                if locale == "en":
                    expected_english.insert(10, BASE)
                    context = (False, 1, True)
                else:
                    expected_native.append(expected[0])
                    context = (True, 0, False)
                self.assertEqual(parser.page_lang, "en" if locale == "en" else expected[1])
                self.assertEqual(parser.links, [expected + context])
                self.assertEqual(parser.native_links, expected_native)
                self.assertEqual(parser.english_links, expected_english)


if __name__ == "__main__":
    main()
