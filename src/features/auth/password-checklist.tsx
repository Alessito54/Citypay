import { StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { FONT, LIGHT_COLORS as C } from '@/constants/colors';
import { passwordRules } from '@/lib/validation';

/** Lista en vivo de requisitos de la contraseña nueva (palomita verde al cumplirse). */
export function PasswordChecklist({ password, email, name }: { password: string; email: string; name: string }) {
  const rules = passwordRules(password, { email, name });
  const done = rules.filter((r) => r.ok).length;
  return (
    <View
      style={s.box}
      accessibilityRole="summary"
      accessibilityLabel={`Requisitos de contraseña: ${done} de ${rules.length} cumplidos`}>
      <Text style={s.title}>Tu contraseña debe tener:</Text>
      {rules.map((r) => (
        <View key={r.id} style={s.row}>
          <Icon name={r.ok ? 'check' : 'x'} size={13} color={r.ok ? '#15803D' : C.text3} strokeWidth={3} />
          <Text style={[s.text, r.ok && s.ok]}>{r.label}</Text>
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  box: { width: '100%', gap: 4, padding: 12, backgroundColor: C.screen, borderWidth: 1, borderColor: C.border },
  title: { fontFamily: FONT.sansSemi, fontSize: 12.5, color: C.text2, marginBottom: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  text: { fontFamily: FONT.sans, fontSize: 12.5, color: C.text2 },
  ok: { color: '#15803D' },
});
