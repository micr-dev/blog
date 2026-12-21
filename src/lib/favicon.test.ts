import { describe, expect, it } from "vitest";
import { getPostFaviconSvg, getPostIcons } from "@/lib/favicon";
import { getAllPostSlugs, getPostBySlug } from "@/lib/posts";
import { defaultPostTheme } from "@/lib/site-config";

const hackathonColors = {
  ...defaultPostTheme.colors,
  background: "#f1e6c8",
  heading: "#0e0e0e",
  accent: "#cc3a2c",
};

/** Decode the icon URL that getPostIcons hands to Next.js metadata. */
function decodeIconSvg(colors: typeof defaultPostTheme.colors) {
  const icons = getPostIcons(colors) as { icon: { url: string; type: string } };
  const prefix = "data:image/svg+xml,";
  expect(icons.icon.url.startsWith(prefix)).toBe(true);
  return decodeURIComponent(icons.icon.url.slice(prefix.length));
}

describe("getPostIcons", () => {
  it("paints only the scythe outline and accent fill with no background tile", () => {
    const svg = decodeIconSvg(hackathonColors);

    expect(svg).toBe(getPostFaviconSvg(hackathonColors));
    expect(svg).not.toContain("<rect");
    expect(svg.match(/fill="[^"]+"/g)).toMatchInlineSnapshot(`
      [
        "fill="#050404"",
        "fill="#cc3a2c"",
      ]
    `);
  });

  it("declares an SVG icon and keeps the apple touch icon", () => {
    const icons = getPostIcons(defaultPostTheme.colors) as {
      icon: { type: string };
      apple: string;
    };
    expect(icons.icon.type).toBe("image/svg+xml");
    expect(icons.apple).toBe("/apple-icon.png");
  });

  it("builds a transparent themed icon for every post from its accent color", async () => {
    const slugs = await getAllPostSlugs();
    expect(slugs.length).toBeGreaterThan(0);

    for (const slug of slugs) {
      const post = await getPostBySlug(slug);
      expect(post, slug).not.toBeNull();
      const { colors } = post!.theme;
      const svg = decodeIconSvg(colors);
      expect(svg, slug).not.toContain("<rect");
      expect(svg, slug).toContain(`<path fill="${colors.accent}"`);
    }
  });
});
