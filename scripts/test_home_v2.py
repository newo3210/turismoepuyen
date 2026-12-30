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
        favorites = HOME.find("Especificá tus prestaciones favoritas")
        services = HOME.find("Servicios por categoría")
        mapped = HOME.find("data-v2-home-map")
        catalog = HOME.find("data-v2-catalog")
        itineraries = HOME.find("Itinerarios Editoriales")
        coupons = HOME.find("data-v2-catalog-tail")
        agenda = HOME.find("Agenda en Serie y Comarcal")
        footer = HOME.find("Registrá tu servicio")
        self.assertNotIn("El video de llegada sigue arriba", HOME)
        self.assertTrue(0 < search < mapped < catalog < favorites < services < itineraries < coupons < agenda < footer)

    def test_discovery_shortcuts_and_nearby_search(self):
        self.assertIn("Zona, nombre o lugar", HOME)
        self.assertIn("Mi lugar", HOME)
        self.assertIn('href="/alojamientos/?amenity=pool"', HOME)
        self.assertIn('href="/servicios/?categoria=Rem%C3%ADs"', HOME)
        self.assertIn('class="v2-pill__icon"', HOME)
        self.assertIn('class="v2-service__icon"', HOME)
        self.assertNotIn("🏊", HOME)
        self.assertNotIn("🚐", HOME)
        css = (ROOT / "mirror" / "assets" / "v2-home.css").read_text(encoding="utf-8")
        self.assertIn("background: transparent", css)
        self.assertIn("stroke: currentColor", css)
        home_js = (ROOT / "mirror" / "assets" / "v2-home.js").read_text(encoding="utf-8")
        self.assertIn("v2-coupon", home_js)
        self.assertIn("v2-coupon__expiry", home_js)
        self.assertIn("cupon=", home_js)
        self.assertIn("is-tearing", home_js)
        self.assertIn("v2-coupon__tear-right", home_js)
        self.assertNotIn("Ver ficha y recortar", home_js)
        self.assertIn("getCurrentPosition", home_js)
        self.assertIn("Cargando el catálogo", home_js)
        self.assertIn("v2-cards.js", HOME)
        self.assertIn("v2-cards.css", HOME)
        cards_js = (ROOT / "mirror" / "assets" / "v2-cards.js").read_text(encoding="utf-8")
        catalog_js = (ROOT / "mirror" / "assets" / "v2-catalog.js").read_text(encoding="utf-8")
        self.assertIn("v2-stay", cards_js)
        self.assertIn("v2-food", cards_js)
        self.assertIn("v2-activity", cards_js)
        self.assertIn("data-category", cards_js)
        self.assertIn("data-id", cards_js)
        self.assertNotIn("v2-stay__cta", cards_js)
        self.assertNotIn("v2-food__cta", cards_js)
        self.assertNotIn("v2-activity__cta", cards_js)
        self.assertIn("data-card-href", cards_js)
        self.assertNotIn("Abierto ahora", cards_js)
        self.assertNotIn("Abierto ahora", catalog_js)
        self.assertNotIn('aria-label="Contactenos"', HOME)
        self.assertIn(">Contacto</a>", HOME)
        self.assertIn("data-card-href", HOME)
        self.assertNotIn("v2-activity__cta", HOME)
        css = (ROOT / "mirror" / "assets" / "v2-home.css").read_text(encoding="utf-8")
        self.assertIn("v2-coupon:hover::before", css)
        self.assertIn("dashed", css)
        self.assertIn("scale(0.98)", css)
        self.assertIn("is-tearing", css)
        portal_css = (ROOT / "portal" / "public" / "assets" / "portal.css").read_text(encoding="utf-8")
        portal_app = (ROOT / "portal" / "public" / "assets" / "portal-app.js").read_text(encoding="utf-8")
        self.assertIn("listing__coupon-strip", portal_css)
        self.assertIn("height: 56px", portal_css)
        self.assertIn("CUPON APLICADO", portal_app)
        self.assertIn("requestedCouponId", portal_app)
        self.assertNotIn("recortar", portal_app)
        self.assertIn("v2-activity-banner", home_js)
        self.assertIn("Senderismo", home_js)
        self.assertIn("Pesca", home_js)
        self.assertIn("Piedra Pintada", home_js)
        self.assertNotIn('cardBlock("Servicios"', home_js)
        self.assertNotIn('selectHomeCards(items, "guide"', home_js)
        self.assertNotIn('selectHomeCards(items, "service"', home_js)
        self.assertIn("min-height: 220px", css)
        self.assertIn("height: 260px", css)
        banner_css = css[css.find(".v2-activity-banner img"):css.find(".v2-activity-banner__copy")]
        self.assertIn("position: absolute", banner_css)
        self.assertIn("inset: 0", banner_css)
        self.assertIn("object-fit: cover", banner_css)
        self.assertIn(".v2-activity-banner:hover", css)
        self.assertIn("translateY(-6px)", css)
        self.assertIn(".v2-activity-banner:hover img", css)
        self.assertIn("scale(1.05)", css)
        self.assertIn("prefers-reduced-motion: reduce", css)

    def test_itineraries_use_activity_poster_format(self):
        start = HOME.find('id="v2-itinerarios"')
        end = HOME.find('id="v2-agenda"')
        block = HOME[start:end]
        self.assertEqual(block.count('class="v2-activity v2-itinerary"'), 3)
        self.assertIn("v2-activity__photo", block)
        self.assertIn("v2-activity__badge", block)
        self.assertIn("data-card-href", block)
        self.assertNotIn("Ver ruta sugerida", block)
        self.assertNotIn("v2-card__action", block)
        self.assertNotIn("4.9", block)
        self.assertNotIn("Desde $", block)

    def test_food_listings_use_local_food_photos(self):
        import json

        index = json.loads((ROOT / "mirror" / "data" / "listings-index.json").read_text(encoding="utf-8"))
        food = [item for item in index["items"] if item.get("rubro") == "food" and item.get("published")]
        self.assertGreaterEqual(len(food), 6)
        for item in food:
            photo = item.get("heroPhoto") or ""
            self.assertTrue(photo.startswith("/media/gastronomia/"), item.get("slug"))
            self.assertTrue((ROOT / "mirror" / photo.lstrip("/")).is_file(), photo)
        gastronomia = json.loads((ROOT / "mirror" / "data" / "gastronomia.json").read_text(encoding="utf-8"))
        for item in gastronomia["items"]:
            self.assertTrue(str(item.get("image") or "").startswith("/media/gastronomia/"), item.get("id"))
        seed = json.loads((ROOT / "mirror" / "data" / "portal-seed.json").read_text(encoding="utf-8"))
        food_providers = {row["id"] for row in seed["providers"] if row.get("rubro") == "food"}
        food_listings = {row["id"] for row in seed["listings"] if row.get("providerId") in food_providers}
        food_photos = [row for row in seed["photos"] if row.get("listingId") in food_listings]
        self.assertTrue(food_photos)
        for row in food_photos:
            self.assertTrue(str(row.get("path") or "").startswith("/media/gastronomia/"), row.get("id"))
        credits = (ROOT / "mirror" / "media" / "gastronomia" / "CREDITOS.md").read_text(encoding="utf-8")
        self.assertIn("Wikimedia Commons", credits)
        self.assertIn("CC", credits)

    def test_footer_uses_real_social_and_contact(self):
        self.assertIn("https://www.instagram.com/turismoepuyen/", HOME)
        self.assertIn("https://www.facebook.com/muni.epu", HOME)
        self.assertIn("+54 2945 59-3910", HOME)
        self.assertIn('href="/portal/"', HOME)


if __name__ == "__main__":
    unittest.main()
