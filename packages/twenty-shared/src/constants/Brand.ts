// Single source of truth for the Caleto CRM rebrand. Change values here, then
// rebuild twenty-shared; front, server and emails all read from this object.
export const BRAND = {
  name: 'Caleto',
  productName: 'Caleto CRM',
  description: 'The CRM for Caleto client agencies',
  websiteUrl: 'https://caleto.com',
  // AGPLv3 section 13: users of the hosted app must be able to get the modified source.
  sourceCodeUrl: 'https://github.com/dafesmith/caleto-crm',
  termsUrl: 'https://caleto.com/terms',
  privacyPolicyUrl: 'https://caleto.com/privacy',
  logoUrl: '/images/brand/caleto-mark.svg',
  emailFromName: 'Caleto CRM',
  // Emails need a public absolute URL for the logo; move it to caleto.com once hosted there.
  emailLogoUrl:
    'https://raw.githubusercontent.com/dafesmith/caleto-crm/caleto-crm/packages/twenty-front/public/images/icons/windows11/Square150x150Logo.scale-100.png',
  colors: {
    accent: '#FF4D18',
    accentHover: '#E8440F',
    accentText: '#D93A0B',
    accentTextOnDark: '#FF8A66',
    background: '#FFFFFF',
    text: '#0B0B0D',
  },
  fonts: {
    body: 'Manrope',
    heading: 'Funnel Display',
    googleFontsUrl:
      'https://fonts.googleapis.com/css2?family=Funnel+Display:wght@400;500;600;700&family=Manrope:wght@400;500;600;700&display=swap',
  },
  upstream: {
    name: 'Twenty',
    url: 'https://twenty.com',
    repositoryUrl: 'https://github.com/twentyhq/twenty',
    license: 'AGPLv3',
  },
} as const;
