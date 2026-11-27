import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import COLORS from '../constants/colors';
import NgoDashboardScreen from '../screens/ngo/NgoDashboardScreen';
import AvailableFoodScreen from '../screens/receiver/AvailableFoodScreen';
import MyRequestsScreen from '../screens/receiver/MyRequestsScreen';
import NotificationsScreen from '../screens/common/NotificationsScreen';
import ProfileScreen from '../screens/common/ProfileScreen';

const Tab = createBottomTabNavigator();

export default function NgoTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.secondaryText,
        tabBarStyle: {
          backgroundColor: COLORS.white,
          borderTopColor: COLORS.border,
          height: 60,
          paddingBottom: 6,
          paddingTop: 6,
        },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName = 'business-outline';
          if (route.name === 'Dashboard') {
            iconName = focused ? 'business' : 'business-outline';
          } else if (route.name === 'Available') {
            iconName = focused ? 'compass' : 'compass-outline';
          } else if (route.name === 'BulkRequests') {
            iconName = focused ? 'layers' : 'layers-outline';
          } else if (route.name === 'Alerts') {
            iconName = focused ? 'notifications' : 'notifications-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={NgoDashboardScreen} />
      <Tab.Screen name="Available" component={AvailableFoodScreen} />
      <Tab.Screen
        name="BulkRequests"
        component={MyRequestsScreen}
        options={{ title: 'Requests' }}
      />
      <Tab.Screen name="Alerts" component={NotificationsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
