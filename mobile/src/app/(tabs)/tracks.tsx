import { ARTICLES, articleKey, content, nextSession, speakPrompt, TRACK, TRACK_IDS, trackProgress, todayPlan } from '@upskill/shared';
import type { TrackId } from '@upskill/shared';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { SpeakModal } from '../../components/SpeakModal';
import { Badge, Bar, Card, H1, H2, Muted, Row, Screen, Segmented } from '../../components/ui';
import { updateProgress, useProgress } from '../../lib/progress';
import { C, TRACK_COLOR } from '../../theme';

export default function Tracks() {
  const p = useProgress();
  const router = useRouter();
  const [tab, setTab] = useState<TrackId>('dsa');
  const [speaking, setSpeaking] = useState(false);
  const progress = trackProgress(p, tab);
  const sessionTrack = tab === 'sd' ? null : tab;
  const list = sessionTrack ? content.sessions[sessionTrack] : [];
  const next = sessionTrack ? nextSession(content, p, sessionTrack) : null;

  return (
    <Screen>
      <H1>Learning tracks</H1>
      <Segmented value={tab} onChange={setTab} options={TRACK_IDS.map((id) => [id, TRACK[id].name])} />
      <Card style={{ gap: 8 }}>
        <H2>{TRACK[tab].full}</H2>
        <Muted>{progress.done} of {progress.total} completed</Muted>
        <Bar pct={progress.pct} color={TRACK_COLOR[tab].c} />
      </Card>
      {tab === 'sd' ? (
        <Card>
          <Text style={{ color: C.ink2, fontWeight: '600', marginBottom: 8 }}>Vidya Bodha reading path</Text>
          {ARTICLES.map((article) => {
            const key = articleKey(article);
            const done = !!p.done[key];
            return <Row key={article.id} title={article.title} sub={`${article.category} · ${article.minutes} min · ${article.tier}`}
              onPress={() => updateProgress((cur) => ({ ...cur, done: { ...cur.done, [key]: !cur.done[key] } }))}
              right={<Badge tone={done ? 'ok' : 'primary'}>{done ? 'Read' : 'Mark read'}</Badge>} />;
          })}
        </Card>
      ) : (
        <Card>
          <Text style={{ color: C.ink2, fontWeight: '600', marginBottom: 8 }}>Sessions</Text>
          {list.map((session, i) => <Row key={session.id} title={session.title} sub={`${session.unit} · ${session.kind}`}
            onPress={() => router.push(`/session/${session.id}`)}
            left={<Text style={{ color: C.ink3, width: 22 }}>{i + 1}</Text>}
            right={p.done[session.id] ? <Badge tone="ok">Done</Badge> : session.id === next?.id ? <Badge tone="primary">Next</Badge> : undefined} />)}
          {list.length === 0 && <Muted>No sessions available.</Muted>}
        </Card>
      )}
      <Card onPress={() => setSpeaking(true)}>
        <Text style={{ color: C.ink2, fontWeight: '600' }}>Speaking practice</Text>
        <Muted>Practise explaining what you learned.</Muted>
      </Card>
      {speaking && <SpeakModal prompt={speakPrompt(todayPlan(p).session)} onClose={() => setSpeaking(false)} />}
    </Screen>
  );
}
