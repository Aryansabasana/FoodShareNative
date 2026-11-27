import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import COLORS from '../constants/colors';
import { useAuth } from '../context/AuthContext';
import SplashScreen from '../screens/auth/SplashScreen';
import OnboardingScreen from '../screens/auth/OnboardingScreen';
import WelcomeScreen from '../screens/auth/WelcomeScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import RoleSelectionScreen from '../screens/auth/RoleSelectionScreen';
import SignupScreen from '../screens/auth/SignupScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import DonorTabs from './DonorTabs';
import ReceiverTabs from './ReceiverTabs';
import NgoTabs from './NgoTabs';
import NotificationsScreen from '../screens/common/NotificationsScreen';
import SettingsScreen from '../screens/common/SettingsScreen';
import AboutScreen from '../screens/common/AboutScreen';
import EditProfileScreen from '../screens/common/EditProfileScreen';
import DonationDetailsScreen from '../screens/common/DonationDetailsScreen';
import CreateDonationScreen from '../screens/donor/CreateDonationScreen';
import DonationHistoryScreen from '../screens/donor/DonationHistoryScreen';
import RequestFoodScreen from '../screens/receiver/RequestFoodScreen';
import SearchFilterScreen from '../screens/receiver/SearchFilterScreen';
import CollectionHistoryScreen from '../screens/receiver/CollectionHistoryScreen';
import OrganizationProfileScreen from '../screens/ngo/OrganizationProfileScreen';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  const getRoleTabs = () => {
    if (user.role === 'donor') {
      return DonorTabs;
    }
    if (user.role === 'ngo') {
      return NgoTabs;
    }
    return ReceiverTabs;
  };

  return (
    <NavigationContainer>
      {user ? (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="MainTabs" component={getRoleTabs()} />
          <Stack.Screen name="Notifications" component={NotificationsScreen} />
          <Stack.Screen name="Settings" component={SettingsScreen} />
          <Stack.Screen name="About" component={AboutScreen} />
          <Stack.Screen name="EditProfile" component={EditProfileScreen} />
          <Stack.Screen
            name="DonationDetails"
            component={DonationDetailsScreen}
          />
          <Stack.Screen
            name="CreateDonation"
            component={CreateDonationScreen}
          />
          <Stack.Screen
            name="DonationHistory"
            component={DonationHistoryScreen}
          />
          <Stack.Screen name="RequestFood" component={RequestFoodScreen} />
          <Stack.Screen name="SearchFilter" component={SearchFilterScreen} />
          <Stack.Screen
            name="CollectionHistory"
            component={CollectionHistoryScreen}
          />
          <Stack.Screen
            name="OrganizationProfile"
            component={OrganizationProfileScreen}
          />
        </Stack.Navigator>
      ) : (
        <Stack.Navigator
          initialRouteName="Splash"
          screenOptions={{ headerShown: false }}
        >
          <Stack.Screen name="Splash" component={SplashScreen} />
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="RoleSelection" component={RoleSelectionScreen} />
          <Stack.Screen name="Signup" component={SignupScreen} />
          <Stack.Screen
            name="ForgotPassword"
            component={ForgotPasswordScreen}
          />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
