import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import DOMPurify from 'dompurify';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  FileText,
  GraduationCap,
} from 'lucide-react';
import './ThesisBookReader.scss';

export interface ThesisBookReaderProps {
  title: string;
  subtitle?: string;
  badge: string;
  author: string;
  authorRole?: string;
  htmlContent: string;
}

interface ParsedBlock {
  tag: string;
  className: string;
  html: string;
  text: string;
  isHeading: boolean;
  isFootnote: boolean;
}

interface BookPage {
  kind: 'frontispiece' | 'content' | 'colophon';
  sectionLabel: string;
  htmlChunks: string[];
  hasDropCap: boolean;
  pageNumber: number;
}

interface TurnAnimationState {
  direction: 'next' | 'prev';
  fromIndex: number;
  toIndex: number;
}

const IDEAL_PAGE_WEIGHT = 630;
const MIN_COMFORT_WEIGHT = 440;
const MAX_COMFORT_WEIGHT = 780;
const PARAGRAPH_BREAK_WEIGHT = 65;
const HEADING_EXTRA_WEIGHT = 110;
const FOOTNOTE_EXTRA_WEIGHT = 80;
const FLIP_DURATION_MS = 640;

/**
 * Splits a long HTML paragraph into sentence-sized blocks so the balanced
 * paginator can distribute text evenly across pages without breaking inline tags.
 */
function splitParagraphIntoSentenceBlocks(el: Element, maxChunkChars: number): ParsedBlock[] {
  const fullText = (el.textContent || '').trim();
  const className = el.getAttribute('class') || '';
  const isFootnote = className.includes('footnote');

  if (fullText.length <= maxChunkChars || isFootnote) {
    return [
      {
        tag: 'p',
        className,
        html: el.outerHTML,
        text: fullText,
        isHeading: false,
        isFootnote,
      },
    ];
  }

  // Tokenize child nodes so inline tags (<strong>, <em>, <sup>) remain atomic.
  const pieces: { html: string; len: number }[] = [];
  el.childNodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const raw = node.textContent || '';
      const sentences = raw.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g) || [raw];
      sentences.forEach((sentence) => {
        if (sentence.length > 0) {
          pieces.push({ html: sentence, len: sentence.length });
        }
      });
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const childEl = node as Element;
      pieces.push({
        html: childEl.outerHTML,
        len: (childEl.textContent || '').length,
      });
    }
  });

  const chunks: ParsedBlock[] = [];
  let currentHtml = '';
  let currentLen = 0;

  const flushChunk = () => {
    const trimmed = currentHtml.trim();
    if (!trimmed) return;
    const classAttr = className ? ` class="${className}"` : '';
    const wrappedHtml = `<p${classAttr}>${trimmed}</p>`;
    chunks.push({
      tag: 'p',
      className,
      html: wrappedHtml,
      text: trimmed.replace(/<[^>]+>/g, ''),
      isHeading: false,
      isFootnote,
    });
    currentHtml = '';
    currentLen = 0;
  };

  pieces.forEach((piece) => {
    const endsSentence = /[.!?]\s*$/.test(currentHtml);
    if (currentLen >= maxChunkChars * 0.5 && endsSentence) {
      flushChunk();
    }
    currentHtml += piece.html;
    currentLen += piece.len;
  });

  flushChunk();
  return chunks.length > 0
    ? chunks
    : [
        {
          tag: 'p',
          className,
          html: el.outerHTML,
          text: fullText,
          isHeading: false,
          isFootnote,
        },
      ];
}

/**
 * Estimates visual vertical weight of a parsed block in character-equivalents,
 * accounting for paragraph margins, headings, and footnote typography.
 */
function getBlockWeight(block: ParsedBlock): number {
  if (block.isHeading) {
    return block.text.length + HEADING_EXTRA_WEIGHT;
  }
  if (block.isFootnote) {
    return Math.ceil(block.text.length * 0.8) + FOOTNOTE_EXTRA_WEIGHT;
  }
  return block.text.length + PARAGRAPH_BREAK_WEIGHT;
}

/**
 * Parses raw article HTML into normalized block tokens safe for balanced pagination.
 */
function parseArticleHtmlBlocks(htmlContent: string): ParsedBlock[] {
  if (!htmlContent.trim()) return [];

  if (typeof DOMParser !== 'undefined') {
    const doc = new DOMParser().parseFromString(htmlContent, 'text/html');
    const children = Array.from(doc.body.children);
    const blocks: ParsedBlock[] = [];

    children.forEach((el) => {
      const tag = el.tagName.toLowerCase();
      const className = el.getAttribute('class') || '';
      const text = (el.textContent || '').trim();
      if (!text) return;

      const isHeading = /^h[1-6]$/.test(tag) || className.includes('intro-section-title');
      const isFootnote = className.includes('footnote');

      if (tag === 'p' && !isFootnote) {
        blocks.push(...splitParagraphIntoSentenceBlocks(el, 260));
      } else {
        blocks.push({
          tag,
          className,
          html: el.outerHTML,
          text,
          isHeading,
          isFootnote,
        });
      }
    });

    if (blocks.length > 0) return blocks;
  }

  // Fallback for environments without DOMParser
  const rawMatches = htmlContent.match(/<(h[1-6]|p|ul|ol|blockquote)[\s\S]*?<\/\1>/gi) || [
    `<p>${htmlContent}</p>`,
  ];
  return rawMatches.map((blockHtml) => ({
    tag: 'p',
    className: '',
    html: blockHtml,
    text: blockHtml.replace(/<[^>]+>/g, '').trim(),
    isHeading: /^<h[1-6]/i.test(blockHtml),
    isFootnote: blockHtml.includes('footnote'),
  }));
}

/**
 * Chooses the optimal number of content pages K so every page is comfortably
 * filled and the book ends on an even spread (1 frontispiece + K content pages)
 * whenever possible without producing sparse or cramped pages.
 */
function chooseBalancedPageCount(totalWeight: number, maxBlocks: number): number {
  if (totalWeight <= IDEAL_PAGE_WEIGHT * 1.15 || maxBlocks <= 1) {
    return 1;
  }

  const approxK = Math.max(1, Math.min(maxBlocks, Math.round(totalWeight / IDEAL_PAGE_WEIGHT)));
  const candidates = new Set<number>([
    Math.max(1, approxK - 1),
    approxK,
    Math.min(maxBlocks, approxK + 1),
  ]);

  let bestK = approxK;
  let bestScore = Infinity;

  candidates.forEach((k) => {
    const avgWeight = totalWeight / k;
    let score = Math.abs(avgWeight - IDEAL_PAGE_WEIGHT);

    // Strongly prefer odd K so (1 frontispiece + K content) = even spreads with no blank colophon
    if (k % 2 === 0) {
      score += 140;
    }
    if (avgWeight < MIN_COMFORT_WEIGHT) {
      score += (MIN_COMFORT_WEIGHT - avgWeight) * 2.5;
    }
    if (avgWeight > MAX_COMFORT_WEIGHT) {
      score += (avgWeight - MAX_COMFORT_WEIGHT) * 2.5;
    }

    if (score < bestScore) {
      bestScore = score;
      bestK = k;
    }
  });

  return bestK;
}

/**
 * Partitions blocks into K contiguous pages minimizing variance in visual weight,
 * while avoiding orphan headings at page bottoms and orphaned footnotes at page tops.
 */
function partitionBlocksBalanced(blocks: ParsedBlock[], pageCount: number): ParsedBlock[][] {
  const n = blocks.length;
  if (pageCount <= 1 || n <= 1) return [blocks];

  const k = Math.min(pageCount, n);
  const weights = blocks.map(getBlockWeight);
  const prefix: number[] = new Array(n + 1).fill(0);
  for (let i = 0; i < n; i++) {
    prefix[i + 1] = prefix[i] + weights[i];
  }
  const totalWeight = prefix[n];
  const idealPerPage = totalWeight / k;

  // dp[p][i] = min cost to split first i blocks into p pages
  const dp: number[][] = Array.from({ length: k + 1 }, () => new Array(n + 1).fill(Infinity));
  const prev: number[][] = Array.from({ length: k + 1 }, () => new Array(n + 1).fill(0));
  dp[0][0] = 0;

  for (let p = 1; p <= k; p++) {
    for (let i = p; i <= n; i++) {
      for (let j = p - 1; j < i; j++) {
        if (!Number.isFinite(dp[p - 1][j])) continue;
        const pageWeight = prefix[i] - prefix[j];
        const diff = pageWeight - idealPerPage;
        let cost = dp[p - 1][j] + diff * diff;

        // Avoid ending a page with a heading (orphan heading)
        if (blocks[i - 1].isHeading && i < n) {
          cost += 1_000_000;
        }
        // Avoid starting a page with a footnote detached from its paragraph
        if (blocks[j].isFootnote && j > 0) {
          cost += 500_000;
        }

        if (cost < dp[p][i]) {
          dp[p][i] = cost;
          prev[p][i] = j;
        }
      }
    }
  }

  const groups: ParsedBlock[][] = [];
  let cursor = n;
  for (let p = k; p >= 1; p--) {
    const start = prev[p][cursor];
    groups.unshift(blocks.slice(start, cursor));
    cursor = start;
  }
  return groups;
}

/**
 * Converts HTML blocks into evenly balanced virtual book pages, starting with
 * an academic frontispiece and ending on an even spread.
 */
function paginateBookPages(htmlContent: string): BookPage[] {
  const blocks = parseArticleHtmlBlocks(htmlContent);
  const pages: BookPage[] = [
    {
      kind: 'frontispiece',
      sectionLabel: 'Frontespizio',
      htmlChunks: [],
      hasDropCap: false,
      pageNumber: 1,
    },
  ];

  if (blocks.length > 0) {
    const totalWeight = blocks.reduce((sum, block) => sum + getBlockWeight(block), 0);
    const targetContentPages = chooseBalancedPageCount(totalWeight, blocks.length);
    const groups = partitionBlocksBalanced(blocks, targetContentPages);

    let activeSection = 'Introduzione';
    let dropCapAssigned = false;

    groups.forEach((group) => {
      if (group.length === 0) return;

      const firstHeading = group.find((b) => b.isHeading);
      const pageSection = firstHeading ? firstHeading.text : activeSection;

      group.forEach((b) => {
        if (b.isHeading) {
          activeSection = b.text;
        }
      });

      const isFirstBodyPage = !dropCapAssigned;
      if (isFirstBodyPage) {
        dropCapAssigned = true;
      }

      pages.push({
        kind: 'content',
        sectionLabel: pageSection,
        htmlChunks: group.map((b) => b.html),
        hasDropCap: isFirstBodyPage,
        pageNumber: pages.length + 1,
      });
    });
  }

  // Safety net: keep total page count even for balanced 2-page spreads on desktop
  if (pages.length % 2 !== 0) {
    pages.push({
      kind: 'colophon',
      sectionLabel: 'Chiusura',
      htmlChunks: [],
      hasDropCap: false,
      pageNumber: pages.length + 1,
    });
  }

  return pages;
}

export const ThesisBookReader: React.FC<ThesisBookReaderProps> = ({
  title,
  subtitle,
  badge,
  author,
  authorRole,
  htmlContent,
}) => {
  const safeHtmlContent = useMemo(() => DOMPurify.sanitize(htmlContent), [htmlContent]);
  const pages = useMemo(() => paginateBookPages(safeHtmlContent), [safeHtmlContent]);
  const totalSpreads = Math.max(1, Math.ceil(pages.length / 2));

  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  );
  const [currentSpread, setCurrentSpread] = useState(0);
  const [currentMobilePage, setCurrentMobilePage] = useState(0);
  const [turnState, setTurnState] = useState<TurnAnimationState | null>(null);
  const [continuousMode, setContinuousMode] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const turnTimerRef = useRef<number | null>(null);

  const clearTurnTimer = useCallback(() => {
    if (turnTimerRef.current !== null) {
      window.clearTimeout(turnTimerRef.current);
      turnTimerRef.current = null;
    }
  }, []);

  // Track responsive breakpoint changes
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 767px)');
    const handleChange = (e: MediaQueryListEvent) => {
      setIsMobile(e.matches);
      if (e.matches) {
        setCurrentMobilePage((prev) => Math.min(pages.length - 1, Math.max(prev, currentSpread * 2)));
      } else {
        setCurrentSpread((prev) => Math.min(totalSpreads - 1, Math.floor(currentMobilePage / 2) || prev));
      }
    };
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, [currentSpread, currentMobilePage, pages.length, totalSpreads]);

  // Reset book back to frontispiece whenever the thesis changes
  useEffect(() => {
    clearTurnTimer();
    setTurnState(null);
    setCurrentSpread(0);
    setCurrentMobilePage(0);
    setContinuousMode(false);
  }, [htmlContent, title, clearTurnTimer]);

  // Clean up any pending animation timer on unmount
  useEffect(() => {
    return () => clearTurnTimer();
  }, [clearTurnTimer]);

  const activeIndex = isMobile ? currentMobilePage : currentSpread;
  const maxIndex = isMobile ? pages.length - 1 : totalSpreads - 1;

  const goToIndex = useCallback(
    (targetIndex: number) => {
      const clamped = Math.max(0, Math.min(maxIndex, targetIndex));
      if (clamped === activeIndex || turnState !== null) return;

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReducedMotion) {
        if (isMobile) {
          setCurrentMobilePage(clamped);
        } else {
          setCurrentSpread(clamped);
        }
        return;
      }

      const direction: 'next' | 'prev' = clamped > activeIndex ? 'next' : 'prev';
      setTurnState({
        direction,
        fromIndex: activeIndex,
        toIndex: clamped,
      });

      clearTurnTimer();
      turnTimerRef.current = window.setTimeout(() => {
        if (isMobile) {
          setCurrentMobilePage(clamped);
        } else {
          setCurrentSpread(clamped);
        }
        setTurnState(null);
        turnTimerRef.current = null;
      }, FLIP_DURATION_MS);
    },
    [activeIndex, clearTurnTimer, isMobile, maxIndex, turnState]
  );

  const handlePrev = useCallback(() => {
    goToIndex(activeIndex - 1);
  }, [activeIndex, goToIndex]);

  const handleNext = useCallback(() => {
    goToIndex(activeIndex + 1);
  }, [activeIndex, goToIndex]);

  // Keyboard navigation while book mode is visible
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (continuousMode) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      }
    },
    [continuousMode, handleNext, handlePrev]
  );

  const renderPageInner = (page: BookPage | undefined) => {
    if (!page) {
      return <div className="book-page-empty" aria-hidden="true" />;
    }

    if (page.kind === 'frontispiece') {
      return (
        <div className="book-frontispiece">
          <div className="frontispiece-crest" aria-hidden="true">
            <GraduationCap size={26} />
          </div>
          <span className="frontispiece-badge">{badge}</span>
          <div className="frontispiece-ornament" aria-hidden="true">
            <span></span>
            <BookOpen size={14} />
            <span></span>
          </div>
          <h2 className="frontispiece-title">{title}</h2>
          {subtitle && <p className="frontispiece-subtitle">{subtitle}</p>}
          <div className="frontispiece-author-block">
            <span className="author-label">Tesi di</span>
            <strong className="author-name">{author}</strong>
            {authorRole && <span className="author-role">{authorRole}</span>}
          </div>
          <div className="book-page-footer">
            <span className="folio-mark">I</span>
          </div>
        </div>
      );
    }

    if (page.kind === 'colophon') {
      return (
        <div className="book-colophon">
          <div className="colophon-emblem" aria-hidden="true">
            <BookOpen size={24} />
          </div>
          <p className="colophon-heading">Fine dell&apos;estratto introduttivo</p>
          <p className="colophon-text">
            Puoi continuare l&apos;approfondimento sfogliando le slide della presentazione
            accademica o scaricando il materiale completo nella sezione sottostante.
          </p>
          <div className="colophon-rule" aria-hidden="true"></div>
          <span className="colophon-signature">{author}</span>
          <div className="book-page-footer">
            <span className="folio-mark">{page.pageNumber}</span>
          </div>
        </div>
      );
    }

    return (
      <div className="book-content-page">
        <div className="book-page-header">
          <span className="running-title">{page.sectionLabel}</span>
        </div>
        <div
          className={`book-page-body ${page.hasDropCap ? 'has-drop-cap' : ''}`}
          dangerouslySetInnerHTML={{ __html: page.htmlChunks.join('') }}
        />
        <div className="book-page-footer">
          <span className="folio-mark">{page.pageNumber}</span>
        </div>
      </div>
    );
  };

  // Compute desktop static pages & turning leaf faces cleanly for zero-flicker flips
  const desktopDisplaySpread = turnState ? turnState.fromIndex : currentSpread;
  const staticLeftPage = turnState
    ? turnState.direction === 'next'
      ? pages[turnState.fromIndex * 2]
      : pages[turnState.toIndex * 2]
    : pages[desktopDisplaySpread * 2];

  const staticRightPage = turnState
    ? turnState.direction === 'next'
      ? pages[turnState.toIndex * 2 + 1]
      : pages[turnState.fromIndex * 2 + 1]
    : pages[desktopDisplaySpread * 2 + 1];

  const leafFrontPage = turnState
    ? turnState.direction === 'next'
      ? pages[turnState.fromIndex * 2 + 1]
      : pages[turnState.toIndex * 2 + 1]
    : undefined;

  const leafBackPage = turnState
    ? turnState.direction === 'next'
      ? pages[turnState.toIndex * 2]
      : pages[turnState.fromIndex * 2]
    : undefined;

  // Mobile single-page state during flip
  const mobileBasePage = turnState
    ? turnState.direction === 'next'
      ? pages[turnState.toIndex]
      : pages[turnState.fromIndex]
    : pages[currentMobilePage];

  const mobileTurningPage = turnState
    ? turnState.direction === 'next'
      ? pages[turnState.fromIndex]
      : pages[turnState.toIndex]
    : undefined;

  const spreadCounterText = isMobile
    ? `Pagina ${currentMobilePage + 1} di ${pages.length}`
    : currentSpread === 0
      ? `Copertina interna · Pag. 1–2 di ${pages.length}`
      : `Pagine ${currentSpread * 2 + 1}–${Math.min(pages.length, currentSpread * 2 + 2)} di ${pages.length}`;

  const totalDots = isMobile ? pages.length : totalSpreads;

  return (
    <section
      className="thesis-book-reader"
      aria-label={`Lettura interattiva: ${title}`}
      onKeyDown={handleKeyDown}
    >
      {/* Top Bar: Counter & Accessibility Toggle */}
      <div className="book-toolbar liquid-glass-bar">
        <div className="toolbar-status">
          <BookOpen size={17} className="toolbar-icon" aria-hidden="true" />
          <span className="toolbar-label">
            {continuousMode ? 'Lettura continua' : spreadCounterText}
          </span>
        </div>

        <div className="toolbar-actions">
          {!continuousMode && !isMobile && (
            <span className="keyboard-hint">Usa le frecce ← → o sfoglia le pagine</span>
          )}
          <button
            type="button"
            className="mode-toggle-btn"
            onClick={() => setContinuousMode((prev) => !prev)}
            aria-pressed={continuousMode}
          >
            {continuousMode ? (
              <>
                <BookOpen size={15} aria-hidden="true" />
                <span>Torna al libro 3D</span>
              </>
            ) : (
              <>
                <FileText size={15} aria-hidden="true" />
                <span>Vista testo continuo</span>
              </>
            )}
          </button>
        </div>
      </div>

      {continuousMode ? (
        <div
          className="article-body reading-prose continuous-fallback liquid-glass-panel"
          dangerouslySetInnerHTML={{ __html: safeHtmlContent }}
        />
      ) : (
        <>
          <div
            ref={stageRef}
            className={`thesis-book-stage ${isMobile ? 'is-mobile' : 'is-desktop'}`}
            tabIndex={0}
            aria-roledescription="libro sfogliabile"
          >
            <div className="book-hardcover">
              {/* Left & right paper thickness stacks (desktop) */}
              {!isMobile && (
                <>
                  <div
                    className={`page-stack page-stack-left ${activeIndex > 0 ? 'has-depth' : ''}`}
                    aria-hidden="true"
                  />
                  <div
                    className={`page-stack page-stack-right ${activeIndex < maxIndex ? 'has-depth' : ''}`}
                    aria-hidden="true"
                  />
                </>
              )}

              <div className="book-spread">
                {/* Satin Bookmark Ribbon */}
                <div className="book-ribbon" aria-hidden="true" />

                {isMobile ? (
                  <div className="book-page book-page--single">
                    {renderPageInner(mobileBasePage)}

                    {turnState && mobileTurningPage && (
                      <div
                        className={`book-mobile-leaf is-turning-${turnState.direction}`}
                        aria-hidden="true"
                      >
                        <div className="book-page book-page--single">
                          {renderPageInner(mobileTurningPage)}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    {/* Static Left Page */}
                    <div className="book-page book-page--left">
                      {renderPageInner(staticLeftPage)}
                      {activeIndex > 0 && !turnState && (
                        <button
                          type="button"
                          className="page-corner-hit page-corner-hit--prev"
                          onClick={handlePrev}
                          aria-label="Sfoglia alla pagina precedente"
                          title="Pagina precedente"
                        >
                          <span className="page-curl-visual" aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    {/* Static Right Page */}
                    <div className="book-page book-page--right">
                      {renderPageInner(staticRightPage)}
                      {activeIndex < maxIndex && !turnState && (
                        <button
                          type="button"
                          className="page-corner-hit page-corner-hit--next"
                          onClick={handleNext}
                          aria-label="Sfoglia alla pagina successiva"
                          title="Pagina successiva"
                        >
                          <span className="page-curl-visual" aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    {/* Center Spine Shading */}
                    <div className="book-spine-shadow" aria-hidden="true" />

                    {/* Animated 3D Turning Leaf */}
                    {turnState && (
                      <div
                        className={`book-turning-leaf is-turning-${turnState.direction}`}
                        aria-hidden="true"
                      >
                        <div className="leaf-face leaf-front">
                          <div className="book-page book-page--right leaf-page-surface">
                            {renderPageInner(leafFrontPage)}
                          </div>
                        </div>
                        <div className="leaf-face leaf-back">
                          <div className="book-page book-page--left leaf-page-surface">
                            {renderPageInner(leafBackPage)}
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Bottom Liquid Glass Navigation Controls */}
          <nav className="book-controls liquid-glass-bar" aria-label="Controlli pagine del libro">
            <button
              type="button"
              className="book-nav-btn"
              onClick={handlePrev}
              disabled={activeIndex === 0 || turnState !== null}
            >
              <ChevronLeft size={18} />
              <span>Precedente</span>
            </button>

            <div className="book-dots" role="tablist" aria-label="Pagine del libro">
              {Array.from({ length: totalDots }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={idx === activeIndex}
                  aria-label={
                    isMobile
                      ? `Vai alla pagina ${idx + 1}`
                      : `Vai alle pagine ${idx * 2 + 1}–${idx * 2 + 2}`
                  }
                  className={`book-dot ${idx === activeIndex ? 'is-active' : ''}`}
                  onClick={() => goToIndex(idx)}
                  disabled={turnState !== null}
                />
              ))}
            </div>

            <button
              type="button"
              className="book-nav-btn"
              onClick={handleNext}
              disabled={activeIndex >= maxIndex || turnState !== null}
            >
              <span>Successiva</span>
              <ChevronRight size={18} />
            </button>
          </nav>
        </>
      )}
    </section>
  );
};
