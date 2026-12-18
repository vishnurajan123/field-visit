import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { BottomBar } from '../../../components/BottomBar';
import { PrimaryButton } from '../../../components/PrimaryButton';
import { Screen } from '../../../components/Screen';
import type { RootStackParamList } from '../../../navigation/types';
import { colors, space, type } from '../../../theme';
import { DevNetworkPanel } from '../components/DevNetworkPanel';
import { EmptyState } from '../components/EmptyState';
import { SyncSummary } from '../components/SyncSummary';
import { TodayHeader } from '../components/TodayHeader';
import { VisitCard } from '../components/VisitCard';
import { useNetworkSimulator } from '../hooks/useNetworkSimulator';
import { useNow } from '../hooks/useNow';
import { useSyncStatus } from '../hooks/useSyncStatus';
import { useTodayVisits } from '../hooks/useTodayVisits';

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

  // Show the summary whenever there's something to report, including unsent visits from earlier days.
  const showSummary = visits.length > 0 || status.unsynced > 0;

  return (
    <Screen padTop={false}>
      <StatusBar style="light" />
      <FlatList
        data={visits}
        keyExtractor={(v) => v.id}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <VisitCard visit={item} now={now} />
          </View>
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          <View>
            <TodayHeader date={now} count={visits.length} online={status.online} overlap={showSummary} />
            {showSummary && (
              <SyncSummary
                unsynced={status.unsynced}
                online={status.online}
                syncing={status.syncing}
                onSendNow={() => void status.sendNow()}
              />
            )}
            {visits.length > 0 && (
              <Text style={styles.sectionTitle} accessibilityRole="header">
                Visits
              </Text>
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
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.brand} colors={[colors.brand]} />
        }
      />
      <BottomBar>
        <PrimaryButton label="Log a visit" icon="add" onPress={() => navigation.navigate('LogVisit')} />
      </BottomBar>
    </Screen>
  );
}

const styles = StyleSheet.create({
  item: { paddingHorizontal: space.lg },
  separator: { height: space.md },
  sectionTitle: { ...type.cardTitle, marginTop: space.xl + space.sm, marginBottom: space.md, marginHorizontal: space.xl },
});
