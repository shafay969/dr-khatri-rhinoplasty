#!/usr/bin/env python3
"""Offline tests for monitoring correctness, bounded crawling and URL isolation."""

import io
import json
import unittest
from unittest.mock import patch, Mock
from urllib.error import HTTPError

import seo_monitor as monitor


def html(url=monitor.ORIGIN + "/", robots="index,follow", json_ld='{"@type":"WebPage"}'):
    return f'''<!doctype html><html><head><title>Page {url}</title>
    <meta name="description" content="Description {url}">
    <meta name="robots" content="{robots}"><link rel="canonical" href="{url}">
    <script type="application/ld+json">{json_ld}</script></head><body>
    <h1>Consultation information</h1><p>{"Public information. " * 20}</p>
    <a href="/contact">Contact</a><a href="tel:+923001234567">Phone</a>
    <a href="https://wa.me/923001234567">WhatsApp</a></body></html>'''


def fetched(url, body=None, status=200, content_type="text/html"):
    return {"url": url, "status": status, "body": html(url) if body is None else body,
            "headers": {"content-type": content_type, "x-content-type-options": "nosniff"},
            "redirects": [], "error": None, "elapsed_ms": 15}


def sitemap(urls):
    return '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + ''.join('<url><loc>' + u + '</loc></url>' for u in urls) + '</urlset>'


class URLSafetyTests(unittest.TestCase):
    def test_only_exact_https_production_origin_can_be_requested(self):
        self.assertEqual(monitor.allowed_url(monitor.ORIGIN), monitor.ORIGIN + "/")
        for value in ["http://drvijaykhatri.com/", "https://www.drvijaykhatri.com/", "https://localhost/",
                      "https://127.0.0.1/", "https://169.254.169.254/latest/meta-data", "https://drvijaykhatri.com.evil.test/",
                      "https://user:password@drvijaykhatri.com/", "https://drvijaykhatri.com@evil.test/",
                      "https://drvijaykhatri.com:8443/", monitor.ORIGIN + "/?token=secret",
                      monitor.ORIGIN + "/#fragment", monitor.ORIGIN + "/\nheader", monitor.ORIGIN + "\\@evil.test/"]:
            with self.subTest(value=value), self.assertRaises(monitor.UnsafeURL): monitor.allowed_url(value)

    def test_relative_links_are_resolved_but_external_or_query_links_are_not_requested(self):
        base = monitor.ORIGIN + "/blog/post"
        self.assertEqual(monitor.internal_link(base, "../guide#steps"), monitor.ORIGIN + "/guide")
        self.assertEqual(monitor.internal_link(base, "/contact#map"), monitor.ORIGIN + "/contact")
        for value in ["#steps", "mailto:test@example.com", "tel:+923001234567", "https://example.com/",
                      "//127.0.0.1/", "/booking?email=patient@example.com", "https://x:y@drvijaykhatri.com/contact"]:
            self.assertIsNone(monitor.internal_link(base, value))

    @patch("seo_monitor.socket.getaddrinfo")
    def test_private_dns_address_is_rejected(self, lookup):
        lookup.return_value = [(2, 1, 6, "", ("127.0.0.1", 443))]
        with self.assertRaises(monitor.UnsafeURL): monitor.public_dns()

    @patch("seo_monitor.public_dns")
    def test_offsite_redirect_is_blocked_before_second_request(self, _dns):
        fetcher = monitor.Fetcher(delay=0, retries=0)
        response = HTTPError(monitor.ORIGIN, 302, "redirect", {"Location": "https://secret:password@169.254.169.254/"}, io.BytesIO(b""))
        fetcher.opener = Mock()
        fetcher.opener.open.side_effect = response
        result = fetcher.get(monitor.ORIGIN + "/")
        self.assertIn("Redirect blocked", result["error"])
        self.assertNotIn("password", json.dumps(result))
        self.assertEqual(fetcher.opener.open.call_count, 1)

    def test_http_request_budget_is_enforced(self):
        fetcher = monitor.Fetcher(delay=0, budget=0)
        fetcher.opener = Mock()
        result = fetcher.get(monitor.ORIGIN + "/")
        self.assertIn("budget exhausted", result["error"])
        fetcher.opener.open.assert_not_called()


class SitemapTests(unittest.TestCase):
    def test_valid_namespace_and_urls(self):
        self.assertEqual(monitor.parse_sitemap(sitemap([monitor.ORIGIN + "/"])), ("urlset", [monitor.ORIGIN + "/"]))

    def test_invalid_xml_empty_duplicates_and_external_urls_are_rejected(self):
        for body in ["<urlset>", "<html>not XML sitemap</html>", '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"/>',
                     sitemap([monitor.ORIGIN + "/", monitor.ORIGIN + "/"]), sitemap(["https://example.com/"]),
                     sitemap(["https://user:password@drvijaykhatri.com/"]),
                     '<!DOCTYPE urlset [<!ENTITY x "expanded">]><urlset>&x;</urlset>']:
            with self.subTest(body=body), self.assertRaises(ValueError): monitor.parse_sitemap(body)


class GoogleRobotsTests(unittest.TestCase):
    def rules(self, text):
        return monitor.GoogleRobotsRules(text.splitlines())

    def test_specific_disallow_beats_earlier_global_allow_and_rule_order_is_irrelevant(self):
        for rules in ["Allow: /\nDisallow: /rhinoplasty", "Disallow: /rhinoplasty\nAllow: /"]:
            parsed = self.rules("User-agent: *\n" + rules)
            self.assertFalse(parsed.can_fetch("Googlebot", monitor.ORIGIN + "/rhinoplasty"))
            self.assertTrue(parsed.can_fetch("Googlebot", monitor.ORIGIN + "/about"))

    def test_longer_allow_and_allow_tie_are_honored(self):
        parsed = self.rules("User-agent: *\nDisallow: /rhinoplasty\nAllow: /rhinoplasty/recovery\nDisallow: /contact\nAllow: /contact")
        self.assertFalse(parsed.can_fetch("Googlebot", monitor.ORIGIN + "/rhinoplasty/risks"))
        self.assertTrue(parsed.can_fetch("Googlebot", monitor.ORIGIN + "/rhinoplasty/recovery"))
        self.assertTrue(parsed.can_fetch("Googlebot", monitor.ORIGIN + "/contact"))

    def test_path_matching_is_case_sensitive_and_supports_wildcard_and_terminal_anchor(self):
        parsed = self.rules("User-agent: *\nDisallow: /blog/*/draft$\nDisallow: /Contact")
        for path in ["/blog/one/draft", "/blog/one/two/draft", "/blog//draft", "/Contact"]:
            with self.subTest(path=path): self.assertFalse(parsed.can_fetch("Googlebot", monitor.ORIGIN + path))
        for path in ["/blog/one/draft/final", "/blog/one/Draft", "/contact"]:
            with self.subTest(path=path): self.assertTrue(parsed.can_fetch("Googlebot", monitor.ORIGIN + path))

    def test_googlebot_group_replaces_wildcard_group_and_merges_repeated_specific_groups(self):
        parsed = self.rules("User-agent: *\nDisallow: /\nUser-agent: gOoGlEbOt\nAllow: /\nDisallow: /booking\nUser-agent: Googlebot\nDisallow: /contact")
        self.assertTrue(parsed.can_fetch("Googlebot", monitor.ORIGIN + "/rhinoplasty"))
        self.assertFalse(parsed.can_fetch("Googlebot", monitor.ORIGIN + "/booking"))
        self.assertFalse(parsed.can_fetch("Googlebot", monitor.ORIGIN + "/contact"))
        self.assertFalse(parsed.can_fetch("Otherbot", monitor.ORIGIN + "/rhinoplasty"))

    def test_other_google_crawler_purpose_does_not_block_googlebot_web(self):
        parsed = self.rules("User-agent: Googlebot-Image\nDisallow: /\nUser-agent: *\nAllow: /")
        self.assertTrue(parsed.can_fetch("Googlebot", monitor.ORIGIN + "/"))
        self.assertFalse(parsed.can_fetch("Googlebot-Image", monitor.ORIGIN + "/"))

    def test_most_specific_crawler_group_is_selected(self):
        parsed = self.rules("User-agent: Googlebot\nDisallow: /\nUser-agent: Googlebot-News\nAllow: /")
        self.assertFalse(parsed.can_fetch("Googlebot", monitor.ORIGIN + "/"))
        self.assertTrue(parsed.can_fetch("Googlebot-News", monitor.ORIGIN + "/"))

    def test_comments_empty_rules_sitemap_and_adjacent_user_agents(self):
        parsed = self.rules("\ufeffUSER-AGENT: Googlebot\nSitemap: " + monitor.ORIGIN + "/sitemap.xml\nUser-agent: Otherbot\nDisallow: /contact # private section\nAllow: \nDisallow: ")
        self.assertFalse(parsed.can_fetch("Googlebot", monitor.ORIGIN + "/contact"))
        self.assertFalse(parsed.can_fetch("Otherbot", monitor.ORIGIN + "/contact"))
        self.assertTrue(parsed.can_fetch("Googlebot", monitor.ORIGIN + "/"))
        self.assertEqual(parsed.site_maps(), [monitor.ORIGIN + "/sitemap.xml"])

    def test_equivalent_utf8_percent_escapes_and_reserved_slashes(self):
        parsed = self.rules("User-agent: *\nDisallow: /鼻\nDisallow: /revision\nDisallow: /a%2Fb")
        self.assertFalse(parsed.can_fetch("Googlebot", monitor.ORIGIN + "/%E9%BC%BB"))
        self.assertFalse(parsed.can_fetch("Googlebot", monitor.ORIGIN + "/%72evision"))
        self.assertFalse(parsed.can_fetch("Googlebot", monitor.ORIGIN + "/a%2fb"))
        self.assertTrue(parsed.can_fetch("Googlebot", monitor.ORIGIN + "/a/b"))

    def test_official_wildcard_precedence_examples(self):
        for disallow, expected in [("/*.htm", False), ("/*.ph", True)]:
            parsed = self.rules("User-agent: *\nAllow: /page\nDisallow: " + disallow)
            path = "/page.htm" if disallow.endswith("htm") else "/page.php5"
            self.assertEqual(parsed.can_fetch("Googlebot", monitor.ORIGIN + path), expected)


class HTMLTests(unittest.TestCase):
    def test_good_page(self):
        result = monitor.page_analysis(monitor.ORIGIN + "/", fetched(monitor.ORIGIN + "/"))
        self.assertEqual(result["issues"], [])
        self.assertEqual(result["raw_json_ld_count"], 1)
        self.assertEqual(result["consultation"]["malformed"], 0)

    def test_svg_accessibility_titles_do_not_count_as_document_titles(self):
        url = monitor.ORIGIN + "/"
        body = html(url).replace("</body>", '<svg role="img"><title>Clinic logo</title></svg><svg><title>Phone icon</title></svg></body>')
        result = monitor.page_analysis(url, fetched(url, body))
        self.assertEqual(result["title"], "Page " + url)
        self.assertNotIn("Expected one nonempty raw HTML title", result["issues"])

    def test_missing_head_title_is_not_hidden_by_svg_title(self):
        url = monitor.ORIGIN + "/"
        body = html(url).replace("<title>Page " + url + "</title>", "").replace("</body>", '<svg><title>Clinic logo</title></svg></body>')
        result = monitor.page_analysis(url, fetched(url, body))
        self.assertIsNone(result["title"])
        self.assertIn("Expected one nonempty raw HTML title", result["issues"])

    def test_missing_consultation_channels_on_key_routes_are_reported_only_after_successful_fetch(self):
        for path in ["/", "/booking", "/contact", "/contact/"]:
            url = monitor.ORIGIN + path
            body = html(url).replace('<a href="tel:+923001234567">Phone</a>', '').replace('<a href="https://wa.me/923001234567">WhatsApp</a>', '')
            result = monitor.page_analysis(url, fetched(url, body))
            self.assertTrue(any("No telephone/WhatsApp consultation links" in e for e in result["issues"]), path)
        url = monitor.ORIGIN + "/blog/post"
        result = monitor.page_analysis(url, fetched(url, body))
        self.assertFalse(any("No telephone/WhatsApp consultation links" in e for e in result["issues"]))
        missing = fetched(monitor.ORIGIN + "/", "", status=None)
        missing["error"] = "Network unavailable"
        self.assertFalse(any("No telephone/WhatsApp consultation links" in e for e in monitor.page_analysis(monitor.ORIGIN + "/", missing)["issues"]))

    def test_noindex_from_meta_or_response_header_is_detected(self):
        page = fetched(monitor.ORIGIN + "/", html(robots="noindex, follow"))
        self.assertIn("NOINDEX directive detected", monitor.page_analysis(monitor.ORIGIN + "/", page)["issues"])
        page = fetched(monitor.ORIGIN + "/")
        page["headers"]["x-robots-tag"] = "googlebot: noindex"
        self.assertIn("NOINDEX directive detected", monitor.page_analysis(monitor.ORIGIN + "/", page)["issues"])

    def test_malformed_json_ld_is_not_silently_accepted(self):
        page = fetched(monitor.ORIGIN + "/", html(json_ld="{bad json}"))
        self.assertEqual(monitor.page_analysis(monitor.ORIGIN + "/", page)["json_ld_syntax_errors"], 1)

    def test_csr_is_reported_as_raw_html_limit_not_proof_of_absent_schema(self):
        page = fetched(monitor.ORIGIN + "/", '<html><head><title>App</title></head><body><div id="root"></div></body></html>')
        result = monitor.page_analysis(monitor.ORIGIN + "/", page)
        self.assertIn("browser rendering inspection required", " ".join(result["issues"]))
        self.assertIn("do not prove absence", result["structured_data_limit"])

    def test_network_failure_does_not_invent_missing_metadata_or_website_downtime(self):
        page = fetched(monitor.ORIGIN + "/", "", status=None)
        page["error"] = "DNS policy blocked this measurement"
        result = monitor.page_analysis(monitor.ORIGIN + "/", page)
        self.assertFalse(result["http_measurement_complete"])
        self.assertEqual(len(result["issues"]), 1)
        self.assertIn("Measurement incomplete", result["issues"][0])

    def test_consultation_validation_does_not_make_external_requests(self):
        result = monitor.consultation_links(["https://wa.me/+923001234567", "https://wa.me/923001234567", "tel:invalid"])
        self.assertEqual(result["malformed"], 2)
        self.assertEqual(result["whatsapp_links"], 2)
        self.assertIn("no messages", result["live_delivery"])

    def test_redirects_to_other_routes_and_multiple_hops_are_reported(self):
        page = fetched(monitor.ORIGIN + "/")
        page["redirects"] = [{"status": 301, "url": monitor.ORIGIN + "/contact"}]
        self.assertIn("Unexpected redirect to a different route", monitor.page_analysis(monitor.ORIGIN + "/", page)["issues"])
        page["redirects"].append({"status": 302, "url": monitor.ORIGIN + "/about"})
        self.assertIn("Redirect chain has more than one hop", monitor.page_analysis(monitor.ORIGIN + "/", page)["issues"])


class FakeFetcher:
    def __init__(self): self.calls = 0
    def get(self, url):
        self.calls += 1
        monitor.allowed_url(url)
        if url.endswith("robots.txt"):
            return fetched(url, "User-agent: *\nAllow: /\nSitemap: " + monitor.ORIGIN + "/sitemap.xml\n", content_type="text/plain")
        if url.endswith("sitemap.xml"):
            return fetched(url, sitemap([monitor.ORIGIN + p for p in monitor.IMPORTANT_PATHS]), content_type="application/xml")
        if url.endswith("/__seo-monitor-not-found__"): return fetched(url, "Not found", status=404)
        if url.endswith("build-info.json"): return fetched(url, json.dumps({"commit": "a" * 40}), content_type="application/json")
        return fetched(url)


class EndToEndFixtureTests(unittest.TestCase):
    @patch("seo_monitor.tls_check", return_value={"verified": True, "days_remaining": 60})
    def test_specific_robots_block_and_missing_consultation_create_high_findings(self, _tls):
        class RegressedFetcher(FakeFetcher):
            def get(self, url):
                result = super().get(url)
                if url.endswith("robots.txt"):
                    result["body"] += "Disallow: /rhinoplasty\n"
                if url == monitor.ORIGIN + "/booking":
                    result["body"] = result["body"].replace('<a href="tel:+923001234567">Phone</a>', '').replace('<a href="https://wa.me/923001234567">WhatsApp</a>', '')
                return result
        with patch("seo_monitor.Fetcher", RegressedFetcher): report = monitor.run_monitor()
        self.assertTrue(any(i["priority"] == "P0" and "Googlebot blocked" in i["message"] and "/rhinoplasty" in i["message"] for i in report["issues"]))
        self.assertTrue(any(i["priority"] == "P1" and "No telephone/WhatsApp consultation links" in i["message"] and "/booking" in i["message"] for i in report["issues"]))

    @patch("seo_monitor.Fetcher", FakeFetcher)
    @patch("seo_monitor.tls_check", return_value={"verified": True, "days_remaining": 60})
    def test_report_uses_verified_marker_and_never_invents_search_or_web_vitals_data(self, _tls):
        report = monitor.run_monitor()
        self.assertEqual(report["summary"]["issue_count"], 0)
        self.assertEqual(report["production_commit"], "a" * 40)
        self.assertEqual(report["summary"]["pages_checked"], 9)
        self.assertNotIn("clicks", report)
        self.assertNotIn("lcp", report)
        self.assertIn("Actual Google indexing", monitor.markdown_report(report))
        self.assertEqual(report["summary"]["site_issue_count"], 0)
        self.assertEqual(report["summary"]["measurement_issue_count"], 0)
        self.assertEqual(report["measurement_status"], "complete")
        self.assertEqual(monitor.monitor_exit_code(report, True), 0)

    @patch("seo_monitor.Fetcher", FakeFetcher)
    @patch("seo_monitor.tls_check", return_value={"verified": True, "days_remaining": 60})
    def test_low_page_limit_labels_measurement_incomplete(self, _tls):
        report = monitor.run_monitor(max_urls=1)
        self.assertEqual(len(report["pages"]), 1)
        self.assertTrue(any("truncated" in i["message"] for i in report["issues"]))
        self.assertFalse(report["measurement_complete"])

    @patch("seo_monitor.tls_check", return_value={"verified": False, "measurement_complete": False, "error": "TLS measurement unavailable"})
    def test_blocked_environment_is_not_a_confirmed_production_outage(self, _tls):
        class BlockedFetcher:
            def __init__(self): self.calls = 0; self.cache = {}
            def get(self, url):
                result = fetched(url, "", status=None)
                result["error"] = "DNS policy blocked this measurement"
                self.cache[url] = result
                return result
        with patch("seo_monitor.Fetcher", BlockedFetcher): report = monitor.run_monitor()
        self.assertFalse(report["measurement_complete"])
        self.assertEqual(report["summary"]["pages_checked"], 0)
        self.assertFalse(any(i["priority"] == "P0" for i in report["issues"]))
        self.assertTrue(all(v is None for v in report["security_headers_present"].values()))
        self.assertEqual(report["summary"]["site_issue_count"], 0)
        self.assertEqual(report["summary"]["measurement_issue_count"], report["summary"]["issue_count"])
        self.assertTrue(all(i["kind"] == "measurement" for i in report["issues"]))
        self.assertIn("overall website health is unverified", monitor.markdown_report(report))
        self.assertEqual(monitor.monitor_exit_code(report, True), 2)
        self.assertEqual(monitor.monitor_exit_code(report, False), 0)

    @patch("seo_monitor.socket.getaddrinfo", return_value=[(2, 1, 6, "", ("127.0.0.1", 443))])
    @patch("seo_monitor.build_opener")
    def test_dns_guard_prevents_requests_and_reports_measurement_failure(self, opener, _lookup):
        report = monitor.run_monitor()
        opener.return_value.open.assert_not_called()
        self.assertEqual(report["http_requests"], 0)
        self.assertEqual(report["summary"]["pages_checked"], 0)
        self.assertEqual(report["summary"]["site_issue_count"], 0)
        self.assertGreater(report["summary"]["measurement_issue_count"], 0)
        self.assertEqual(monitor.monitor_exit_code(report, True), 2)

    @patch("seo_monitor.tls_check", return_value={"verified": True, "days_remaining": 60})
    def test_partial_measurement_preserves_confirmed_noindex_and_unknown_links(self, _tls):
        class PartialFetcher(FakeFetcher):
            def __init__(self): super().__init__(); self.cache = {}
            def get(self, url):
                result = super().get(url)
                if url == monitor.ORIGIN + "/contact":
                    result = fetched(url, "", status=None)
                    result["error"] = "DNS measurement blocked"
                if url == monitor.ORIGIN + "/rhinoplasty":
                    result["body"] = html(url, robots="noindex,follow")
                self.cache[url] = result
                return result
        with patch("seo_monitor.Fetcher", FakeFetcher): previous = monitor.run_monitor()
        with patch("seo_monitor.Fetcher", PartialFetcher): report = monitor.run_monitor(previous=previous)
        self.assertFalse(report["measurement_complete"])
        self.assertTrue(any(i["kind"] == "site" and i["priority"] == "P0" and "NOINDEX" in i["message"] for i in report["issues"]))
        self.assertGreater(report["summary"]["measurement_issue_count"], 0)
        self.assertEqual(report["internal_links"]["broken"], [])
        self.assertEqual([p["url"] for p in report["internal_links"]["unmeasured"]], [monitor.ORIGIN + "/contact"])
        self.assertFalse(any(p["url"] == monitor.ORIGIN + "/contact" for p in report["metadata_changes"]))
        self.assertEqual(monitor.monitor_exit_code(report, True), 1)

    @patch("seo_monitor.tls_check", return_value={"verified": True, "days_remaining": 60})
    def test_measured_404_link_remains_a_website_finding(self, _tls):
        class MissingLinkFetcher(FakeFetcher):
            def get(self, url):
                return fetched(url, "Not found", status=404) if url == monitor.ORIGIN + "/contact" else super().get(url)
        with patch("seo_monitor.Fetcher", MissingLinkFetcher): report = monitor.run_monitor()
        self.assertTrue(report["measurement_complete"])
        self.assertEqual(report["internal_links"]["unmeasured"], [])
        self.assertEqual(report["internal_links"]["broken"][0]["status"], 404)
        self.assertTrue(any(i["kind"] == "site" and "Broken internal links" in i["message"] for i in report["issues"]))
        self.assertEqual(monitor.monitor_exit_code(report, True), 1)

    @patch("seo_monitor.Fetcher", FakeFetcher)
    @patch("seo_monitor.tls_check", return_value={"verified": True, "days_remaining": 60})
    def test_metadata_comparison_skips_incomplete_previous_samples(self, _tls):
        previous = monitor.run_monitor()
        previous["pages"][0].update(http_measurement_complete=False, title=None, description=None, canonicals=[])
        previous["pages"][1].update(status=404, title=None)
        report = monitor.run_monitor(previous=previous)
        self.assertEqual(report["metadata_changes"], [])
        previous = monitor.run_monitor()
        previous["pages"][0]["title"] = "Old homepage title"
        report = monitor.run_monitor(previous=previous)
        self.assertEqual(report["metadata_changes"], [{"url": monitor.ORIGIN + "/", "fields": ["title"]}])

    @patch("seo_monitor.tls_check", return_value={"verified": True, "days_remaining": 60})
    def test_failed_child_sitemap_is_measurement_failure_not_invalid_parent(self, _tls):
        class ChildFailureFetcher(FakeFetcher):
            def __init__(self): super().__init__(); self.cache = {}
            def get(self, url):
                result = super().get(url)
                if url.endswith("/sitemap.xml"):
                    result["body"] = '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>' + monitor.ORIGIN + '/child.xml</loc></sitemap></sitemapindex>'
                if url.endswith("/child.xml"):
                    result = fetched(url, "", status=None)
                    result["error"] = "Child DNS measurement blocked"
                self.cache[url] = result
                return result
        with patch("seo_monitor.Fetcher", ChildFailureFetcher): report = monitor.run_monitor()
        self.assertEqual(report["sitemap"]["status"], 200)
        self.assertFalse(report["sitemap"]["measurement_complete"])
        self.assertEqual(report["summary"]["site_issue_count"], 0)
        self.assertTrue(any(i["kind"] == "measurement" and "Sitemap measurement incomplete" in i["message"] for i in report["issues"]))
        self.assertEqual(monitor.monitor_exit_code(report, True), 2)


if __name__ == "__main__":
    unittest.main()
