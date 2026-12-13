import { useState, useEffect, useCallback } from 'react';
import {
  Stack, Text, Title, Group, Autocomplete, Button, Paper, SimpleGrid, Card, ThemeIcon, Anchor, Box,
} from '@mantine/core';
import {
  IconSearch, IconLanguage, IconBook, IconLibrary, IconAbc, IconTextSpellcheck, IconEdit,
} from '@tabler/icons-react';
import { useI18n, type TranslationKeys } from '../i18n';
import {
  lookupWord as lookupInDictionaries, suggestHeadwords, getDictionaries, type Article, type DictionaryInfo,
} from '../api/languageTools';
import ArticleView from '../components/ArticleView';
import classes from './Home.module.css';

interface Props {
  onOpenTool: (page: string) => void;
  onBrowseDictionary: (id: string) => void;
}

const TOOLS: { page: string; icon: typeof IconLanguage; labelKey: TranslationKeys; descKey: TranslationKeys }[] = [
  { page: 'converter', icon: IconLanguage, labelKey: 'tabConverter', descKey: 'homeToolConverterDesc' },
  { page: 'dictionary', icon: IconBook, labelKey: 'tabDictionary', descKey: 'homeToolDictionaryDesc' },
  { page: 'natural-dictionary', icon: IconLibrary, labelKey: 'tabNaturalDictionary', descKey: 'homeToolNaturalDictionaryDesc' },
  { page: 'spelling', icon: IconAbc, labelKey: 'tabSpelling', descKey: 'homeToolSpellingDesc' },
  { page: 'corrections', icon: IconTextSpellcheck, labelKey: 'tabCorrections', descKey: 'homeToolCorrectionsDesc' },
  { page: 'editor', icon: IconEdit, labelKey: 'tabEditor', descKey: 'homeToolEditorDesc' },
];

// The landing page: a vajehyab.com-style search banner (just the search box front and centre, on
// the app's secondary/banded surface), big tool cards (modelled on main-site's product showcase
// cards), and a list of dictionaries to browse.
export default function Home({ onOpenTool, onBrowseDictionary }: Props) {
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [results, setResults] = useState<{ headword: string; entries: Article[] } | null>(null);
  const [searching, setSearching] = useState(false);
  const [dictionaries, setDictionaries] = useState<DictionaryInfo[]>([]);

  useEffect(() => {
    getDictionaries().then((page) => setDictionaries(page.data)).catch(() => {});
  }, []);

  const handleSuggest = async (value: string) => {
    setQuery(value);
    if (value.trim().length < 2) { setSuggestions([]); return; }
    try { setSuggestions(await suggestHeadwords(value.trim(), 8)); } catch { setSuggestions([]); }
  };

  const handleSearch = useCallback(async (word?: string) => {
    const w = (word ?? query).trim();
    if (!w) return;
    setSearching(true);
    try {
      setResults({ headword: w, entries: await lookupInDictionaries(w) });
    } catch {
      setResults({ headword: w, entries: [] });
    } finally {
      setSearching(false);
    }
  }, [query]);

  return (
    <Stack gap="xl">
      <Paper radius="lg" p="xl" style={{ background: 'var(--paper-deep)' }}>
        <Stack align="center" gap="md" py="lg">
          <Group gap="xs" w="100%" maw={560} wrap="nowrap">
            <Autocomplete
              size="lg"
              radius="xl"
              style={{ flex: 1 }}
              placeholder={t('natDictLookupPlaceholder')}
              value={query}
              onChange={handleSuggest}
              onOptionSubmit={(value) => { setQuery(value); handleSearch(value); }}
              onKeyDown={(event) => { if (event.key === 'Enter') handleSearch(); }}
              data={suggestions}
              leftSection={<IconSearch size={16} />}
            />
            <Button
              size="lg"
              radius="xl"
              onClick={() => handleSearch()}
              loading={searching}
              style={{ backgroundColor: 'var(--nw-cta-bg)', color: 'var(--nw-cta-fg)' }}
            >
              {t('natDictLookup')}
            </Button>
          </Group>
        </Stack>
      </Paper>

      {results && (
        <Paper p="md" withBorder radius="md">
          <Group justify="space-between" mb="xs">
            <Text fw={600}>{t('natDictResultsFor')} &quot;{results.headword}&quot;</Text>
            <Button variant="subtle" size="compact-xs" onClick={() => setResults(null)}>{t('natDictClose')}</Button>
          </Group>

          {results.entries.length === 0 && <Text c="dimmed" size="sm">{t('natDictNoResults')}</Text>}

          <Stack gap="xs">
            {results.entries.map((entry, i) => (
              <Paper key={i} p="sm" withBorder radius="sm">
                <Text size="xs" fw={600} c="accent" tt="uppercase" mb={4}>{entry.dictionaryName}</Text>
                <Text size="lg" fw={700} mb={4}>{entry.headword}</Text>
                <ArticleView article={entry} />
              </Paper>
            ))}
          </Stack>
        </Paper>
      )}

      <div>
        <Title order={3} mb="md">{t('homeToolsHeading')}</Title>
        <SimpleGrid cols={{ base: 2, sm: 3, lg: 6 }} spacing="md">
          {TOOLS.map(({ page, icon: Icon, labelKey, descKey }) => (
            <Card
              key={page}
              radius="lg"
              padding="lg"
              withBorder
              className={classes.toolCard}
              onClick={() => onOpenTool(page)}
            >
              <div className={classes.toolBlob} />
              <ThemeIcon size={48} radius="xl" className={classes.toolIcon}>
                <Icon size={24} stroke={1.5} />
              </ThemeIcon>
              <Title order={5} mt="sm">{t(labelKey)}</Title>
              <Text c="dimmed" size="xs" mt={4} className={classes.toolDescription}>{t(descKey)}</Text>
            </Card>
          ))}
        </SimpleGrid>
      </div>

      {dictionaries.length > 0 && (
        <div>
          <Title order={3} mb="md">{t('homeDictionariesHeading')}</Title>
          <Paper withBorder radius="md">
            {dictionaries.map((dict, i) => (
              <Anchor
                key={dict.id}
                className={classes.dictionaryRow}
                onClick={() => onBrowseDictionary(String(dict.id))}
                style={i > 0 ? { borderTop: '1px solid var(--nw-line)' } : undefined}
              >
                <Group justify="space-between" p="md" wrap="nowrap">
                  <Box>
                    <Text fw={500}>{dict.name}</Text>
                    {dict.description && <Text size="xs" c="dimmed">{dict.description}</Text>}
                  </Box>
                  <Text size="sm" c="dimmed" style={{ flexShrink: 0 }}>
                    {dict.entryCount.toLocaleString()} {t('natDictEntries')}
                  </Text>
                </Group>
              </Anchor>
            ))}
          </Paper>
        </div>
      )}
    </Stack>
  );
}
