import { complete, content, indexOf, leetcode, sessionById, TRACK, uncomplete, week, speakPrompt } from '@upskill/shared';
import type { Problem, Session } from '@upskill/shared';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { SpeakModal } from '../../components/SpeakModal';
import { Badge, Body, Button, Card, Check, H1, H2, Muted, openUrl, Row, Screen, st, toast } from '../../components/ui';
import { updateProgress, useProgress } from '../../lib/progress';
import { C, mono } from '../../theme';

export default function SessionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = sessionById(String(id));
  const router = useRouter();
  const p = useProgress();
  const [speaking, setSpeaking] = useState(false);
  if (!s) return <Screen><H1>Not found</H1><Button title="Back" kind="secondary" onPress={() => router.back()} /></Screen>;

  const done = !!p.done[s.id];
  const finish = () => {
    updateProgress((cur) => done ? uncomplete(cur, s.id, 30) : complete(cur, s.id, 30));
    toast(done ? 'Marked as not done' : 'Session completed');
    if (!done) router.back();
  };
  return (
    <Screen footer={<Button title={done ? 'Mark as not done' : 'Mark session complete'} onPress={finish} style={{ flex: 1 }} />}>
      <Pressable onPress={() => router.back()} style={{ minHeight: 40, justifyContent: 'center' }}><Muted>‹ Back</Muted></Pressable>
      <Muted>{TRACK[s.track].name} · {indexOf(s) + 1} of {content.sessions[s.track].length}</Muted>
      <H1>{s.title}</H1>
      <Card>
        <Text style={st.ch}>Learning objective</Text>
        {s.kind === 'lesson' && <Body>{s.lesson.question}{'\n\n'}{s.lesson.hook}{'\n\n'}{s.lesson.plain}</Body>}
        {s.kind === 'outline' && <Body>{s.learn}</Body>}
        {s.kind === 'topic' && <><Body>{s.goal}</Body><Body style={{ marginTop: 8 }}>{s.why}</Body></>}
      </Card>
      {s.kind === 'lesson' && <>
        <Card>
          <Text style={st.ch}>Key concepts</Text>
          {s.lesson.what.map((item, i) => <Body key={i} style={{ marginBottom: 6 }}>• {item}</Body>)}
          <Text style={st.ch}>Remember</Text><Body>{s.lesson.oneLine}</Body>
        </Card>
        <Card>
          <Text style={st.ch}>Interview recap</Text>
          {s.lesson.recap.map((item, i) => <Body key={i} style={{ marginBottom: 5 }}>{i + 1}. {item}</Body>)}
        </Card>
        <Card>
          <Text style={st.ch}>{s.quizLabel}</Text>
          {s.quiz.map((q, i) => <View key={i} style={{ marginBottom: 12 }}>
            <Body style={{ fontWeight: '600' }}>{q.q}</Body>
            {q.options.map((option, j) => <Muted key={j}>{j + 1}. {option}</Muted>)}
            <Muted>Answer: {q.options[q.answer]} · {q.why}</Muted>
          </View>)}
        </Card>
        <ProblemList problems={s.problems} />
      </>}
      {s.kind === 'outline' && <ProblemList problems={s.problems} />}
      {s.kind === 'topic' && <>
        <Card><Text style={st.ch}>What to learn</Text>{s.learn.map((item, i) => <Body key={i} style={{ marginBottom: 6 }}>• {item}</Body>)}</Card>
        <Card><Text style={st.ch}>Code · {s.code.label}</Text><ScrollView horizontal><Text selectable style={{ fontFamily: mono, color: C.ink, fontSize: 12, lineHeight: 19 }}>{s.code.text}</Text></ScrollView></Card>
        <Card><Text style={st.ch}>Practice</Text>{s.practice.map((item, i) => <Body key={i} style={{ marginBottom: 6 }}>{i + 1}. {item}</Body>)}</Card>
        <Card><Text style={st.ch}>Check your understanding</Text>{s.check.map((item, i) => <View key={i} style={{ marginBottom: 10 }}><Body style={{ fontWeight: '600' }}>{item.q}</Body><Muted>{item.a}</Muted></View>)}</Card>
      </>}
      <Card>
        <Text style={st.ch}>Your note</Text>
        <TextInput accessibilityLabel="Your note" multiline placeholder="What was difficult? What should you remember?" placeholderTextColor={C.ink4}
          style={[st.input, { minHeight: 88, textAlignVertical: 'top' }]} value={p.notes[s.id] ?? ''}
          onChangeText={(value) => updateProgress((cur) => ({ ...cur, notes: { ...cur.notes, [s.id]: value } }))} />
      </Card>
      <Button title="Practise explaining this" kind="secondary" onPress={() => setSpeaking(true)} />
      {speaking && <SpeakModal prompt={speakPrompt(s)} onClose={() => setSpeaking(false)} />}
    </Screen>
  );
}

function ProblemList({ problems }: { problems: Problem[] }) {
  const p = useProgress();
  if (!problems.length) return null;
  return <Card>
    <Text style={st.ch}>Practice problems</Text>
    {problems.map((problem) => {
      const key = `lc${problem.num}`;
      return <View key={problem.num} style={{ gap: 6, paddingVertical: 10, borderTopWidth: 1, borderTopColor: C.line }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Badge tone={problem.level === 'Easy' ? 'ok' : problem.level === 'Medium' ? 'warn' : 'bad'}>{problem.level}</Badge>
          <Muted>#{problem.num}</Muted>
        </View>
        <H2>{problem.title}</H2>
        {problem.ask ? <Body>{problem.ask}</Body> : null}
        <Button title="Open LeetCode ↗" kind="secondary" onPress={() => openUrl(leetcode(problem.slug))} />
        {(problem.hints ?? []).map((hint, i) => <Muted key={i}>Hint {i + 1}: {hint}</Muted>)}
        {problem.solution ? <Text selectable style={{ color: C.ink, fontFamily: mono, fontSize: 12 }}>{problem.solution}</Text> : null}
        <Check on={!!p.solved[key]} onChange={() => updateProgress((cur) => ({ ...cur, solved: { ...cur.solved, [key]: !cur.solved[key] } }))}>I solved this problem</Check>
      </View>;
    })}
  </Card>;
}
