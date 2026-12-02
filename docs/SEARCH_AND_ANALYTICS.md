# GALGOS search and analytics

The canonical site is https://www.querodias.com/. The Search Console URL-prefix property uses `/sitemap.xml` and is linked to GA4 property `566747919`, web stream `16460014850` and measurement ID `G-3TGQ1NNETM`.

## Validate after release

1. Check that the sitemap contains unique canonical URLs returning HTTP 200. Confirm that the Spanish and English timeline and graph each advertise both translations in the sitemap and page head. Archive dates come from the source document's `updated_at` field.
2. Inspect the home page, archive, a representative document and the Galgos de León tribute in Search Console. Record Google's selected canonical, indexing status and crawl date. Check archive markup against the visible document title and library path.
3. Use a fresh browser session to confirm that Google Analytics stays off before consent and after rejection. After consent, navigate to the archive and a document and check for one page view per route and the expected research events. Revoke consent and confirm tracking stops. Use synthetic values in any query or referrer tests.
4. Keep Enhanced Measurement off while the app sends its own page views. Keep email redaction and the URL query parameter safeguards enabled. Preserve the restriction to the canonical production hostname.

## Tag Manager cutover

Create a dedicated web container for the production hostname. Stage and test a change that replaces the direct tag in one release. Keep the consent decision ahead of tag loading and verify rejection, grant and revocation in Tag Assistant. Compare network events and GA4 DebugView for duplicates, raw questions, URLs and referrers. Restore the prior application release if the new tag path fails these checks.

## Review visibility

Review Google impressions, clicks, click-through rate and indexed pages weekly. Compare archive documents, translated routes and the tribute by landing page. In GA4, review consented visits and archive engagement by referring domain, including identifiable AI referrals. Keep indexed coverage, Google search performance and analytics traffic distinct. Only send sitemap or IndexNow updates to other engines after verifying the site in the corresponding service. Neither crawler access nor structured data guarantees a search result or an AI citation.
