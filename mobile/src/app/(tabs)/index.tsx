import { content, currentStreak, DAY_NAMES, nextArticle, speakPrompt, today, todayPlan, TRACK, TRACK_IDS, trackProgress, week, weekPlan } from '@upskill/shared';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { SpeakModal } from '../../components/SpeakModal';
import { Bar, Card, H1, Muted, Row, Screen } from '../../components/ui';
import { listJobs } from '../../lib/api';
import { useProgress } from '../../lib/progress';
import { C, TRACK_COLOR } from '../../theme';

export default function Today() {
  const p = useProgress();
  const router = useRouter();
  const [speaking, setSpeaking] = useState(false);
  const [applied, setApplied] = useState(0);
  const now = new Date();
  const t = today();
  const wk = week(p);
  const plan = todayPlan(p, now);
  const article = nextArticle(p);
  const weekDays = weekPlan(p, now);

  useEffect(() => {
    listJobs().then((jobs) => setApplied(jobs.filter((j) => j.applied && t - Math.floor(Date.parse(j.applied) / 86400000) < 7).length)).catch(() => {});
  }, [t]);

  return (
    <Screen>
      <H1>To-do</H1>
      <Muted>{DAY_NAMES[now.getDay()]} · week {wk}</Muted>
      <Card style={{ backgroundColor: '#26233A', borderColor: '#26233A', gap: 8 }}>
        <Text style={{ color: '#fff', fontSize: 13 }}>{TRACK[plan.track].full}</Text>
        <Text style={{ color: '#fff', fontSize: 21, fontWeight: '700' }}>{plan.session?.title ?? (plan.doneToday ? 'Today’s session complete' : 'All sessions complete')}</Text>
        <Text style={{ color: '#fff', fontSize: 13 }}>{plan.why}</Text>
        {plan.session && <Pressable onPress={() => router.push(`/session/${plan.session!.id}`)} style={{ alignSelf: 'flex-start', backgroundColor: '#fff', borderRadius: 8, paddingHorizontal: 16, paddingVertical: 12 }}>
          <Text style={{ color: '#26233A', fontWeight: '700' }}>Open session →</Text>
        </Pressable>}
      </Card>
      {article && <Card onPress={() => router.push('/tracks')} style={{ gap: 4 }}>
        <Muted>Vidya Bodha · next article</Muted>
        <Text style={{ color: C.ink, fontWeight: '700', fontSize: 16 }}>{article.title}</Text>
        <Muted>{article.minutes} min · {article.category}</Muted>
      </Card>}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Card style={{ flex: 1 }}>
          <Muted>Streak</Muted><Text style={{ fontSize: 30, fontWeight: '700', color: C.ink }}>{currentStreak(p)}</Text><Muted>days</Muted>
        </Card>
        <Card style={{ flex: 1, gap: 6 }} onPress={() => setSpeaking(true)}>
          <Muted>Speaking practice</Muted><Text style={{ color: C.primary, fontWeight: '700' }}>Start practice →</Text>
          <Muted>{Object.keys(p.speak).length} sessions logged</Muted>
        </Card>
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Card style={{ flex: 1 }} onPress={() => router.push('/career')}>
          <Muted>Applied this week</Muted><Text style={{ fontSize: 28, fontWeight: '700', color: C.ink }}>{applied}/5</Text>
        </Card>
        <Card style={{ flex: 1 }}>
          <Muted>This week</Muted>
          <View style={{ flexDirection: 'row', gap: 4, marginTop: 10 }}>
            {weekDays.map((d) => <View key={d.day} style={{ flex: 1, gap: 4, alignItems: 'center' }}>
              <View style={{ width: '100%', height: 25, borderRadius: 5, backgroundColor: p.days[d.day] ? TRACK_COLOR[d.track].c : C.surface2, borderWidth: d.isToday ? 2 : 0, borderColor: C.ink }} />
              <Text style={{ color: C.ink3, fontSize: 10 }}>{d.name.slice(0, 1)}</Text>
            </View>)}
          </View>
        </Card>
      </View>
      <Card onPress={() => router.push('/tracks')} style={{ gap: 10 }}>
        <Text style={{ color: C.ink2, fontWeight: '600' }}>Your learning tracks</Text>
        {TRACK_IDS.map((id) => {
          const progress = trackProgress(p, id);
          return <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Text style={{ width: 90, color: C.ink, fontSize: 13 }}>{TRACK[id].name}</Text>
            <Bar pct={progress.pct} color={TRACK_COLOR[id].c} />
            <Muted>{progress.done}/{progress.total}</Muted>
          </View>;
        })}
      </Card>
      <Card>
        <Text style={{ color: C.ink2, fontWeight: '600', marginBottom: 8 }}>Up next</Text>
        {content.schedule[now.getDay()] && <Muted>Follow the daily plan above. Your next unfinished session is shown there.</Muted>}
        <Row title="Explore all tracks" sub="Browse sessions and Vidya Bodha articles" onPress={() => router.push('/tracks')} />
      </Card>
      {speaking && <SpeakModal prompt={speakPrompt(plan.session)} onClose={() => setSpeaking(false)} />}
    </Screen>
  );
}
