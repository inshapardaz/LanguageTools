import { AppShell, Avatar, Group, NavLink, Title, Text, Box, SegmentedControl, Loader, Center, Button, Menu, UnstyledButton, Burger, Drawer, Divider, ScrollArea } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconLogin, IconChevronDown, IconSettings, IconLockPassword, IconLogout } from '@tabler/icons-react';
import { lazy, Suspense, useState } from 'react';
import { useRouter } from './router';
import { useI18n } from './i18n';
import { useAuth } from './auth';
import ThemeMenu from './components/ThemeMenu';
import AppSwitcher from './components/AppSwitcher';
import { MAIN_SITE, accountUrl } from './config';
import { type ThemeName } from './theme';
import logo from './assets/logo.png';
import classes from './App.module.css';

// Lazy-loaded page components for bundle splitting
const Home = lazy(() => import('./pages/Home'));
const Converter = lazy(() => import('./pages/Converter'));
const DictionaryManager = lazy(() => import('./pages/DictionaryManager'));
const NaturalDictionary = lazy(() => import('./pages/NaturalDictionary'));
const SpellingWords = lazy(() => import('./pages/SpellingWords'));
const Corrections = lazy(() => import('./pages/Corrections'));
const TextEditor = lazy(() => import('./pages/TextEditor'));

interface AppProps {
  theme: ThemeName;
  onThemeChange: (theme: ThemeName) => void;
}

const NAV_ITEMS = [
  { value: 'converter', label: 'tabConverter' },
  { value: 'dictionary', label: 'tabDictionary' },
  { value: 'natural-dictionary', label: 'tabNaturalDictionary' },
  { value: 'spelling', label: 'tabSpelling' },
  { value: 'corrections', label: 'tabCorrections' },
  { value: 'editor', label: 'tabEditor' },
] as const;

export default function App({ theme, onThemeChange }: AppProps) {
  const { route, setPage, browseDictionary, backToList } = useRouter();
  const { locale, setLocale, t } = useI18n();
  const { user, loading: authLoading, login, logout } = useAuth();
  const [userMenuOpened, setUserMenuOpened] = useState(false);
  const [drawerOpened, { toggle: toggleDrawer, close: closeDrawer }] = useDisclosure(false);

  const activeTab = route.page === 'home' ? 'home'
    : route.page === 'natural-dictionary' ? 'natural-dictionary'
    : route.page === 'dictionary' ? 'dictionary'
    : route.page === 'spelling' ? 'spelling'
    : route.page === 'corrections' ? 'corrections'
    : route.page === 'editor' ? 'editor'
    : 'converter';

  return (
    <AppShell
      header={{ height: 60 }}
      footer={{ height: 48 }}
      padding="md"
      styles={{
        main: { display: 'flex', flexDirection: 'column', minHeight: '100vh' },
        header: {
          fontFamily: 'var(--mantine-font-family)',
          backgroundColor: 'var(--nw-chrome-bg)',
          borderBottom: '3px solid var(--nw-chrome-rule)',
        },
        footer: {
          fontFamily: 'var(--mantine-font-family)',
          backgroundColor: 'var(--nw-chrome-footer-bg)',
          borderTop: '3px solid var(--nw-chrome-rule)',
        },
      }}
    >
      <AppShell.Header px="md" className={classes.header} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--mantine-spacing-md)' }}>
        <Group h="100%" gap="md" wrap="nowrap" style={{ flex: 1, minWidth: 0 }}>
          {/* The logo goes to the Nawishta home page */}
          <a href={MAIN_SITE} aria-label={t('appsLogo')} title={t('appsLogo')} className={classes.logoLink} style={{ flexShrink: 0 }}>
            <img src={logo} alt="" className={classes.logo} />
          </a>
          <Title order={3} size="h4" ff="heading" className={classes.title} style={{ flexShrink: 0, whiteSpace: 'nowrap' }}>
            <a
              href="/"
              className={classes.titleLink}
              onClick={(event) => { event.preventDefault(); setPage('home'); }}
            >
              {t('appTitle')}
              <Text component="span" size="xs" visibleFrom="xl" ff="text" ml="xs" className={classes.subtitle}>{t('appSubtitle')}</Text>
            </a>
          </Title>

          <Group h="100%" gap={0} wrap="nowrap" className={classes.nav} component="nav" aria-label={t('appTitle')} visibleFrom="sm">
            {NAV_ITEMS.map(({ value, label }) => (
              <NavLink
                key={value}
                href={`/${value}`}
                label={t(label)}
                active={activeTab === value}
                noWrap
                className={classes.navLink}
                onClick={(event) => {
                  event.preventDefault();
                  setPage(value);
                }}
              />
            ))}
          </Group>
        </Group>

        <Group gap="xs" wrap="nowrap" style={{ flexShrink: 0 }} visibleFrom="sm">
          {/* Other Nawishta apps */}
          <AppSwitcher />

          {/* Account: login happens on the main site, which shares the API's cookies */}
          {!authLoading && (user ? (
            <Menu
              shadow="md"
              position="bottom-end"
              transitionProps={{ transition: 'pop-top-right' }}
              onClose={() => setUserMenuOpened(false)}
              onOpen={() => setUserMenuOpened(true)}
            >
              <Menu.Target>
                <UnstyledButton className={classes.user}>
                  <Group gap={7} wrap="nowrap">
                    <Avatar alt={user.name} radius="xl" size={28} className={classes.avatar} />
                    <Text fw={500} size="sm" lh={1} mr={3} c="var(--nw-chrome-fg)">{user.name}</Text>
                    <IconChevronDown
                      size={16}
                      stroke={1.5}
                      style={{
                        color: 'var(--nw-chrome-fg)',
                        transform: userMenuOpened ? 'rotate(180deg)' : 'rotate(0)',
                        transitionDuration: '250ms',
                      }}
                    />
                  </Group>
                </UnstyledButton>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Item component="a" href={accountUrl('/profile')} leftSection={<IconSettings size={16} stroke={1.5} />}>
                  {t('authProfile')}
                </Menu.Item>
                <Menu.Item component="a" href={accountUrl('/account/change-password')} leftSection={<IconLockPassword size={16} stroke={1.5} />}>
                  {t('authChangePassword')}
                </Menu.Item>
                <Menu.Divider />
                <Menu.Item onClick={() => logout()} leftSection={<IconLogout size={16} stroke={1.5} />}>
                  {t('authLogout')}
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
          ) : (
            <Button size="compact-sm" variant="light" leftSection={<IconLogin size={14} />} onClick={login}>{t('authLogin')}</Button>
          ))}
        </Group>

        <Burger
          opened={drawerOpened}
          onClick={toggleDrawer}
          hiddenFrom="sm"
          color="var(--nw-chrome-fg)"
          aria-label={t('appTitle')}
        />
      </AppShell.Header>

      <Drawer
        opened={drawerOpened}
        onClose={closeDrawer}
        size="100%"
        padding="md"
        title={
          <Group gap="xs">
            <img src={logo} alt="" className={classes.logo} />
            <Title order={4} size="h4" ff="heading" c="var(--nw-chrome-rule)">{t('appTitle')}</Title>
          </Group>
        }
        hiddenFrom="sm"
        zIndex={1000000}
      >
        <ScrollArea h="calc(100vh - 80px)" mx="-md">
          <Divider my="sm" />
          <NavLink
            href="/"
            label={t('navHome')}
            active={activeTab === 'home'}
            onClick={(event) => {
              event.preventDefault();
              setPage('home');
              closeDrawer();
            }}
          />
          {NAV_ITEMS.map(({ value, label }) => (
            <NavLink
              key={value}
              href={`/${value}`}
              label={t(label)}
              active={activeTab === value}
              onClick={(event) => {
                event.preventDefault();
                setPage(value);
                closeDrawer();
              }}
            />
          ))}

          <Divider my="sm" />

          <Group my="sm" px="md">
            <AppSwitcher />
          </Group>

          <Divider my="sm" />

          {!authLoading && (user ? (
            <>
              <NavLink component="a" href={accountUrl('/profile')} label={t('authProfile')} leftSection={<IconSettings size={16} stroke={1.5} />} />
              <NavLink component="a" href={accountUrl('/account/change-password')} label={t('authChangePassword')} leftSection={<IconLockPassword size={16} stroke={1.5} />} />
              <NavLink onClick={() => { logout(); closeDrawer(); }} label={t('authLogout')} leftSection={<IconLogout size={16} stroke={1.5} />} />
            </>
          ) : (
            <Group justify="center" px="md" pb="xl">
              <Button fullWidth leftSection={<IconLogin size={14} />} onClick={() => { login(); closeDrawer(); }}>{t('authLogin')}</Button>
            </Group>
          ))}
        </ScrollArea>
      </Drawer>

      <AppShell.Main>
        <Box style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <Suspense fallback={<Center py="xl"><Loader size="md" /></Center>}>
            {activeTab === 'home' && <Home onOpenTool={setPage} onBrowseDictionary={browseDictionary} />}
            {activeTab === 'converter' && <Converter />}
            {activeTab === 'dictionary' && <DictionaryManager />}
            {activeTab === 'spelling' && <SpellingWords />}
            {activeTab === 'corrections' && <Corrections urlParams={route.params} />}
            {activeTab === 'natural-dictionary' && (
              <NaturalDictionary
                activeDictionaryId={route.dictionaryId}
                urlParams={route.params}
                onBrowse={browseDictionary}
                onBackToList={backToList}
              />
            )}
            {activeTab === 'editor' && <TextEditor />}
          </Suspense>
        </Box>
      </AppShell.Main>

      <AppShell.Footer px="md" className={classes.footer}>
        <Group h="100%" justify="flex-end">
          {/* Language toggle */}
          <SegmentedControl
            size="xs"
            value={locale}
            onChange={(v) => setLocale(v as 'en' | 'ur')}
            data={[
              { value: 'en', label: 'EN' },
              { value: 'ur', label: 'اردو' },
            ]}
          />

          {/* Theme: Nawishta, or one of vajehyab.com's four looks (White/Dark/Sunny/Solarised).
              Each fixes its own light/dark colour scheme, so there is no separate toggle. */}
          <ThemeMenu theme={theme} onThemeChange={onThemeChange} />
        </Group>
      </AppShell.Footer>
    </AppShell>
  );
}
