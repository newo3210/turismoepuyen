"""Home V2 catalog turn - structure checks for the rewritten public home."""

from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]
HOME = (ROOT / "mirror" / "index.html").read_text(encoding="utf-8")


class HomeV2CatalogTurnTest(unittest.TestCase):
    def test_keeps_header_and_video_hero(self):
        self.assertIn('id="masthead"', HOME)
        self.assertIn("home-module--hero", HOME)
        self.assertIn("epuyen-header_opti_1.mp4", HOME)
        self.assertIn('id="ast-hf-menu-1-mobile"', HOME)
        self.assertIn('id="ast-mobile-popup-wrapper"', HOME)
        self.assertIn("</main><!-- #main -->", HOME)

    def test_removes_old_home_modules(self):
        for token in (
            'id="destacados-epuyen"',
            'id="mapa-epuyen"',
            'id="donde-alojarse"',
            'id="video-cultura"',
            'id="conoce-epuyen"',
            'id="piedra-pintada"',
            'id="encuentro-artesanos-mod"',
            'id="porque-epuyen"',
        ):
            self.assertNotIn(token, HOME)

    def test_catalog_order_after_video(self):
        search = HOME.find("data-v2-search")
        mapped = HOME.find("data-v2-home-map")
        catalog = HOME.find("data-v2-catalog")
        itineraries = HOME.find("Itinerarios Editoriales")
        agenda = HOME.find("Agenda en Serie y Comarcal")
        footer = HOME.find("Registrá tu servicio")
        self.assertTrue(0 < search < mapped < catalog < itineraries < agenda < footer)

    def test_footer_uses_real_social_and_contact(self):
        self.assertIn("https://www.instagram.com/turismoepuyen/", HOME)
        self.assertIn("https://www.facebook.com/muni.epu", HOME)
        self.assertIn("+54 2945 59-3910", HOME)
        self.assertIn('href="/portal/"', HOME)


if __name__ == "__main__":
    unittest.main()
