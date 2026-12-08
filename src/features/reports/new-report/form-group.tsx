import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { FONT, type ColorPalette } from '@/constants/colors';
import { useTheme } from '@/features/theme/theme-context';

export function FormGroup({ label, required, optional, children }: { label: string; required?: boolean; optional?: boolean; children: React.ReactNode }) {
  const { colors: C } = useTheme();
  const s = useMemo(() => makeStyles(C), [C]);
  return (
    <View style={{ gap: 8 }}>
      <Text style={s.label}>
        {label}
        {required ? <Text style={s.req}> (obligatorio)</Text> : null}
        {optional ? <Text style={s.opt}> (opcional)</Text> : null}
      </Text>
      {children}
    </View>
  );
}

const makeStyles = (C: ColorPalette) =>
  StyleSheet.create({
  label: { fontFamily: FONT.sansBold, fontSize: 15, color: C.navy },
  req: { fontFamily: FONT.sansSemi, fontSize: 13, color: C.danger },
  opt: { fontFamily: FONT.sans, fontSize: 13, color: C.text2 },
});
