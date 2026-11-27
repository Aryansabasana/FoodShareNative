import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../../components/common/AppButton';
import AppInput from '../../components/common/AppInput';
import StatusBadge from '../../components/common/StatusBadge';
import COLORS from '../../constants/colors';
import { useAuth } from '../../context/AuthContext';
import { verifyNgoDemo } from '../../services/api';

export default function OrganizationProfileScreen({ navigation }) {
  const { user, token, setUser } = useAuth();
  const [organizationName, setOrganizationName] = useState(
    user?.organizationName || ''
  );
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!user) {
    return null;
  }

  const handleVerifyDemo = async () => {
    if (!organizationName.trim()) {
      Alert.alert(
        'Organization Name Required',
        'Please enter your NGO or shelter name.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await verifyNgoDemo(token, organizationName.trim());
      setUser(res.user);
      Alert.alert('Verified!', res.message);
    } catch (error) {
      Alert.alert('Error', error.message || 'Could not verify organization.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={22} color={COLORS.text} />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Organization Profile</Text>
          <Text style={styles.headerSubtitle}>
            NGO contact & verification status
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.card}>
          <View style={styles.topRow}>
            <View style={styles.orgIcon}>
              <Ionicons name="business" size={26} color={COLORS.primary} />
            </View>
            <View style={styles.orgInfo}>
              <Text style={styles.orgName}>
                {user.organizationName || 'NGO Organization'}
              </Text>
              <Text style={styles.contactLabel}>
                Contact: {user.name} ({user.phone})
              </Text>
            </View>
            <StatusBadge
              status={user.isVerified ? 'Verified' : 'Pending'}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.infoRow}>
            <Ionicons
              name="mail-outline"
              size={18}
              color={COLORS.secondaryText}
            />
            <Text style={styles.infoText}>{user.email}</Text>
          </View>

          <View style={styles.infoRow}>
            <Ionicons
              name="location-outline"
              size={18}
              color={COLORS.secondaryText}
            />
            <Text style={styles.infoText}>{user.address}</Text>
          </View>
        </View>

        {user.isVerified ? (
          <View style={styles.verifiedBanner}>
            <Ionicons
              name="shield-checkmark"
              size={22}
              color={COLORS.darkGreen}
            />
            <Text style={styles.verifiedText}>
              Your NGO is marked as Verified. Donors can see your Verified badge
              when reviewing bulk collection requests.
            </Text>
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>
              Organization Verification (Demo)
            </Text>
            <Text style={styles.helperCopy}>
              For this college project demonstration, verify your NGO details
              below to display a Verified badge to food donors.
            </Text>

            <AppInput
              label="Organization Name"
              placeholder="Enter registered NGO name"
              leftIcon="business-outline"
              value={organizationName}
              onChangeText={setOrganizationName}
            />

            <AppInput
              label="NGO Registration / Trust ID (Optional)"
              placeholder="e.g., NGO-MH-2026-104"
              leftIcon="document-text-outline"
              value={registrationNumber}
              onChangeText={setRegistrationNumber}
            />

            <AppButton
              title="Complete Demo Verification"
              icon="shield-checkmark-outline"
              loading={submitting}
              onPress={handleVerifyDemo}
            />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  headerSubtitle: {
    fontSize: 13,
    color: COLORS.secondaryText,
  },
  content: {
    padding: 16,
    gap: 14,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  orgIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orgInfo: {
    flex: 1,
  },
  orgName: {
    fontSize: 17,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  contactLabel: {
    fontSize: 13,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 2,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
  },
  verifiedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.lightGreen,
    borderRadius: 14,
    padding: 16,
  },
  verifiedText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.darkGreen,
    lineHeight: 19,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  helperCopy: {
    fontSize: 13,
    color: COLORS.secondaryText,
    lineHeight: 19,
    marginBottom: 4,
  },
});
