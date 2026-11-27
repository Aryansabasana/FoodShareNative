import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../../components/common/AppButton';
import StatusBadge from '../../components/common/StatusBadge';
import COLORS from '../../constants/colors';
import { useAuth } from '../../context/AuthContext';

export default function NgoDashboardScreen({ navigation }) {
  const { user } = useAuth();

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.topBar}>
          <View style={styles.titleBlock}>
            <Text style={styles.greeting} numberOfLines={1}>
              {user?.organizationName || user?.name}
            </Text>
            <Text style={styles.roleLabel}>NGO Dashboard</Text>
          </View>

          <View style={styles.topIcons}>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => navigation.navigate('Notifications')}
            >
              <Ionicons
                name="notifications-outline"
                size={22}
                color={COLORS.darkGreen}
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.avatarButton}
              onPress={() => navigation.navigate('Profile')}
            >
              <Ionicons name="business" size={20} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.banner}>
          <Text style={styles.bannerTitle}>
            Together, we can reduce food waste.
          </Text>
          <Text style={styles.bannerText}>
            Coordinate bulk food pickups to serve shelters and communities in
            need.
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Organization Status</Text>
            <StatusBadge
              status={user?.isVerified ? 'Verified' : 'Pending'}
            />
          </View>
          <Text style={styles.cardBody}>
            Contact Person: {user?.name} ({user?.phone})
          </Text>
          <Text style={styles.cardBody}>
            From your NGO workspace, you will be able to browse available
            donations, send bulk pickup requests, and manage collections.
          </Text>

          <AppButton
            title="View Organization Profile"
            icon="business-outline"
            variant="secondary"
            onPress={() => navigation.navigate('Profile')}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: 16,
    gap: 16,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  titleBlock: {
    flex: 1,
  },
  greeting: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  roleLabel: {
    fontSize: 13,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  topIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  banner: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    padding: 18,
  },
  bannerTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: COLORS.white,
    marginBottom: 6,
  },
  bannerText: {
    fontSize: 14,
    color: COLORS.lightGreen,
    lineHeight: 20,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  cardBody: {
    fontSize: 14,
    color: COLORS.secondaryText,
    lineHeight: 20,
  },
});
