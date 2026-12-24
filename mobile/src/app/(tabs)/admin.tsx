import type { AdminStats, AdminUserRow } from '@upskill/shared';
import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Card, H1, H2, Muted, Screen, st } from '../../components/ui';
import { adminStats, adminUsers, getSession } from '../../lib/api';
import { C } from '../../theme';

export default function Admin() {
  const user = getSession()?.user;
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!user?.isAdmin) return;
    Promise.all([adminStats(), adminUsers()])
      .then(([s, u]) => { setStats(s); setUsers(u); })
      .catch(() => setError('Could not load the admin overview.'));
  }, [user?.isAdmin]);
  if (!user?.isAdmin) return <Redirect href="/" />;
  const totals = stats?.totals;
  const tiles = [
    ['Learners', totals?.users ?? '—'],
    ['Active this week', totals?.activeThisWeek ?? '—'],
    ['Sessions done', totals?.sessionsDone ?? '—'],
    ['Problems solved', totals?.problemsSolved ?? '—'],
  ] as const;
  return <Screen>
    <H1>Admin</H1>
    <Muted>Learning activity and platform overview</Muted>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
      {tiles.map(([label, value]) => <Card key={label} style={{ width: '47%', flexGrow: 1, gap: 4 }}>
        <Muted>{label}</Muted><Text style={{ fontSize: 28, fontWeight: '700', color: C.ink }}>{value}</Text>
      </Card>)}
    </View>
    {error ? <Muted>{error}</Muted> : null}
    <Card>
      <H2>Learners</H2>
      {users.length === 0 ? <Muted>{stats ? 'No learner records available.' : 'Loading…'}</Muted> : users.map(u =>
        <View key={u.id} style={{ paddingVertical: 10, borderTopWidth: 1, borderTopColor: C.line, gap: 3 }}>
          <Text style={{ color: C.ink, fontWeight: '600' }}>{u.name}</Text>
          <Muted>{u.email} · {u.done} sessions · {u.solved} solved · {u.xp} XP</Muted>
        </View>
      )}
    </Card>
  </Screen>;
}
