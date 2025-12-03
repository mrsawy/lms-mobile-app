import { DarkTheme, DefaultTheme, type Theme } from '@react-navigation/native';

export const THEME = {
  light: {
    background: 'hsl(240 10% 95%)',
    foreground: 'hsl(279 43% 44%)',
    card: 'hsl(0 0% 100%)',
    cardForeground: 'hsl(279 43% 44%)',
    popover: 'hsl(268 15% 86%)',
    popoverForeground: 'hsl(279 43% 44%)',
    primary: 'hsl(268 52% 75%)',
    primaryForeground: 'hsl(0 0% 100%)',
    secondary: 'hsl(268 15% 86%)',
    secondaryForeground: 'hsl(279 43% 44%)',
    muted: 'hsl(265 12% 91%)',
    mutedForeground: 'hsl(279 34% 55%)',
    accent: 'hsl(235 68% 70%)',
    accentForeground: 'hsl(0 0% 100%)',
    destructive: 'hsl(20 100% 60%)',
    destructiveForeground: 'hsl(0 0% 100%)',
    border: 'hsl(271 17% 81%)',
    input: 'hsl(268 15% 86%)',
    ring: 'hsl(297 100% 60%)',
    radius: '0.35rem',

    // Optional chart defaults (not provided in your theme)
    chart1: 'hsl(12 76% 61%)',
    chart2: 'hsl(173 58% 39%)',
    chart3: 'hsl(197 37% 24%)',
    chart4: 'hsl(43 74% 66%)',
    chart5: 'hsl(27 87% 67%)',
  },

  dark: {
    background: 'hsl(284 25% 22%)',
    foreground: 'hsl(272 43% 88%)',
    card: 'hsl(284 30% 24%)',
    cardForeground: 'hsl(272 43% 88%)',
    popover: 'hsl(280 32% 40%)',
    popoverForeground: 'hsl(272 43% 88%)',
    primary: 'hsl(268 52% 75%)',
    primaryForeground: 'hsl(284 30% 24%)',
    secondary: 'hsl(279 34% 48%)',
    secondaryForeground: 'hsl(272 43% 88%)',
    muted: 'hsl(276 29% 30%)',
    mutedForeground: 'hsl(274 40% 75%)',
    accent: 'hsl(210 42% 85%)',
    accentForeground: 'hsl(284 30% 24%)',
    destructive: 'hsl(3 65% 76%)',
    destructiveForeground: 'hsl(284 30% 24%)',
    border: 'hsl(282 32% 32%)',
    input: 'hsl(282 32% 32%)',
    ring: 'hsl(305 59% 79%)',
    radius: '0.35rem',

    chart1: 'hsl(220 70% 50%)',
    chart2: 'hsl(160 60% 45%)',
    chart3: 'hsl(30 80% 55%)',
    chart4: 'hsl(280 65% 60%)',
    chart5: 'hsl(340 75% 55%)',
  },
};

export const NAV_THEME: Record<'light' | 'dark', Theme> = {
  light: {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: THEME.light.background,
      border: THEME.light.border,
      card: THEME.light.card,
      notification: THEME.light.destructive,
      primary: THEME.light.primary,
      text: THEME.light.foreground,
    },
  },
  dark: {
    ...DarkTheme,
    colors: {
      ...DarkTheme.colors,
      background: THEME.dark.background,
      border: THEME.dark.border,
      card: THEME.dark.card,
      notification: THEME.dark.destructive,
      primary: THEME.dark.primary,
      text: THEME.dark.foreground,
    },
  },
};
