import React from 'react';
import {
  Alert,
  Image,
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
import { SERVER_URL } from '../../services/api';

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();

  if (!user) {
    return null;
  }

  const avatarUri = user.profileImage
    ? user.profileImage.startsWith('http')
      ? user.profileImage
      : `${SERVER_URL}${user.profileImage}`
    : null;

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.pageTitle}>My Profile</Text>

        <View style={styles.profileCard}>
          <View style={styles.topRow}>
            {avatarUri ? (
              <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatar}>
                <Ionicons name="person" size={28} color={COLORS.primary} />
              </View>
            )}
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{user.name}</Text>
              <Text style={styles.userEmail}>{user.email}</Text>
            </View>
            <StatusBadge status={user.role.toUpperCase()} />
          </View>

          <View style={styles.divider} />

          <View style={styles.detailRow}>
            <Ionicons
              name="call-outline"
              size={18}
              color={COLORS.secondaryText}
            />
            <Text style={styles.detailText}>{user.phone}</Text>
          </View>

          <View style={styles.detailRow}>
            <Ionicons
              name="location-outline"
              size={18}
              color={COLORS.secondaryText}
            />
            <Text style={styles.detailText}>{user.address}</Text>
          </View>

          {user.role === 'ngo' ? (
            <View style={styles.ngoRow}>
              <Ionicons
                name="business-outline"
                size={18}
                color={COLORS.darkGreen}
              />
              <Text style={styles.ngoName}>{user.organizationName}</Text>
              <StatusBadge
                status={user.isVerified ? 'Verified' : 'Pending'}
              />
            </View>
          ) : null}

          <AppButton
            title="Edit Profile & Photo"
            icon="create-outline"
            variant="secondary"
            onPress={() => navigation.navigate('EditProfile')}
          />
        </View>

        <View style={styles.menuCard}>
          {user.role === 'ngo' ? (
            <>
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => navigation.navigate('OrganizationProfile')}
              >
                <View style={styles.menuLeft}>
                  <Ionicons
                    name="business-outline"
                    size={20}
                    color={COLORS.primary}
                  />
                  <Text style={styles.menuText}>Organization Profile</Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={18}
                  color={COLORS.secondaryText}
                />
              </TouchableOpacity>
              <View style={styles.divider} />
            </>
          ) : null}

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigation.navigate('Notifications')}
          >
            <View style={styles.menuLeft}>
              <Ionicons
                name="notifications-outline"
                size={20}
                color={COLORS.primary}
              />
              <Text style={styles.menuText}>Notifications</Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={COLORS.secondaryText}
            />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigation.navigate('Settings')}
          >
            <View style={styles.menuLeft}>
              <Ionicons
                name="settings-outline"
                size={20}
                color={COLORS.primary}
              />
              <Text style={styles.menuText}>Settings</Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={COLORS.secondaryText}
            />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigation.navigate('About')}
          >
            <View style={styles.menuLeft}>
              <Ionicons
                name="information-circle-outline"
                size={20}
                color={COLORS.primary}
              />
              <Text style={styles.menuText}>About FoodShare</Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={COLORS.secondaryText}
            />
          </TouchableOpacity>
        </View>

        <AppButton
          title="Sign Out"
          icon="log-out-outline"
          variant="outline"
          onPress={handleLogout}
        />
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
  pageTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  profileCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.grayLight,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  userEmail: {
    fontSize: 13,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  detailText: {
    fontSize: 15,
    color: COLORS.text,
    flex: 1,
  },
  ngoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  ngoName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.darkGreen,
    flex: 1,
  },
  menuCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 15,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuText: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.text,
  },
});
