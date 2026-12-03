import { router } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { C, FONT, TOUCH } from '@/constants/colors';
import { useReconciliation } from '@/features/reconciliation/reconciliation-context';
import { fmtMoney, SERVICE_LABEL } from '@/features/reconciliation/format';
import { useReports } from '@/features/reports/reports-context';

import { Icon } from './icon';

/**
 * White top strip: logo · notifications · avatar. Safe-area padding is applied by the parent.
 *
 * The former hamburger menu was removed: it only opened a "not available" alert and
 * duplicated the bottom tab bar, so it was a dead end in usability tests.
 * The notifications bell now opens a functional sheet with pending discrepancies and
 * recent citizen reports instead of showing a "not available" dead-end alert.
 */
export function AppHeader({
  logo,
  initial,
  badgeCount,
  dot,
  onAvatarPress,
}: {
  logo: React.ReactNode;
  initial?: string;
  badgeCount?: number;
  dot?: boolean;
  onAvatarPress?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const insets = useSafeAreaInsets();
  const { transactions, resolvedIds, open: openTx } = useReconciliation();
  const { reports } = useReports();

  const openDiscrepancies = transactions.filter((t) => t.estado === 'discrepancia' && !resolvedIds.has(t.id));
  const newReports = reports.filter((r) => r.estado === 'Nuevo');
  const liveCount = openDiscrepancies.length + newReports.length;
  const shownBadge = badgeCount ?? (liveCount > 0 ? liveCount : undefined);
  const bellLabel =
    liveCount > 0
      ? `Notificaciones, ${liveCount} ${liveCount === 1 ? 'pendiente' : 'pendientes'}`
      : 'Notificaciones, sin pendientes';

  return (
    <>
      <View style={s.header}>
        <View accessible accessibilityRole="header" accessibilityLabel="CityPay">
          {logo}
        </View>
        <View style={s.right}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={bellLabel}
            accessibilityHint="Abre el centro de avisos pendientes"
            onPress={() => setOpen(true)}
            style={s.iconBtn}>
            <View>
              <Icon name="bell" size={22} color={C.text1} />
              {dot && !shownBadge && liveCount > 0 ? <View style={s.dot} /> : null}
              {shownBadge ? (
                <View style={s.badge}>
                  <Text style={s.badgeText}>{shownBadge}</Text>
                </View>
              ) : null}
            </View>
          </Pressable>
          {onAvatarPress ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Ir a mi perfil"
              onPress={onAvatarPress}
              style={s.iconBtn}>
              <View style={[s.avatar, initial ? { backgroundColor: C.blue } : null]}>
                {initial ? <Text style={s.avatarText}>{initial}</Text> : <Icon name="user" size={16} color={C.blue} />}
              </View>
            </Pressable>
          ) : null}
        </View>
      </View>

      <Modal transparent visible={open} animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={s.backdrop}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setOpen(false)}
            accessibilityRole="button"
            accessibilityLabel="Cerrar notificaciones"
          />
          <View style={[s.sheet, { paddingBottom: insets.bottom + 16 }]} accessibilityViewIsModal>
            <View style={s.handle} />
            <View style={s.sheetHead}>
              <View style={{ flex: 1 }}>
                <Text accessibilityRole="header" style={s.sheetTitle}>
                  Notificaciones
                </Text>
                <Text style={s.sheetSub}>
                  {liveCount > 0
                    ? `${liveCount} ${liveCount === 1 ? 'aviso activo' : 'avisos activos'} en modo demostración`
                    : 'Todo al día: no hay avisos pendientes.'}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Cerrar notificaciones"
                onPress={() => setOpen(false)}
                style={s.closeBtn}>
                <View style={s.closeCircle}>
                  <Icon name="x" size={16} color={C.text1} strokeWidth={2.4} />
                </View>
              </Pressable>
            </View>
            <ScrollView contentContainerStyle={s.list}>
              {openDiscrepancies.map((tx) => (
                <Pressable
                  key={tx.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Diferencia en ${SERVICE_LABEL[tx.servicio]}, folio ${tx.folio}. Revisar pago.`}
                  onPress={() => {
                    setOpen(false);
                    openTx(tx);
                  }}
                  style={({ pressed }) => [s.item, pressed && { backgroundColor: C.blueSoft }]}>
                  <View style={[s.itemIcon, { backgroundColor: C.dangerSoft }]}>
                    <Icon name="warn" size={18} color={C.danger} strokeWidth={2.2} />
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={s.itemTitle}>Diferencia bancaria · {tx.folio}</Text>
                    <Text style={s.itemSub}>
                      {SERVICE_LABEL[tx.servicio]} · Sistema {fmtMoney(tx.montoSistema)} vs. Banco {fmtMoney(tx.montoBanco)}
                    </Text>
                  </View>
                  <Icon name="chevronRight" size={16} color={C.text3} strokeWidth={2.4} />
                </Pressable>
              ))}
              {newReports.map((r) => (
                <Pressable
                  key={r.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Reporte nuevo: ${r.title} en ${r.address}. Ir a reportes.`}
                  onPress={() => {
                    setOpen(false);
                    router.navigate('/reports');
                  }}
                  style={({ pressed }) => [s.item, pressed && { backgroundColor: C.blueSoft }]}>
                  <View style={[s.itemIcon, { backgroundColor: C.blueIcon }]}>
                    <Icon name="chat" size={18} color={C.blue} strokeWidth={2} />
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={s.itemTitle}>Reporte nuevo · {r.title}</Text>
                    <Text style={s.itemSub}>
                      {r.address} · {r.categoria}
                    </Text>
                  </View>
                  <Icon name="chevronRight" size={16} color={C.text3} strokeWidth={2.4} />
                </Pressable>
              ))}
              {liveCount === 0 ? (
                <View style={s.emptyBox}>
                  <Icon name="check" size={24} color={C.success} strokeWidth={2.5} />
                  <Text style={s.emptyText}>Todas las diferencias y reportes nuevos están atendidos.</Text>
                </View>
              ) : null}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
}

const s = StyleSheet.create({
  header: { backgroundColor: C.white, paddingLeft: 18, paddingRight: 8, paddingTop: 4, paddingBottom: 6, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: C.border },
  right: { flexDirection: 'row', alignItems: 'center' },
  iconBtn: { width: TOUCH, height: TOUCH, alignItems: 'center', justifyContent: 'center' },
  dot: { position: 'absolute', top: 1, right: 1, width: 8, height: 8, borderRadius: 4, backgroundColor: C.danger, borderWidth: 1.5, borderColor: C.white },
  badge: { position: 'absolute', top: -5, right: -7, minWidth: 18, height: 18, paddingHorizontal: 3, borderRadius: 9, backgroundColor: C.danger, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#fff' },
  badgeText: { fontFamily: FONT.sansBold, fontSize: 11, color: '#fff' },
  avatar: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.blueIcon, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: FONT.displayBold, fontSize: 14, color: C.white },
  backdrop: { flex: 1, backgroundColor: C.overlay, justifyContent: 'flex-end' },
  sheet: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '75%' },
  handle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: C.sheetHandle, marginTop: 12, marginBottom: 4 },
  sheetHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 18, paddingRight: 8, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: C.screen },
  sheetTitle: { fontFamily: FONT.displayXBold, fontSize: 18, color: C.text1 },
  sheetSub: { fontFamily: FONT.sans, fontSize: 13, color: C.text2, marginTop: 2 },
  closeBtn: { width: TOUCH + 4, height: TOUCH + 4, alignItems: 'center', justifyContent: 'center' },
  closeCircle: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.screen, alignItems: 'center', justifyContent: 'center' },
  list: { padding: 16, gap: 10 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, minHeight: 60, borderRadius: 14, backgroundColor: '#fff', borderWidth: 1, borderColor: C.border },
  itemIcon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  itemTitle: { fontFamily: FONT.sansBold, fontSize: 14, color: C.text1 },
  itemSub: { fontFamily: FONT.sans, fontSize: 12.5, color: C.text2, marginTop: 2 },
  emptyBox: { alignItems: 'center', gap: 8, paddingVertical: 24 },
  emptyText: { fontFamily: FONT.sansSemi, fontSize: 14, color: C.text2, textAlign: 'center' },
});
