import { router } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { C, FONT, TOUCH } from '@/constants/colors';
import { useAuth } from '@/features/auth/auth-context';

export default function Profile() {
  const insets = useSafeAreaInsets();
  const { session, signOut } = useAuth();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const roleLabels: Record<string, string> = {
    admin: 'Administrador General',
    municipal_official: 'Funcionario Municipal',
    municipal_supervisor: 'Supervisor Municipal',
    citizen: 'Ciudadano',
  };

  const roleText = session?.role ? roleLabels[session.role] || session.role : 'Ciudadano';

  const handleConfirmSignOut = async () => {
    setConfirmOpen(false);
    await signOut();
    router.replace('/login');
  };

  return (
    <View style={[s.root, { paddingTop: insets.top + 24 }]}>
      <View style={s.avatar} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <Icon name="user" size={32} color={C.blue} />
      </View>
      <Text accessibilityRole="header" style={s.name}>{session?.displayName || 'Usuario'}</Text>
      <Text style={s.mail}>{session?.email}</Text>
      <View style={s.roleBadge} accessible accessibilityLabel={`Rol: ${roleText}`}>
        <Icon name="check" size={12} color={C.blueMid} />
        <Text style={s.roleText}>{roleText}</Text>
      </View>
      {session?.demo ? <Text style={s.demo}>Sesión de demostración: sin autenticación real</Text> : null}
      <Pressable
        accessibilityRole="button"
        accessibilityHint="Te pedirá confirmación antes de salir"
        onPress={() => setConfirmOpen(true)}
        style={({ pressed }) => [s.btn, pressed && { backgroundColor: C.blueSoft }]}>
        <Icon name="logout" size={18} color={C.blue} />
        <Text style={s.btnText}>Cerrar sesión</Text>
      </Pressable>

      <Modal transparent visible={confirmOpen} animationType="fade" onRequestClose={() => setConfirmOpen(false)}>
        <View style={s.backdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setConfirmOpen(false)}
            accessibilityRole="button"
            accessibilityLabel="Cancelar cierre de sesión"
          />
          <View style={s.dialog} accessibilityViewIsModal>
            <View style={s.dialogIcon}>
              <Icon name="logout" size={22} color={C.danger} />
            </View>
            <Text accessibilityRole="header" style={s.dialogTitle}>
              ¿Cerrar sesión?
            </Text>
            <Text style={s.dialogBody}>
              Tendrás que volver a ingresar tu correo y contraseña para acceder de nuevo a tu panel.
            </Text>
            <View style={s.dialogActions}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setConfirmOpen(false)}
                style={({ pressed }) => [s.dialogBtn, s.dialogCancel, pressed && { backgroundColor: C.screen }]}>
                <Text style={s.dialogCancelText}>Cancelar</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={handleConfirmSignOut}
                style={({ pressed }) => [s.dialogBtn, s.dialogDanger, pressed && { opacity: 0.85 }]}>
                <Text style={s.dialogDangerText}>Cerrar sesión</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg, alignItems: 'center', paddingHorizontal: 24 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: C.blueIcon, alignItems: 'center', justifyContent: 'center' },
  name: { fontFamily: FONT.displayXBold, fontSize: 22, color: C.navy, marginTop: 14 },
  mail: { fontFamily: FONT.sans, fontSize: 15, color: C.text2, marginTop: 2 },
  roleBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: C.blueSoft, paddingVertical: 4, paddingHorizontal: 10, borderRadius: 12, marginTop: 8 },
  roleText: { fontFamily: FONT.sansSemi, fontSize: 13, color: C.blue },
  demo: { fontFamily: FONT.sansSemi, fontSize: 13, textAlign: 'center', color: C.blue, marginTop: 10, backgroundColor: C.blueIcon, paddingVertical: 4, paddingHorizontal: 10, borderRadius: 8 },
  btn: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', minHeight: 48, alignSelf: 'stretch', borderRadius: 10, borderWidth: 1.5, borderColor: C.blue, marginTop: 28, backgroundColor: '#fff' },
  btnText: { fontFamily: FONT.sansBold, fontSize: 15, color: C.blue },
  backdrop: { flex: 1, backgroundColor: C.overlay, alignItems: 'center', justifyContent: 'center', padding: 24 },
  dialog: { width: '100%', maxWidth: 340, backgroundColor: '#fff', borderRadius: 20, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: C.border },
  dialogIcon: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.dangerSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  dialogTitle: { fontFamily: FONT.displayXBold, fontSize: 19, color: C.text1, textAlign: 'center' },
  dialogBody: { fontFamily: FONT.sans, fontSize: 14, color: C.text2, textAlign: 'center', lineHeight: 20, marginTop: 6 },
  dialogActions: { flexDirection: 'row', gap: 10, width: '100%', marginTop: 20 },
  dialogBtn: { flex: 1, minHeight: TOUCH + 4, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  dialogCancel: { backgroundColor: '#fff', borderWidth: 1.5, borderColor: C.inputBorder },
  dialogCancelText: { fontFamily: FONT.sansSemi, fontSize: 14.5, color: C.text1 },
  dialogDanger: { backgroundColor: C.danger },
  dialogDangerText: { fontFamily: FONT.sansBold, fontSize: 14.5, color: '#fff' },
});
