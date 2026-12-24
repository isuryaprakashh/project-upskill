import { articleKey, content } from '@upskill/shared';
import { useRouter } from 'expo-router';
import { Text } from 'react-native';
import { Card, H1, Icon, ICONS, Row, Screen } from '../../components/ui';
import { getSession } from '../../lib/api';
import { useProgress } from '../../lib/progress';
import { C, TRACK_COLOR } from '../../theme';

export default function Library() {
  const p = useProgress();
  const router = useRouter();
  const articles = content.vidya.articles;
  const read = articles.filter((article) => p.done[articleKey(article)]).length;
  const notes = Object.keys(p.notes).filter((key) => (p.notes[key] ?? '').trim()).length;
  const rows: [string, string, string, string, string][] = [
    ['reading', 'Reading list', `${read} of ${articles.length} read`, ICONS.library, TRACK_COLOR.sd.c],
    ['notes', 'Mistake notebook', `${notes} note${notes === 1 ? '' : 's'}`, 'M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4', TRACK_COLOR.dsa.c],
    ['how', 'How Project Upskill works', 'The learning tracks and weekly rhythm', 'M12 17v.01M12 13a2 2 0 1 0-2-2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', TRACK_COLOR.ai.c],
    ['account', 'Account', getSession()?.user.email ?? '', 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0', C.ink3],
  ];
  return <Screen>
    <H1>Library</H1>
    <Card>{rows.map(([to, title, sub, icon, color]) =>
      <Row key={to} title={title} sub={sub} onPress={() => router.push(`/more/${to}`)}
        left={<Icon d={icon} color={color} />} right={<Text style={{ color: C.ink4, fontSize: 20 }}>›</Text>} />
    )}</Card>
  </Screen>;
}
