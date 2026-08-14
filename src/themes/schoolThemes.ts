export interface SchoolTheme {
  schoolName: string;
  logo?: string;
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  appBarGradient: string;
}

export const schoolThemes = {
  aster: {
    schoolName: 'Aster Public School',
    primary: '#0b4f8a',
    logo: '/aster-logo.png',
    secondary: '#1f7acb',
    accent: '#4ea8ff',
    background: '#eef5fb',
    surface: '#ffffff',
    appBarGradient: 'linear-gradient(90deg, #083b6b 0%, #0b4f8a 45%, #1f7acb 100%)',
  },

  dps: {
    schoolName: 'Delhi Public School',
    primary: '#14532d',
    secondary: '#16a34a',
    logo: '/dps-logo.png',
    accent: '#4ade80',
    background: '#f0fdf4',
    surface: '#ffffff',
    appBarGradient: 'linear-gradient(90deg, #14532d 0%, #166534 50%, #16a34a 100%)',
  },

  dav: {
    schoolName: 'DAV Public School',
    primary: '#7f1d1d',
    secondary: '#b45309',
    logo: '/dav-logo.png',
    accent: '#f59e0b',
    background: '#fef2f2',
    surface: '#ffffff',
    appBarGradient: 'linear-gradient(90deg, #7f1d1d 0%, #991b1b 50%, #b45309 100%)',
  },
} as const;