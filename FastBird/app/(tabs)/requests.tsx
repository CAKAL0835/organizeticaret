import { colors } from '../../constants/theme';
import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { MapPin, Clock, Phone, Plus } from 'lucide-react-native';
import { router, useFocusEffect } from 'expo-router';
import { supabase } from '../../utils/supabase';
import { dispatchService, CourierRequestRow } from '../../services/dispatch';
import { useI18n, tx } from '../../i18n';

const STATUS_COLORS: Record<string, string> = {
  searching: '#ff9800',
  accepted: '#2196f3',
  agreed: '#4caf50',
  completed: '#8bc34a',
  no_courier: '#9e9e9e',
  cancelled: '#f44336',
};

export default function RequestsScreen() {
  const { t, locale } = useI18n();
  const [userId, setUserId] = useState<string | null>(null);
  const [requests, setRequests] = useState<CourierRequestRow[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      setUserId(user?.id ?? null);
      if (user) {
        setRequests(await dispatchService.listMyRequests(user.id));
      } else {
        setRequests([]);
      }
    } catch (e) {
      console.log('Load requests error:', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const renderRequestItem = ({ item }: { item: CourierRequestRow }) => {
    const iAmCourier = item.accepted_courier_id === userId && item.requester_id !== userId;
    const openable = !iAmCourier && ['searching', 'accepted', 'agreed'].includes(item.status);

    return (
      <Pressable
        style={styles.requestCard}
        disabled={!openable}
        onPress={() => router.push({ pathname: '/request/searching', params: { requestId: item.id } })}
      >
        <View style={styles.requestHeader}>
          <View style={styles.requestLocation}>
            <MapPin size={20} color="#FF6600" />
            <Text style={styles.locationText} numberOfLines={2}>
              {item.pickup_address} → {item.dropoff_address}
            </Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[item.status] ?? '#9e9e9e' }]}>
            <Text style={styles.statusText}>
              {iAmCourier ? t.requests.myJob : tx<string>(t.statuses, item.status, item.status)}
            </Text>
          </View>
        </View>

        <View style={styles.requestTime}>
          <Clock size={16} color="#9e9e9e" />
          <Text style={styles.timeText}>
            {tx<{ name: string } | undefined>(t.vehicles, item.courier_type)?.name ?? item.courier_type} ·{' '}
            {new Date(item.created_at).toLocaleString(locale, {
              day: '2-digit',
              month: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </View>

        {openable && item.status !== 'searching' && (
          <View style={styles.courierInfo}>
            <Text style={styles.courierName}>{t.requests.tapForCourier}</Text>
            <View style={styles.callButton}>
              <Phone size={16} color="#ffffff" />
              <Text style={styles.callButtonText}>{t.requests.detail}</Text>
            </View>
          </View>
        )}

        {item.status === 'agreed' && (
          <View style={styles.progressInfo}>
            <Text style={styles.progressText}>{t.requests.agreedProgress}</Text>
          </View>
        )}
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#0D2137', '#1B3350']}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>{t.requests.title}</Text>
        <Pressable
          style={styles.newRequestButton}
          onPress={() => router.push('/request/create')}
        >
          <Plus size={24} color="#ffffff" />
        </Pressable>
      </LinearGradient>

      <View style={styles.content}>
        <FlatList
          data={requests}
          renderItem={renderRequestItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.requestsList}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
          ListEmptyComponent={
            !loading ? (
              <Text style={styles.emptyText}>
                {userId ? t.requests.empty : t.requests.loginToSee}
              </Text>
            ) : null
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D2137',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  newRequestButton: {
    padding: 8,
  },
  content: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  requestsList: {
    padding: 16,
  },
  requestCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  requestLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  locationText: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
    marginLeft: 8,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#ffffff',
  },
  requestTime: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  timeText: {
    fontSize: 14,
    color: colors.textMuted,
    marginLeft: 4,
  },
  courierInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  courierName: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
  },
  callButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4caf50',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  callButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#ffffff',
    marginLeft: 4,
  },
  agreementButtons: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  agreementButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
  },
  agreeButton: {
    backgroundColor: '#4caf50',
  },
  disagreeButton: {
    backgroundColor: '#f44336',
  },
  agreementButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
    marginLeft: 4,
  },
  progressInfo: {
    backgroundColor: colors.emeraldSoft,
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  progressText: {
    fontSize: 14,
    color: '#4caf50',
    fontWeight: '500',
    textAlign: 'center',
  },
  emptyText: {
    textAlign: 'center',
    color: colors.textMuted,
    fontSize: 15,
    marginTop: 40,
    lineHeight: 22,
  },
  priceText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF6600',
    textAlign: 'center',
  },
});