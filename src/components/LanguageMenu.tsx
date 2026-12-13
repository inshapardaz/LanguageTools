import { ActionIcon, Avatar, Menu } from '@mantine/core';
import { useI18n, type Locale } from '../i18n';

// Matches main-site's own language switcher (components/layout/languageSwitch.jsx): a small
// Avatar showing the current language's key, opening a menu of the others by name.
const LANGUAGES: { key: Locale; name: string }[] = [
  { key: 'en', name: 'English' },
  { key: 'ur', name: 'اردو' },
];

export default function LanguageMenu() {
  const { locale, setLocale, t } = useI18n();
  const current = LANGUAGES.find((lang) => lang.key === locale) ?? LANGUAGES[0];

  return (
    <Menu position="bottom-end" shadow="md" withinPortal>
      <Menu.Target>
        <ActionIcon variant="default" size="lg" radius="md" aria-label={t('language')}>
          <Avatar radius="sm" size="sm" color="gray">{current.key.toUpperCase()}</Avatar>
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>
        {LANGUAGES.map((lang) => (
          <Menu.Item
            key={lang.key}
            disabled={lang.key === locale}
            onClick={() => setLocale(lang.key)}
            leftSection={<Avatar radius="sm" size="sm" color="gray">{lang.key.toUpperCase()}</Avatar>}
          >
            {lang.name}
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}
