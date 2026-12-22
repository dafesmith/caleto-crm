import { BRAND } from 'twenty-shared/constants';

const mix = (color: string, percentage: number, base: string) =>
  `color-mix(in srgb, ${color} ${percentage}%, ${base})`;

const getAccentScale = (base: string) => {
  const { accent, accentHover, accentText, text } = BRAND.colors;

  return {
    '--t-accent-accent1': mix(accent, 6, base),
    '--t-accent-accent2': mix(accent, 10, base),
    '--t-accent-accent3': mix(accent, 16, base),
    '--t-accent-accent4': mix(accent, 22, base),
    '--t-accent-accent5': mix(accent, 30, base),
    '--t-accent-accent6': mix(accent, 40, base),
    '--t-accent-accent7': mix(accent, 55, base),
    '--t-accent-accent8': mix(accent, 75, base),
    '--t-accent-accent9': accent,
    '--t-accent-accent10': accentHover,
    '--t-accent-accent11': accentText,
    '--t-accent-accent12': mix(accentText, 45, text),
    '--t-accent-primary': mix(accent, 30, base),
    '--t-accent-secondary': mix(accent, 30, base),
    '--t-accent-tertiary': mix(accent, 16, base),
    '--t-accent-quaternary': mix(accent, 10, base),
    '--t-accent-accent3570': mix(accent, 75, base),
    '--t-accent-accent4060': mix(accent, 75, base),
    '--t-accent-transparent': `color-mix(in srgb, ${accent} 34%, transparent)`,
    '--t-border-color-blue': mix(accent, 55, base),
    '--t-background-transparent-blue': `color-mix(in srgb, ${accent} 34%, transparent)`,
  };
};

const toDeclarations = (variables: Record<string, string>) =>
  Object.entries(variables)
    .map(([name, value]) => `${name}: ${value};`)
    .join(' ');

// Unlayered rules beat twenty-ui's @layer tokens, so the brand wins without touching generated theme files
export const getBrandThemeCss = () => {
  const { background, surface, surfaceRaised, text } = BRAND.colors;
  const fontFamily = `'${BRAND.fonts.body}', sans-serif`;

  const darkVariables = {
    ...getAccentScale(background),
    '--t-background-primary': background,
    '--t-background-secondary': surface,
    '--t-background-tertiary': surfaceRaised,
    '--t-font-family': fontFamily,
  };

  const lightVariables = {
    ...getAccentScale(text),
    '--t-font-family': fontFamily,
  };

  return [
    `.dark { ${toDeclarations(darkVariables)} }`,
    `.light { ${toDeclarations(lightVariables)} }`,
    `body { font-family: ${fontFamily}; }`,
  ].join('\n');
};
