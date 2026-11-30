"""BanglaShield Deterministic Heuristic URL Analyzer.

Performs static, offline lexical checks on a submitted URL without making
DNS lookups, socket connections, or HTTP requests.
"""

from datetime import datetime, timezone
import ipaddress
from typing import List, Optional, Tuple
from urllib.parse import urlsplit

from ..core.config import settings
from ..schemas import HeuristicIndicator, UrlScanResponse


class InvalidUrlError(ValueError):
    """Raised when an input URL fails structure, scheme, or length validation."""


OFFICIAL_BANGLADESH_DOMAINS = {
    "bkash.com",
    "nagad.com.bd",
    "dutchbanglabank.com",
    "bangladesh.gov.bd",
    "grameenphone.com",
    "robi.com.bd",
    "banglalink.net",
    "teletalk.com.bd",
}

BANGLA_REGIONAL_KEYWORDS = [
    "bkash",
    "nagad",
    "rocket",
    "upay",
    "grameenphone",
    "robi",
    "banglalink",
    "teletalk",
    "cashout",
    "recharge",
    "eid-bonus",
    "lottery",
    "reward",
]

HIGH_ABUSE_TLDS = {
    ".xyz",
    ".top",
    ".buzz",
    ".fit",
    ".work",
    ".click",
    ".gq",
    ".cf",
    ".tk",
    ".ml",
}

SCORE_MEANING = (
    "Heuristic Risk Index (0 - 100): 0 indicates no structural risk heuristics were triggered; "
    "100 indicates maximum cumulative structural risk flags were observed. Derived deterministically."
)

DISCLAIMER_TEXT = (
    "BanglaShield uses deterministic heuristic analysis for educational and risk-flagging purposes. "
    "These rules assess structural indicators and cannot prove that a URL is definitively safe or malicious. "
    "This system does not claim to use machine learning."
)


def _is_ip_address(host: str) -> bool:
    """Return True if host is an IPv4 or IPv6 literal without doing DNS lookups."""
    clean_host = host.strip("[]")
    try:
        ipaddress.ip_address(clean_host)
        return True
    except ValueError:
        return False


def validate_and_normalize_url(raw_url: str) -> Tuple[str, str]:
    """Validate URL length, scheme, and hostname; return (trimmed_url, lowercase_hostname)."""
    if not raw_url or not isinstance(raw_url, str):
        raise InvalidUrlError("URL string must not be empty.")

    trimmed = raw_url.strip()
    if len(trimmed) > settings.MAX_URL_LENGTH:
        raise InvalidUrlError(
            f"URL exceeds maximum allowed length of {settings.MAX_URL_LENGTH} characters."
        )

    try:
        parsed = urlsplit(trimmed)
    except Exception as exc:
        raise InvalidUrlError(f"Malformed URL structure: {exc}") from exc

    scheme = parsed.scheme.lower()
    if not scheme:
        raise InvalidUrlError(
            "Missing URL scheme. The address must explicitly begin with 'http://' or 'https://'."
        )
    if scheme not in settings.ALLOWED_SCHEMES:
        raise InvalidUrlError(
            f"Unsupported scheme '{scheme}'. Only 'http' and 'https' are permitted."
        )

    hostname = parsed.hostname
    if not hostname:
        raise InvalidUrlError("URL must contain a valid domain name or host address.")

    return trimmed, hostname.lower()


def _check_protocol(scheme: str) -> HeuristicIndicator:
    """Check whether the URL uses HTTPS or plaintext HTTP."""
    if scheme.lower() == "https":
        return HeuristicIndicator(
            id="proto-https",
            category="protocol",
            title="Transport Layer Security (HTTPS)",
            description=(
                "The URL specifies HTTPS encryption. Note: Phishing sites can also "
                "obtain TLS certificates, so HTTPS alone does not guarantee authenticity."
            ),
            status="passed",
            score_impact=0,
        )

    return HeuristicIndicator(
        id="proto-http-unencrypted",
        category="protocol",
        title="Unencrypted Protocol (HTTP)",
        description=(
            "Plaintext HTTP is used. Authentic banking, telecom, and payment portals mandate "
            "HTTPS to prevent credential eavesdropping in transit."
        ),
        status="alert",
        score_impact=25,
    )


def _check_host_type(hostname: str) -> HeuristicIndicator:
    """Flag raw IP address hosts, which are often used to bypass domain reputation checks."""
    if _is_ip_address(hostname):
        return HeuristicIndicator(
            id="host-ip-address",
            category="domain",
            title="Raw IP Address Host",
            description=(
                f"Destination host '{hostname}' is a raw IP literal instead of a registered domain. "
                "Phishing operators frequently use raw IPs to bypass domain name reputation blocklists."
            ),
            status="alert",
            score_impact=45,
        )

    return HeuristicIndicator(
        id="host-standard-domain",
        category="domain",
        title="Standard Domain Format",
        description="Host adheres to standard registered domain name syntax.",
        status="passed",
        score_impact=0,
    )


def _check_userinfo(netloc: str) -> Optional[HeuristicIndicator]:
    """Detect '@' in the URL authority, which can disguise the real target domain."""
    if "@" not in netloc:
        return None

    return HeuristicIndicator(
        id="auth-userinfo-delimiter",
        category="structure",
        title="Userinfo Delimiter (@) Detected",
        description=(
            "Contains '@' in the authority component. Browsers interpret preceding text as userinfo, "
            "which attackers exploit to visually disguise the true target destination."
        ),
        status="alert",
        score_impact=35,
    )


def _check_regional_impersonation(normalized_url: str, hostname: str) -> HeuristicIndicator:
    """Check if Bangladesh financial/telecom keywords appear on an unofficial domain."""
    is_official_domain = any(
        hostname == official or hostname.endswith(f".{official}")
        for official in OFFICIAL_BANGLADESH_DOMAINS
    )

    url_lower = normalized_url.lower()
    matched_lures = [keyword for keyword in BANGLA_REGIONAL_KEYWORDS if keyword in url_lower]

    if matched_lures and not is_official_domain:
        matched_str = ", ".join(matched_lures[:3])
        return HeuristicIndicator(
            id="regional-lure-mismatch",
            category="regional",
            title="Potential Bangladesh Brand Impersonation",
            description=(
                f"Matches regional financial/telecom keyword(s) [{matched_str}] on an unofficial "
                f"domain ({hostname}). Scam campaigns frequently imitate bKash, Nagad, or telco recharge pages."
            ),
            status="alert",
            score_impact=40,
        )

    if is_official_domain:
        return HeuristicIndicator(
            id="regional-official-match",
            category="regional",
            title="Verified Official Domain Pattern",
            description=f"Host matches recognized official service domain ({hostname}).",
            status="passed",
            score_impact=0,
        )

    return HeuristicIndicator(
        id="regional-no-lure",
        category="regional",
        title="No Regional Impersonation Keywords",
        description="No regional financial or telecommunication brand lure keywords detected.",
        status="passed",
        score_impact=0,
    )


def _check_high_abuse_tld(hostname: str) -> Optional[HeuristicIndicator]:
    """Flag top-level domains commonly abused in disposable phishing campaigns."""
    matched_tld = next((tld for tld in HIGH_ABUSE_TLDS if hostname.endswith(tld)), None)
    if not matched_tld:
        return None

    return HeuristicIndicator(
        id="domain-high-abuse-tld",
        category="domain",
        title=f"High-Abuse Top-Level Domain ({matched_tld})",
        description=(
            f"Domain utilizes {matched_tld}, a TLD statistically overrepresented in "
            "low-cost, disposable phishing and malware infrastructure."
        ),
        status="warning",
        score_impact=20,
    )


def _check_subdomain_depth(hostname: str) -> Optional[HeuristicIndicator]:
    """Flag excessive subdomain nesting (> 4 dot-separated labels)."""
    domain_labels = hostname.split(".")
    if len(domain_labels) <= 4:
        return None

    return HeuristicIndicator(
        id="struct-subdomain-depth",
        category="structure",
        title=f"Excessive Subdomain Depth ({len(domain_labels)} labels)",
        description=(
            "Subdomain stacking is frequently used by attackers to hide malicious "
            "domains on small mobile viewports (e.g. login.bank.com.attacker.site)."
        ),
        status="warning",
        score_impact=15,
    )


def _check_non_standard_port(scheme: str, port: Optional[int]) -> Optional[HeuristicIndicator]:
    """Flag explicit ports other than standard HTTP (80) or HTTPS (443)."""
    if not port:
        return None

    is_standard_port = (scheme == "http" and port == 80) or (scheme == "https" and port == 443)
    if is_standard_port:
        return None

    return HeuristicIndicator(
        id="struct-non-standard-port",
        category="structure",
        title=f"Non-Standard Port ({port})",
        description=(
            f"URL specifies custom port {port} rather than standard web ports (80/443). "
            "Unconventional ports are sometimes used for unmonitored command or proxy endpoints."
        ),
        status="warning",
        score_impact=15,
    )


def _classify_url_risk(score: int) -> Tuple[str, str]:
    """Map numeric risk score (0-100) to a risk level and human-readable summary."""
    if score >= 50:
        return (
            "high",
            "Multiple high-risk structural indicators were flagged. Strongly advise caution.",
        )
    if score >= 16:
        return (
            "suspicious",
            "Suspicious structural patterns were observed. Exercise caution before proceeding.",
        )
    return (
        "low",
        "No high-risk structural heuristic flags were triggered in this lexical analysis.",
    )


def analyze_url_heuristics(raw_url: str) -> UrlScanResponse:
    """Perform deterministic, offline heuristic structural analysis on a URL."""
    normalized_url, hostname = validate_and_normalize_url(raw_url)
    parsed = urlsplit(normalized_url)

    checks: List[Optional[HeuristicIndicator]] = [
        _check_protocol(parsed.scheme),
        _check_host_type(hostname),
        _check_userinfo(parsed.netloc),
        _check_regional_impersonation(normalized_url, hostname),
        _check_high_abuse_tld(hostname),
        _check_subdomain_depth(hostname),
        _check_non_standard_port(parsed.scheme.lower(), parsed.port),
    ]

    indicators = [item for item in checks if item is not None]
    cumulative_score = sum(ind.score_impact for ind in indicators)
    final_score = min(100, max(0, cumulative_score))
    risk_level, summary = _classify_url_risk(final_score)

    return UrlScanResponse(
        url=normalized_url,
        hostname=hostname,
        risk_level=risk_level,
        risk_score=final_score,
        max_risk_score=100,
        score_meaning=SCORE_MEANING,
        summary=summary,
        indicators=indicators,
        disclaimer=DISCLAIMER_TEXT,
        is_demo_heuristic=True,
        timestamp=datetime.now(timezone.utc).isoformat(),
    )
