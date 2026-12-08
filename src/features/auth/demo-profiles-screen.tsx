import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Wordmark } from '@/components/brand';
import { Icon } from '@/components/icon';
import { FONT, TOUCH, LIGHT_COLORS as C } from '@/constants/colors';

import { useAuth } from './auth-context';
import { DEMO_GROUPS, type DemoAccount } from './demo-accounts';

/** Lista todos los perfiles demo (roles y áreas); al tocar uno inicia sesión con su propia cuenta. */
export function DemoProfilesScreen() {
  const insets = useSafeAreaInsets();
  const { signIn } = useAuth();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const enter = async (acc: DemoAccount) => {
    if (busy) return;
    setError(null);
    setBusy(acc.email);
    try {
      await signIn(acc.email, acc.password);
      router.replace('/loading');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo iniciar sesión. Inténtalo de nuevo.');
      setBusy(null);
    }
  };

  return (
    <View style={s.root}>
      <View style={[s.header, { paddingTop: insets.top + 8 }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Volver al inicio de sesión"
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/login'))}
          hitSlop={10}
          style={s.back}>
          <Icon name="chevronLeft" size={22} color={C.navy} strokeWidth={2.4} />
        </Pressable>
        <Wordmark fontSize={20} />
        <View style={s.back} />
      </View>

      <ScrollView contentContainerStyle={[s.content, { paddingBottom: insets.bottom + 28 }]}>
        <Text accessibilityRole="header" style={s.h1}>
          Perfiles demo
        </Text>
        <Text style={s.lead}>
          Elige un perfil para entrar con su propia cuenta. Cada uno solo ve y puede hacer lo que le corresponde a su rol y área.
        </Text>
        {error ? (
          <Text accessibilityLiveRegion="polite" style={s.error}>
            {error}
          </Text>
        ) : null}

        {DEMO_GROUPS.map((g) => (
          <View key={g.title} style={s.group}>
            <View style={s.groupHead}>
              <View style={s.groupIcon}>
                <Icon name={g.icon} size={18} color={C.blue} strokeWidth={2.2} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.groupTitle}>{g.title}</Text>
                <Text style={s.groupDesc}>{g.description}</Text>
              </View>
            </View>
            <View style={s.card}>
              {g.accounts.map((acc, i) => {
                const loading = busy === acc.email;
                return (
                  <Pressable
                    key={acc.email}
                    accessibilityRole="button"
                    accessibilityLabel={`Entrar como ${acc.label}. ${acc.sub}`}
                    accessibilityState={{ busy: loading, disabled: Boolean(busy) && !loading }}
                    disabled={Boolean(busy)}
                    onPress={() => void enter(acc)}
                    style={({ pressed }) => [
                      s.row,
                      i < g.accounts.length - 1 && s.rowDivider,
                      pressed && { backgroundColor: C.blueSoft },
                      Boolean(busy) && !loading && { opacity: 0.5 },
                    ]}>
                    <View style={{ flex: 1 }}>
                      <Text style={s.rowTitle}>{acc.label}</Text>
                      <Text style={s.rowSub}>{acc.sub}</Text>
                      <Text style={s.rowMail}>{acc.email}</Text>
                    </View>
                    {loading ? (
                      <ActivityIndicator color={C.blue} />
                    ) : (
                      <Icon name="chevronRight" size={18} color={C.text3} strokeWidth={2.4} />
                    )}
                  </Pressable>
                );
              })}
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingBottom: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  back: { width: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center' },
  content: { paddingHorizontal: 18, paddingTop: 18 },
  h1: { fontFamily: FONT.displayXBold, fontSize: 24, color: C.navy },
  lead: { fontFamily: FONT.sans, fontSize: 14, color: C.text2, lineHeight: 20, marginTop: 4 },
  error: { fontFamily: FONT.sansSemi, fontSize: 13.5, color: C.danger, marginTop: 12 },
  group: { marginTop: 22 },
  groupHead: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  groupIcon: { width: 34, height: 34, backgroundColor: C.blueIcon, alignItems: 'center', justifyContent: 'center' },
  groupTitle: { fontFamily: FONT.sansBold, fontSize: 15.5, color: C.text1 },
  groupDesc: { fontFamily: FONT.sans, fontSize: 12.5, color: C.text2, marginTop: 1, lineHeight: 17 },
  card: { backgroundColor: '#fff', borderWidth: 1, borderColor: C.border },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 12, minHeight: TOUCH },
  rowDivider: { borderBottomWidth: 1, borderBottomColor: C.divider },
  rowTitle: { fontFamily: FONT.sansBold, fontSize: 14.5, color: C.text1 },
  rowSub: { fontFamily: FONT.sans, fontSize: 12.5, color: C.text2, marginTop: 1 },
  rowMail: { fontFamily: FONT.mono, fontSize: 11.5, color: C.text3, marginTop: 3 },
});
