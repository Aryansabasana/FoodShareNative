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
import COLORS from '../../constants/colors';

export default function AboutScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={22} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>About FoodShare</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.banner}>
          <Ionicons name="leaf" size={32} color={COLORS.white} />
          <Text style={styles.bannerTitle}>FoodShare</Text>
          <Text style={styles.bannerText}>
            Smart Food Donation & Redistribution Platform
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Our Mission</Text>
          <Text style={styles.bodyText}>
            FoodShare connects restaurants, hotels, event organizers, and
            households with surplus edible food to individuals, shelters, and
            NGOs—reducing food waste and supporting local communities.
          </Text>
        </View>

        <View style={styles.safetyCard}>
          <View style={styles.safetyHeader}>
            <Ionicons
              name="shield-checkmark-outline"
              size={20}
              color={COLORS.darkGreen}
            />
            <Text style={styles.safetyTitle}>Food Safety Responsibility</Text>
          </View>
          <Text style={styles.safetyText}>
            Donors are solely responsible for declaring accurate preparation
            time, food details, and safe collection deadlines. FoodShare only
            connects donors and receivers and does not guarantee food quality.
            Expired donations are automatically blocked from requests, and
            non-food items such as medicines are not permitted.
          </Text>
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
  content: {
    padding: 16,
    gap: 14,
  },
  banner: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  bannerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.white,
    marginTop: 8,
  },
  bannerText: {
    fontSize: 13,
    color: COLORS.lightGreen,
    marginTop: 4,
    textAlign: 'center',
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  bodyText: {
    fontSize: 14,
    color: COLORS.secondaryText,
    lineHeight: 21,
  },
  safetyCard: {
    backgroundColor: COLORS.lightGreen,
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  safetyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  safetyTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.darkGreen,
  },
  safetyText: {
    fontSize: 13,
    color: COLORS.darkGreen,
    lineHeight: 20,
  },
});
