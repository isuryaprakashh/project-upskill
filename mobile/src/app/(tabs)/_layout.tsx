import { Tabs } from 'expo-router';
import { Icon, ICONS } from '../../components/ui';
import { C } from '../../theme';

const tab = (icon: string, title: string) => ({
  title,
  tabBarIcon: ({ color }: { color: unknown }) => <Icon d={icon} color={typeof color === 'string' ? color : C.ink3} size={22} />,
});

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: C.primary, tabBarInactiveTintColor: C.ink3, tabBarStyle: { backgroundColor: C.surface, borderTopColor: C.line }, tabBarLabelStyle: { fontSize: 12, fontWeight: '500' } }}>
      <Tabs.Screen name="index" options={tab(ICONS.today, 'To-do')} />
      <Tabs.Screen name="career" options={tab(ICONS.career, 'Career')} />
      <Tabs.Screen name="admin" options={tab('M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z', 'Admin')} />
      <Tabs.Screen name="tracks" options={{ href: null }} />
      <Tabs.Screen name="library" options={{ href: null }} />
    </Tabs>
  );
}
