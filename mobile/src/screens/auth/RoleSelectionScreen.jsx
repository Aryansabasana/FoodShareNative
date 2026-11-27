import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../../components/common/AppButton';
import COLORS from '../../constants/colors';

const ROLE_OPTIONS = [
  {
    id: 'donor',
    title: 'Donor',
    subtitle: 'Restaurants, events, hotels, or households',
    description:
      'List surplus edible food, upload photos, and approve pickup requests.',
    icon: 'gift-outline',
  },
  {
    id: 'receiver',
    title: 'Receiver',
    subtitle: 'Individuals or community members',
    description:
      'Browse nearby food listings, filter by category, and request meals.',
    icon: 'basket-outline',
  },
  {
    id: 'ngo',
    title: 'NGO / Shelter',
    subtitle: 'Registered charities & community kitchens',
    description:
      'Request bulk donations, coordinate pickups, and manage your NGO profile.',
    icon: 'business-outline',
  },
];

export default function RoleSelectionScreen({ navigation }) {
  const [selectedRole, setSelectedRole] = useState('donor');

  const handleContinue = () => {
    navigation.navigate('Signup', { role: selectedRole });
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={22} color={COLORS.text} />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Choose Your Role</Text>
          <Text style={styles.headerSubtitle}>
            Select how you will use FoodShare
          </Text>
        </View>
      </View>

      <View style={styles.content}>
        <View style={styles.roleList}>
          {ROLE_OPTIONS.map((item) => {
            const isSelected = selectedRole === item.id;
            return (
              <TouchableOpacity
                key={item.id}
                onPress={() => setSelectedRole(item.id)}
                activeOpacity={0.85}
                style={[styles.card, isSelected && styles.cardSelected]}
              >
                <View style={styles.cardTop}>
                  <View
                    style={[
                      styles.iconBox,
                      isSelected && styles.iconBoxSelected,
                    ]}
                  >
                    <Ionicons
                      name={item.icon}
                      size={24}
                      color={isSelected ? COLORS.white : COLORS.primary}
                    />
                  </View>

                  <View style={styles.cardTitleBlock}>
                    <Text style={styles.roleTitle}>{item.title}</Text>
                    <Text style={styles.roleSubtitle}>{item.subtitle}</Text>
                  </View>

                  <Ionicons
                    name={isSelected ? 'checkmark-circle' : 'ellipse-outline'}
                    size={24}
                    color={isSelected ? COLORS.primary : COLORS.border}
                  />
                </View>

                <Text style={styles.roleDescription}>{item.description}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.footer}>
          <AppButton
            title="Continue to Sign Up"
            icon="arrow-forward"
            onPress={handleContinue}
          />

          <View style={styles.loginRow}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.loginLink}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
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
    flex: 1,
    padding: 16,
    justifyContent: 'space-between',
  },
  roleList: {
    gap: 12,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  cardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.lightGreen,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 12,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxSelected: {
    backgroundColor: COLORS.primary,
  },
  cardTitleBlock: {
    flex: 1,
  },
  roleTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
  },
  roleSubtitle: {
    fontSize: 13,
    color: COLORS.secondaryText,
  },
  roleDescription: {
    fontSize: 13,
    color: COLORS.text,
    lineHeight: 19,
  },
  footer: {
    gap: 14,
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  loginText: {
    fontSize: 15,
    color: COLORS.secondaryText,
  },
  loginLink: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
});
