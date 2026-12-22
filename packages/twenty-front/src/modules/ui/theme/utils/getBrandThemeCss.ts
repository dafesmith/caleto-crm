import { BRAND } from 'twenty-shared/constants';

const BACKGROUND = 'var(--t-background-primary)';

const mix = (color: string, percentage: number) =>
  `color-mix(in srgb, ${color} ${percentage}%, ${BACKGROUND})`;

const getAccentScale = (accentText: string) => {
  const { accent, accentHover } = BRAND.colors;

  return {
    '--t-accent-accent1': mix(accent, 6),
    '--t-accent-accent2': mix(accent, 10),
    '--t-accent-accent3': mix(accent, 16),
    '--t-accent-accent4': mix(accent, 22),
    '--t-accent-accent5': mix(accent, 30),
    '--t-accent-accent6': mix(accent, 40),
    '--t-accent-accent7': mix(accent, 55),
    '--t-accent-accent8': mix(accent, 75),
    '--t-accent-accent9': accent,
    '--t-accent-accent10': accentHover,
    '--t-accent-accent11': accentText,
    '--t-accent-accent12': accentText,
    '--t-accent-primary': mix(accent, 30),
    '--t-accent-secondary': mix(accent, 30),
    '--t-accent-tertiary': mix(accent, 16),
    '--t-accent-quaternary': mix(accent, 10),
    '--t-accent-accent3570': mix(accent, 75),
    '--t-accent-accent4060': mix(accent, 75),
    '--t-accent-transparent': `color-mix(in srgb, ${accent} 34%, transparent)`,
    '--t-border-color-blue': mix(accent, 55),
    '--t-background-transparent-blue': `color-mix(in srgb, ${accent} 34%, transparent)`,
  };
};

const toDeclarations = (variables: Record<string, string>) =>
  Object.entries(variables)
    .map(([name, value]) => `${name}: ${value};`)
    .join(' ');

// Unlayered rules beat twenty-ui's @layer tokens, so the brand wins without touching generated theme files
export const getBrandThemeCss = () => {
  const fontFamily = `'${BRAND.fonts.body}', sans-serif`;

  const lightVariables = {
    ...getAccentScale(BRAND.colors.accentText),
    '--t-font-family': fontFamily,
  };

  const darkVariables = {
    ...getAccentScale(BRAND.colors.accentTextOnDark),
    '--t-font-family': fontFamily,
  };

  return [
    `.light { ${toDeclarations(lightVariables)} }`,
    `.dark { ${toDeclarations(darkVariables)} }`,
    `body { font-family: ${fontFamily}; }`,
  ].join('\n');
};
