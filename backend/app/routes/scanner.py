"""API routes for URL scanning and scam message analysis."""

import logging
from fastapi import APIRouter, HTTPException, status

from ..core.config import settings
from ..schemas import (
    MessageAnalyzeRequest,
    MessageAnalyzeResponse,
    UrlScanRequest,
    UrlScanResponse,
)
from ..services.heuristic_analyzer import InvalidUrlError, analyze_url_heuristics
from ..services.message_analyzer import InvalidMessageError, analyze_scam_message

logger = logging.getLogger("banglashield.api")

router = APIRouter(prefix=settings.API_V1_PREFIX)


@router.post(
    "/scan-url",
    response_model=UrlScanResponse,
    tags=["URL Scanner"],
    summary="Scan URL for Suspicious Heuristics",
    description=(
        "Statically inspects a URL's structure using deterministic, explainable heuristic rules. "
        "Never visits, fetches, or resolves the submitted destination."
    ),
    status_code=status.HTTP_200_OK,
)
async def scan_url(payload: UrlScanRequest) -> UrlScanResponse:
    """Analyze a URL for structural risk indicators without external network traffic."""
    url_len = len(payload.url)
    try:
        result = analyze_url_heuristics(payload.url)
        # Log metadata only, omitting the raw URL string for privacy
        logger.info("URL scan completed (input_length=%d, risk_level=%s)", url_len, result.risk_level)
        return result
    except InvalidUrlError as exc:
        logger.warning("URL scan rejected due to validation failure (input_length=%d): %s", url_len, exc)
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail=str(exc),
        ) from exc
    except Exception as exc:
        logger.error("Unexpected error during URL scan processing (input_length=%d)", url_len, exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An internal processing error occurred while analyzing the URL.",
        ) from exc


@router.post(
    "/analyze-message",
    response_model=MessageAnalyzeResponse,
    tags=["Message Analyzer"],
    summary="Analyze Message for Scam Patterns",
    description=(
        "Analyzes SMS or text messages for social-engineering indicators across Bangla, Banglish, and English. "
        "Zero network requests. Raw message content is never logged or persisted."
    ),
    status_code=status.HTTP_200_OK,
)
async def analyze_message(payload: MessageAnalyzeRequest) -> MessageAnalyzeResponse:
    """Analyze an SMS or text message for deceptive scam indicators."""
    msg_len = len(payload.message)
    try:
        result = analyze_scam_message(payload.message)
        # Log metadata only, omitting raw message text for privacy
        logger.info("Message analysis completed (input_length=%d, risk_level=%s)", msg_len, result.risk_level)
        return result
    except InvalidMessageError as exc:
        logger.warning("Message analysis rejected due to validation failure (input_length=%d): %s", msg_len, exc)
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail=str(exc),
        ) from exc
    except Exception as exc:
        logger.error("Unexpected error during message analysis (input_length=%d)", msg_len, exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An internal processing error occurred while analyzing the message.",
        ) from exc
