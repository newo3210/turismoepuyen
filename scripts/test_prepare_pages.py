"""Pages rewrite tests - keep JS regex flags and real site paths distinct."""

from __future__ import annotations

import unittest

from prepare_pages import prefix_base


# Rewrite cases - GitHub Pages project base used by the public preview.
BASE = "/turismoepuyen"


class PrefixBaseTests(unittest.TestCase):
    # JS regex flags - a quote inside /"/ must not turn /g into a site path.
    def test_js_regex_flags_stay_intact(self) -> None:
        source = '.replace(/"/g, "&quot;");'
        self.assertEqual(prefix_base(source, BASE, ".js"), source)

    # Character-class flags - directory escaping keeps /g after the closing quote.
    def test_js_character_class_flags_stay_intact(self) -> None:
        source = """return String(value ?? "").replace(/[&<>"']/g, (char) => {"""
        self.assertEqual(prefix_base(source, BASE, ".js"), source)

    # Site paths - HTML and JS URLs still receive the project base.
    def test_site_paths_receive_pages_base(self) -> None:
        self.assertEqual(
            prefix_base('href="/alojamientos/"', BASE, ".html"),
            'href="/turismoepuyen/alojamientos/"',
        )
        self.assertEqual(
            prefix_base('return siteBase() + "/portal/";', BASE, ".js"),
            'return siteBase() + "/turismoepuyen/portal/";',
        )
        self.assertEqual(
            prefix_base('food: "/gastronomia/"', BASE, ".js"),
            'food: "/turismoepuyen/gastronomia/"',
        )


if __name__ == "__main__":
    unittest.main()
