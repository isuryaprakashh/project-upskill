import { articleKey, content, sessionById, TRACK } from '@upskill/shared';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { Body, Button, Card, Check, H1, Icon, ICONS, Muted, openUrl, Screen, st } from '../../components/ui';
import { getSession, logout } from '../../lib/api';
import { retrySync, updateProgress, useProgress, useSyncStatus } from '../../lib/progress';
import { C } from '../../theme';

export default function More() {
  const { page } = useLocalSearchParams<{ page: string }>();
  const p = useProgress();
  const sync = useSyncStatus();
  const router = useRouter();
  const back = <Pressable accessibilityRole="button" onPress={() => router.back()} hitSlop={10} style={{ minHeight: 44, justifyContent: 'center' }}>
    <View style={{ flexDirection: 'row', alignItems: 'center' }}><Icon d={ICONS.back} color={C.ink3} /><Text style={{ color: C.ink3 }}>Library</Text></View>
  </Pressable>;

  if (page === 'reading') return <Screen>
    {back}<H1>Reading list</H1><Muted>Vidya Bodha articles, in reading order.</Muted>
    {content.vidya.paths.map((path) => {
      const articles = content.vidya.articles.filter((article) => article.path === path.id);
      return <Card key={path.id}>
        <Text style={st.ch}>{path.title}</Text>
        <Muted>{articles.length} articles · {path.level}</Muted>
        {articles.map((article) => {
          const key = articleKey(article);
          return <View key={article.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ flex: 1 }}><Text style={{ color: C.ink, fontWeight: '500' }}>{article.title}</Text><Muted>{article.minutes} min · {article.category}</Muted></View>
            <Check on={!!p.done[key]} onChange={() => updateProgress((cur) => ({ ...cur, done: { ...cur.done, [key]: !cur.done[key] } }))} label={`Read ${article.title}`} />
            <Button title="↗" kind="ghost" onPress={() => openUrl(article.url)} />
          </View>;
        })}
      </Card>;
    })}
  </Screen>;

  if (page === 'notes') {
    const ids = Object.keys(p.notes).filter((key) => (p.notes[key] ?? '').trim());
    return <Screen>{back}<H1>Mistake notebook</H1><Muted>Your notes from learning sessions.</Muted>
      {ids.length === 0 ? <Card><Muted>No notes yet. Add a note from any session.</Muted></Card> :
        ids.map((key) => { const session = sessionById(key); return <Card key={key}>
          <Muted>{session ? `${TRACK[session.track].name} · ${session.title}` : key}</Muted><Body>{p.notes[key]}</Body>
        </Card>; })}
    </Screen>;
  }

  if (page === 'account') {
    const user = getSession()?.user;
    return <Screen>{back}<H1>Account</H1>
      <Card style={{ gap: 12 }}>
        <View><Muted>Signed in as</Muted><Body style={{ fontWeight: '700' }}>{user?.name}</Body><Muted>{user?.email}</Muted></View>
        <Body style={{ fontSize: 15 }}>{sync === 'saved' ? 'All changes saved' : sync === 'syncing' ? 'Saving…' : 'Offline. Saved on this phone.'}</Body>
        {sync === 'offline' && <Button title="Try again" kind="secondary" onPress={() => void retrySync()} />}
        <Button title="Sign out everywhere" kind="secondary" onPress={() => void logout()} />
      </Card>
    </Screen>;
  }

  return <Screen>{back}<H1>How it works</H1><Muted>Four learning tracks, with one daily session and a Vidya Bodha article path.</Muted>
    <Card>
      {content.tracks.map((track) => <View key={track.id} style={{ paddingVertical: 9, borderTopWidth: 1, borderTopColor: C.line }}>
        <Body style={{ fontWeight: '700' }}>{track.full}</Body><Muted>{track.days}</Muted>
      </View>)}
    </Card>
    <Muted>Today always opens the next unfinished session for the scheduled track. Missed days do not pile up.</Muted>
  </Screen>;
}
