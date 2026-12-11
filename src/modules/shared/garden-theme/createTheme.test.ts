import { math } from "polished";
import { createTheme } from "./createTheme";

const settings = {
  background_color: "#ffffff",
  text_color: "#111111",
  brand_color: "#111111",
  brand_text_color: "#ffffff",
  link_color: "#111111",
  hover_link_color: "#3c3c3c",
  visited_link_color: "#111111",
};

describe("createTheme", () => {
  // Garden computes with these values (avatars use the radius plus or minus
  // one pixel); a CSS variable makes that throw and the page's form crash
  it("gives Garden lengths it can compute with", () => {
    const theme = createTheme(settings);
    expect(theme.borderRadii.md).not.toContain("var(");
    expect(() => math(`${theme.borderRadii.md} + 1`)).not.toThrow();
    expect(() => math(`${theme.borderRadii.md} - 1`)).not.toThrow();
    expect(() => math(`${theme.fontSizes.md} * 1.5`)).not.toThrow();
    expect(() => math(`${theme.lineHeights.md} - 2`)).not.toThrow();
  });
});
