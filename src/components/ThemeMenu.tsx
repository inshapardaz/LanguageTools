import { ActionIcon, ColorSwatch, Group, Menu, Text } from '@mantine/core';
import { IconCheck, IconPalette } from '@tabler/icons-react';
import { useI18n } from '../i18n';
import { THEMES, type ThemeName } from '../theme';

// Swatches shown beside each theme's name: [surface, accent]
const SWATCHES: Record<ThemeName, [string, string]> = {
  nawishta: ['#f3ead8', '#163831'],
  white: ['#ffffff', '#2f6fdb'],
  dark: ['#0b0e14', '#5b9bf0'],
  sunny: ['#ece2cb', '#b5451b'],
  solarised: ['#11282b', '#e08a4a'],
};

const LABELS = {
  nawishta: 'themeNawishta',
  white: 'themeWhite',
  dark: 'themeDark',
  sunny: 'themeSunny',
  solarised: 'themeSolarised',
} as const;

interface ThemeMenuProps {
  theme: ThemeName;
  onThemeChange: (theme: ThemeName) => void;
}

// The site theme — Nawishta, or one of vajehyab.com's four looks (White/Dark/Sunny/Solarised) —
// remembered in a cookie shared with the other Nawishta apps. Each theme fixes its own light/dark
// colour scheme, so picking a theme here is also the only light/dark control in the app.
export default function ThemeMenu({ theme, onThemeChange }: ThemeMenuProps) {
  const { t } = useI18n();

  return (
    <Menu position="bottom-end" shadow="md" withinPortal>
      <Menu.Target>
        <ActionIcon variant="subtle" size="lg" aria-label={t('appearanceTitle')}>
          <IconPalette size={20} />
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Label>{t('appearanceTheme')}</Menu.Label>
        {THEMES.map((name) => (
          <Menu.Item
            key={name}
            onClick={() => onThemeChange(name)}
            rightSection={theme === name ? <IconCheck size={14} /> : null}
          >
            <Group gap="xs" wrap="nowrap">
              {SWATCHES[name].map((color) => <ColorSwatch key={color} color={color} size={14} withShadow />)}
              <Text size="sm" fw={theme === name ? 600 : 400}>{t(LABELS[name])}</Text>
            </Group>
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}
