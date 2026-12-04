import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import type { IGardenTheme } from "@zendeskgarden/react-theming";
import { ThemeProvider } from "@zendeskgarden/react-theming";
import { ModalContainerProvider } from "./modal-container/ModalContainerProvider";
import { onPageColorsChange, withPageColors } from "./pageColors";

export function ThemeProviders({
  theme,
  children,
}: {
  theme: IGardenTheme;
  children: ReactNode;
}) {
  // Follow the page when the visitor switches between light and dark mode
  const [colorChanges, setColorChanges] = useState(0);
  useEffect(
    () => onPageColorsChange(() => setColorChanges((count) => count + 1)),
    []
  );
  const currentTheme = useMemo(
    () => (colorChanges === 0 ? theme : withPageColors(theme)),
    [theme, colorChanges]
  );

  return (
    <ThemeProvider theme={currentTheme}>
      <ModalContainerProvider>{children}</ModalContainerProvider>
    </ThemeProvider>
  );
}
