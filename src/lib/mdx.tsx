import {
  Children,
  isValidElement,
  type CSSProperties,
  type ReactNode,
} from "react";
import { evaluate } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import type { MDXComponents } from "mdx/types";
import { AsciiFence } from "@/components/mdx/ascii-fence";
import { CodeFence } from "@/components/mdx/code-fence";
import {
  IframeEmbed,
  ImageEmbed,
  Media,
  VideoEmbed,
} from "@/components/mdx/media-embed";
import {
  LinkPreview,
  ProgressBarV2,
} from "@/components/mdx/next-bricks";
import {
  MarkdownCard,
  MarkdownCodeBlock,
  MarkdownDisclosure,
  MarkdownFigure,
  MarkdownGrid,
  MarkdownMetric,
  MarkdownPanel,
  MarkdownQuoteCard,
} from "@/components/mdx/markdown";
import { Term } from "@/components/mdx/term";
import { TweetCard } from "@/components/mdx/tweet-card";
import { MermaidFence } from "@/components/mdx/mermaid-fence";
import { LearningPhaseRadar } from "@/components/mdx/learning-phase-radar";
import { PhaseHeading } from "@/components/mdx/phase-heading";
import { RefugioReplayPlayer } from "@/components/mdx/refugio-replay-player";
import { RefugioScoreGraph } from "@/components/mdx/refugio-score-graph";
import { ResearchFilmsWidget } from "@/components/mdx/research-films-widget";
import {
  OllamaIntelligenceGraph,
  OllamaMultipliersGraph,
  OllamaQuotaPctGraph,
} from "@/components/mdx/ollama-quota-graph";
import { WebSearchConclusion3D } from "@/components/mdx/websearch-conclusion-3d";
import {
  WebSearchAgreementHeatmap,
  WebSearchCostGraph,
  WebSearchDepthGraph,
  WebSearchHitHeatmap,
  WebSearchLatencyDistributionGraph,
  WebSearchLatencySummaryGraph,
  WebSearchPairwiseGraph,
  WebSearchQualityCostGraph,
  WebSearchQualityHeatmap,
  WebSearchRelevanceRankGraph,
  WebSearchRetrievalLatencyGraph,
  WebSearchRetrievalSuccessGraph,
  WebSearchShortListGraph,
  WebSearchSourceEcologyGraph,
} from "@/components/mdx/websearch-bench-graphs";
import { renderMermaidAscii } from "@/lib/mermaid-ascii";
import type { PostTheme } from "@/types/post";

export type MdxRenderOptions = {
  /** Render deterministic fallback code blocks that avoid interactive-only components. */
  clientSafeCodeBlocks?: boolean;
  /** Enable the bespoke phase heading shortcode used only by the learning-is-a-skill post. */
  enablePhaseHeading?: boolean;
};

/**
 * Remark plugin that unwraps paragraph nodes containing only an image so
 * standalone media does not inherit paragraph spacing in rendered output.
 */
function remarkUnwrapStandaloneMedia() {
  /** Transform mdast trees by lifting standalone image nodes out of paragraphs. */
  return (tree: {
    children?: Array<Record<string, unknown>>;
  }) => {
    /** Recursively unwrap standalone image paragraphs from nested node trees. */
    const visit = (node: Record<string, unknown>) => {
      if (!Array.isArray(node.children)) {
        return;
      }

      node.children = node.children.flatMap((child) => {
        if (!child || typeof child !== "object") {
          return [child];
        }

        visit(child as Record<string, unknown>);

        if ((child as { type?: string }).type !== "paragraph") {
          return [child];
        }

        const content = Array.isArray((child as { children?: unknown[] }).children)
          ? (child as { children: Array<Record<string, unknown>> }).children.filter(
              (entry) =>
                entry.type !== "text"
                || typeof entry.value !== "string"
                || entry.value.trim().length > 0,
            )
          : [];

        if (content.length === 1 && content[0]?.type === "image") {
          return content;
        }

        return [child];
      });
    };

    visit(tree as Record<string, unknown>);
  };
}

/** Infer CSS @font-face format from a local font file extension. */
function guessFontFormat(value: string) {
  if (value.endsWith(".woff2")) return "woff2";
  if (value.endsWith(".woff")) return "woff";
  if (value.endsWith(".otf")) return "opentype";
  if (value.endsWith(".ttf")) return "truetype";
  return "woff2";
}

/** Convert a post theme object into CSS custom properties for MDX content. */
export function getThemeStyle(theme: PostTheme): CSSProperties {
  return {
    ["--post-background" as string]: theme.colors.background,
    ["--post-body" as string]: theme.colors.body,
    ["--post-heading" as string]: theme.colors.heading,
    ["--post-accent" as string]: theme.colors.accent,
    ["--post-accent-secondary" as string]: theme.colors.accentSecondary,
    ["--post-accent-tertiary" as string]: theme.colors.accentTertiary,
    ["--post-muted" as string]: theme.colors.muted,
    ["--post-border" as string]: theme.colors.border,
    ["--post-code-bg" as string]: theme.colors.codeBackground,
    ["--post-code-fg" as string]: theme.colors.codeForeground,
    ["--font-post-body" as string]: `"${theme.fonts.body.family}"`,
    ["--font-post-heading" as string]: `"${theme.fonts.heading.family}"`,
    ["--font-post-mono" as string]: `"${theme.fonts.mono.family}"`,
  };
}

/**
 * Build the CSS needed to load the active theme fonts.
 * Includes Google Font imports and local @font-face rules.
 */
export function getFontStyleSheet(theme: PostTheme) {
  const fonts = Object.values(theme.fonts);
  const googleFamilies = [...new Set(
    fonts
      .filter((font) => font.source === "google")
      .map((font) => font.value.trim()),
  )];
  const localFaces = [...new Map(
    fonts
      .filter((font) => font.source === "local")
      .map((font) => [font.family, font]),
  ).values()];

  const imports = googleFamilies.length
    ? `@import url("https://fonts.googleapis.com/css2?${googleFamilies
        .map((family) => `family=${family}`)
        .join("&")}&display=swap");`
    : "";

  const fontFaces = localFaces
    .map(
      (font) => `
@font-face {
  font-family: "${font.family}";
  src: url("${font.value}") format("${guessFontFormat(font.value)}");
  font-display: swap;
}`,
    )
    .join("\n");

  return `${imports}\n${fontFaces}`.trim();
}

/** Parse a fenced code className like `language-ts` into `ts`. */
function getLanguageName(className?: string) {
  if (!className) return "";
  const match = className.match(/language-([\w-]+)/);
  return match?.[1] ?? "";
}

/**
 * Extract normalized code-block props from a `<pre>` child rendered by MDX.
 * Returns null when the child is not a supported shape.
 */
function getPreProps(children: ReactNode) {
  if (
    !children ||
    typeof children !== "object" ||
    !("props" in children) ||
    typeof children.props !== "object" ||
    children.props === null
  ) {
    return null;
  }

  const props = children.props as {
    className?: string;
    children?: string;
  };

  return {
    className: props.className,
    code: typeof props.children === "string" ? props.children.trimEnd() : "",
  };
}

/** Lightweight code-fence renderer used for client-safe fallbacks. */
function PreviewCodeFence({
  code,
  theme,
}: {
  code: string;
  theme: PostTheme;
}) {
  return (
    <pre
      className="astro-code github-dark post-scroll my-6 overflow-x-auto rounded-md p-4"
      style={{
        backgroundColor: theme.colors.codeBackground,
        color: theme.colors.codeForeground,
      }}
      tabIndex={0}
    >
      <code>{code}</code>
    </pre>
  );
}

/**
 * Render a deterministic ASCII fallback for Mermaid blocks so code can still
 * be presented when interactive rendering is unavailable.
 */
function renderStaticMermaidFallback(
  code: string,
  theme: PostTheme,
  label = "ASCII Diagram Fallback",
) {
  const fallback = renderMermaidAscii(code) ?? code;

  return (
    <AsciiFence
      code={fallback}
      label={label}
      theme={theme}
    />
  );
}

/**
 * Detect whether a paragraph child should be treated as media-only content
 * and unwrapped from the surrounding `<p>` element.
 */
function isMediaBlock(child: ReactNode) {
  if (!isValidElement(child)) {
    return false;
  }

  const props =
    typeof child.props === "object" && child.props !== null
      ? (child.props as { className?: string })
      : {};
  const className =
    typeof props.className === "string" ? props.className : "";

  if (className.includes("nb-media")) {
    return true;
  }

  return child.type === "figure"
    || child.type === "img"
    || child.type === "video"
    || child.type === "iframe";
}

/**
 * Return the MDX component mapping used to render blog content
 * with themed media embeds, code fences, and diagram fallbacks.
 */
export function getMdxComponents(
  theme: PostTheme,
  options?: MdxRenderOptions,
): MDXComponents {
  const components: MDXComponents = {
    a: ({ className, href, ...props }) => (
      <a
        {...props}
        href={href}
        // Default inline links to the underlined post-link style (text color,
        // not accent), per the project link convention. Authors can still pass a
        // custom className to override. External links open in a new tab.
        className={
          href && href.startsWith("/")
            ? className
            : ["post-link", className].filter(Boolean).join(" ") || undefined
        }
        target={href?.startsWith("/") ? undefined : "_blank"}
        rel={href?.startsWith("/") ? undefined : "noopener noreferrer"}
      />
    ),
    img: (props) => <ImageEmbed {...props} />,
    video: (props) => <VideoEmbed {...props} />,
    iframe: (props) => <IframeEmbed {...props} />,
    table: (props) => (
      <div className="post-scroll my-6 max-w-full overflow-x-auto">
        <table {...props} />
      </div>
    ),
    Media,
    LinkPreview,
    ProgressBarV2,
    MarkdownPanel,
    MarkdownGrid,
    MarkdownCard,
    MarkdownMetric,
    MarkdownQuoteCard,
    MarkdownFigure,
    MarkdownCodeBlock,
    MarkdownDisclosure,
    LearningPhaseRadar,
    RefugioReplayPlayer,
    RefugioScoreGraph,
    ResearchFilmsWidget,
    OllamaMultipliersGraph,
    OllamaQuotaPctGraph,
    OllamaIntelligenceGraph,
    WebSearchConclusion3D,
    WebSearchAgreementHeatmap,
    WebSearchCostGraph,
    WebSearchDepthGraph,
    WebSearchHitHeatmap,
    WebSearchLatencyDistributionGraph,
    WebSearchLatencySummaryGraph,
    WebSearchPairwiseGraph,
    WebSearchQualityCostGraph,
    WebSearchQualityHeatmap,
    WebSearchRelevanceRankGraph,
    WebSearchRetrievalLatencyGraph,
    WebSearchRetrievalSuccessGraph,
    WebSearchShortListGraph,
    WebSearchSourceEcologyGraph,
    Term,
    TweetCard,
    code: ({ className, children, ...props }) => {
      if (className?.startsWith("language-")) {
        return <code className={className} {...props}>{children}</code>;
      }

      return (
        <code className="post-inline-code" {...props}>
          {children}
        </code>
      );
    },
    p: ({ children, ...props }) => {
      const items = Children.toArray(children).filter((child) => {
        return !(typeof child === "string" && child.trim().length === 0);
      });

      if (items.length === 1 && isMediaBlock(items[0])) {
        return <>{items[0]}</>;
      }

      return <p {...props}>{children}</p>;
    },
    pre: ({ children }) => {
      const resolved = getPreProps(children);

      if (!resolved) {
        return <pre>{children}</pre>;
      }

      const language = getLanguageName(resolved.className);

      if (language === "mermaid" && !options?.clientSafeCodeBlocks) {
        return (
          <>
            <MermaidFence code={resolved.code} theme={theme} />
            <noscript>
              {renderStaticMermaidFallback(resolved.code, theme)}
            </noscript>
          </>
        );
      }

      if (language === "ascii" || language === "diagram") {
        return (
          <AsciiFence
            code={resolved.code}
            label="ASCII Diagram"
            theme={theme}
          />
        );
      }

      if (options?.clientSafeCodeBlocks) {
        if (language === "mermaid") {
          return renderStaticMermaidFallback(
            resolved.code,
            theme,
            "ASCII Diagram Fallback",
          );
        }

        return <PreviewCodeFence code={resolved.code} theme={theme} />;
      }

      return (
        <CodeFence
          code={resolved.code}
          language={language || "text"}
          theme={theme}
        />
      );
    },
  };

  if (options?.enablePhaseHeading) {
    components.PhaseHeading = PhaseHeading;
  }

  return components;
}

/**
 * Compile and render MDX content to a React node using the
 * post theme and optional client-safe code block behavior.
 */
export async function renderMdx(
  source: string,
  theme: PostTheme,
  options?: MdxRenderOptions,
) {
  const mdxModule = await evaluate(source, {
    ...runtime,
    remarkPlugins: [remarkMath, remarkGfm, remarkUnwrapStandaloneMedia],
    rehypePlugins: [rehypeKatex],
    useMDXComponents: () => getMdxComponents(theme, options),
  });

  const Content = mdxModule.default;

  return <Content />;
}
