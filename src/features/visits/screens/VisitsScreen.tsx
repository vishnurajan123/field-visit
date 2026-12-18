import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { PrimaryButton } from '../../../components/PrimaryButton';
import { Screen } from '../../../components/Screen';
import type { RootStackParamList } from '../../../navigation/types';
import { colors, space, type } from '../../../theme';
import { DevNetworkPanel } from '../components/DevNetworkPanel';
import { EmptyState } from '../components/EmptyState';
import { SyncBanner } from '../components/SyncBanner';
import { VisitCard } from '../components/VisitCard';
import { useNetworkSimulator } from '../hooks/useNetworkSimulator';
import { useNow } from '../hooks/useNow';
import { useSyncStatus } from '../hooks/useSyncStatus';
import { useTodayVisits } from '../hooks/useTodayVisits';

const dateFormat = new Intl.DateTimeFormat(undefined, { weekday: 'long', day: 'numeric', month: 'long' });

export function VisitsScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { visits, loading } = useTodayVisits();
  const status = useSyncStatus();
  const sim = useNetworkSimulator();
  const now = useNow();
  const [refreshing, setRefreshing] = useState(false);

  async function onRefresh() {
    setRefreshing(true);
    await status.sendNow();
    setRefreshing(false);
  }

  const count = visits.length === 1 ? '1 visit' : `${visits.length} visits`;

  return (
    <Screen>
      <FlatList
        data={visits}
        keyExtractor={(v) => v.id}
        renderItem={({ item, index }) => (
          <VisitCard visit={item} now={now} isLast={index === visits.length - 1} />
        )}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.titleBlock}>
              <Text style={type.title}>Today</Text>
              <Text style={styles.subtitle}>
                {dateFormat.format(now)}, {count}
              </Text>
            </View>
            {(visits.length > 0 || status.unsynced > 0) && (
              <SyncBanner
                unsynced={status.unsynced}
                online={status.online}
                syncing={status.syncing}
                onSendNow={() => void status.sendNow()}
              />
            )}
          </View>
        }
        ListEmptyComponent={loading ? undefined : <EmptyState />}
        ListFooterComponent={
          <DevNetworkPanel
            offline={sim.offline}
            failureRate={sim.failureRate}
            onOfflineChange={sim.setOffline}
            onFailureRateChange={sim.setFailureRate}
          />
        }
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.ink} />}
        contentContainerStyle={styles.list}
      />
      <View style={styles.footer}>
        <PrimaryButton label="Log a visit" icon="add" onPress={() => navigation.navigate('LogVisit')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { paddingBottom: space.lg },
  header: { gap: space.lg, paddingTop: space.lg, paddingBottom: space.xl },
  titleBlock: { paddingHorizontal: space.lg, gap: space.xs },
  subtitle: { ...type.body, color: colors.inkSoft },
  footer: {
    paddingHorizontal: space.lg,
    paddingTop: space.md,
    paddingBottom: space.md,
    backgroundColor: colors.paper,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
});
