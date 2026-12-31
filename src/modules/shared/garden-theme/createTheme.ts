import type { IButtonProps } from "@zendeskgarden/react-buttons";
import type { IGardenTheme } from "@zendeskgarden/react-theming";
import { DEFAULT_THEME, getColor } from "@zendeskgarden/react-theming";
import { css } from "styled-components";
import { withPageColors } from "./pageColors";

export interface Settings {
  background_color: string;
  text_color: string;
  brand_color: string;
  brand_text_color: string;
  link_color: string;
  hover_link_color: string;
  visited_link_color: string;
}

const createAccessibleFormControlStyle = (isWrapper: boolean) => {
  const invalidSelector = isWrapper
    ? ':has(input[aria-invalid="true"])'
    : '[aria-invalid="true"]';

  return css`
    /* The theme's field edge (grey, 3:1 against the page), or Garden's
       border with more contrast; :not() keeps the validation colors */
    &:not(${invalidSelector}) {
      border-color: ${(p) =>
        `var(--mn-field-border, ${getColor({
          theme: p.theme,
          variable: "border.default",
          dark: { offset: -100 },
          light: { offset: 300 },
        })})`};
    }

    /* Enhanced hover state */
    &:hover:not(${invalidSelector}) {
      border-color: ${(p) =>
        getColor({
          theme: p.theme,
          variable: "border.primaryEmphasis",
          dark: { offset: -100 },
          light: { offset: 100 },
        })};
    }
  `;
};

// The page's field corner radius as a length, such as "9.6px". Garden computes
// with this value (avatars add or take a pixel), so it can't be a CSS variable.
// Read through a hidden element, which resolves the theme's calc().
export function pageInputRadius(): string | null {
  const root = document.documentElement;
  if (
    !document.body ||
    !getComputedStyle(root).getPropertyValue("--mn-radius-input").trim()
  ) {
    return null;
  }
  const probe = document.createElement("div");
  probe.style.cssText =
    "position:absolute;visibility:hidden;border-top-left-radius:var(--mn-radius-input)";
  document.body.appendChild(probe);
  const value = getComputedStyle(probe).borderTopLeftRadius;
  probe.remove();
  return /^\d+(\.\d+)?px$/.test(value) ? value : null;
}

// Fields the same size as the rest of the page: 44 px tall, like the buttons,
// the search boxes and the fields the theme draws itself, and the same inset
// as a button's label. Zendesk's own fields are 40 px with a 12 px inset,
// which reads tighter than everything around them.
const formControlSizeStyle = css`
  && {
    min-height: 2.75rem;
    padding-inline: 1rem;
  }
`;

const accessibleFormInputStyle = css`
  ${createAccessibleFormControlStyle(false)}
  ${formControlSizeStyle}
`;
const accessibleFormWrapperStyle = css`
  ${createAccessibleFormControlStyle(true)}
  ${formControlSizeStyle}
`;

// Colors come from the page's design tokens when it has them (presets and
// dark mode included), with the settings as the fallback
export function createTheme(settings: Settings): IGardenTheme {
  return withPageColors({
    ...DEFAULT_THEME,
    rtl: document.dir === "rtl",
    fonts: {
      ...DEFAULT_THEME.fonts,
      system: `var(--mn-font-text, ${DEFAULT_THEME.fonts.system})`,
    },
    // Forms and lists at the theme's text size: 16 px fields also stop
    // phones from zooming in when a field gets focus. Pixel values, because
    // Garden computes line heights and paddings from them.
    fontSizes: {
      ...DEFAULT_THEME.fontSizes,
      sm: "13px",
      md: "16px",
    },
    lineHeights: {
      ...DEFAULT_THEME.lineHeights,
      md: "24px",
    },
    borderRadii: {
      ...DEFAULT_THEME.borderRadii,
      md: pageInputRadius() || DEFAULT_THEME.borderRadii.md,
    },
    colors: {
      ...DEFAULT_THEME.colors,
      primaryHue: settings.brand_color,
      variables: {
        ...DEFAULT_THEME.colors.variables,
        light: {
          ...DEFAULT_THEME.colors.variables.light,
          background: {
            ...DEFAULT_THEME.colors.variables.light.background,
            default: settings.background_color,
            raised: settings.background_color,
            recessed: settings.background_color,
            subtle: settings.background_color,
          },
          foreground: {
            ...DEFAULT_THEME.colors.variables.light.foreground,
            default: settings.text_color,
          },
        },
      },
    },
    components: {
      "buttons.anchor": css`
        color: var(--mn-link, ${settings.link_color});

        :hover,
        :active,
        :focus {
          color: var(--mn-link-hover, ${settings.hover_link_color});
        }

        &:visited {
          color: var(--mn-link-visited, ${settings.visited_link_color});
        }
      `,
      "buttons.button": css`
        ${(props: IButtonProps) =>
          !props.isLink &&
          css`
            border-radius: var(--mn-radius-btn, 4px);
          `}
        ${(props: IButtonProps) =>
          props.isPrimary &&
          css`
            color: var(--mn-on-accent, ${settings.brand_text_color});
          `}
      `,
      // Tags (a request's status in the list, for example) take their corners
      // from the "Button shape" and "Corner radius" settings, like the
      // theme's status labels
      "tags.tag_view": css`
        border-radius: var(--mn-radius-btn, 4px);
      `,
      // A table's sort buttons (the request list's column headers) are at
      // least 24px tall, like every other control (WCAG 2.5.8). The negative
      // margin keeps their text in line with the headers that don't sort.
      "tables.sortable": css`
        padding-block: 3px;
        margin-block: -3px;
      `,
      "forms.input": accessibleFormInputStyle,
      "forms.textarea": accessibleFormInputStyle,
      "forms.faux_input": accessibleFormInputStyle,
      "dropdowns.combobox.trigger": accessibleFormWrapperStyle,
      // Checkboxes stay square: Garden gives them the field radius, which
      // made them look round like radio buttons
      "forms.checkbox": css`
        & ~ [data-garden-id="forms.checkbox_label"]::before {
          border-radius: min(var(--mn-radius-input, 4px), 4px);
        }
      `,
      // The attachments drop zone has the same edge as the fields; hover
      // keeps Garden's color, and a file dragged over it still tints it
      "forms.file_upload": css`
        &:not(:hover):not(:active):not([aria-disabled="true"]) {
          border-color: ${(p) =>
            `var(--mn-field-border, ${getColor({
              theme: p.theme,
              variable: "border.emphasis",
            })})`};
        }
      `,
    },
  });
}
