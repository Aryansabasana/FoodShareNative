import React, { useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../../components/common/AppButton';
import AppInput from '../../components/common/AppInput';
import COLORS from '../../constants/colors';
import { useAuth } from '../../context/AuthContext';
import { SERVER_URL, updateUserProfile } from '../../services/api';

export default function EditProfileScreen({ navigation }) {
  const { user, token, setUser } = useAuth();
  const isNgo = user?.role === 'ngo';

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  const [organizationName, setOrganizationName] = useState(
    user?.organizationName || ''
  );

  const existingImage = user?.profileImage
    ? user.profileImage.startsWith('http')
      ? user.profileImage
      : `${SERVER_URL}${user.profileImage}`
    : '';

  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUri, setPreviewUri] = useState(existingImage);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const pickProfileImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Permission Needed',
        'Please allow gallery access to select a profile photo.'
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.75,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setSelectedImage(result.assets[0]);
      setPreviewUri(result.assets[0].uri);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!name.trim()) {
      newErrors.name = 'Name is required.';
    }

    const digits = phone.replace(/\D/g, '');
    if (!phone.trim()) {
      newErrors.phone = 'Phone number is required.';
    } else if (digits.length < 10 || digits.length > 15) {
      newErrors.phone = 'Enter a valid 10 to 15 digit phone number.';
    }

    if (!address.trim()) {
      newErrors.address = 'Address is required.';
    }

    if (isNgo && !organizationName.trim()) {
      newErrors.organizationName = 'Organization name is required for NGOs.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    setSaving(true);
    try {
      let payload;

      if (selectedImage && selectedImage.uri) {
        const formData = new FormData();
        formData.append('name', name.trim());
        formData.append('phone', phone.trim());
        formData.append('address', address.trim());
        if (isNgo) {
          formData.append('organizationName', organizationName.trim());
        }

        const uri = selectedImage.uri;
        const rawName = (
          selectedImage.fileName ||
          uri.split('/').pop() ||
          'profile.jpg'
        ).split('?')[0];
        const lower = rawName.toLowerCase();

        let mimeType = 'image/jpeg';
        let fileName = rawName;
        if (lower.endsWith('.png')) {
          mimeType = 'image/png';
        } else if (lower.endsWith('.webp')) {
          mimeType = 'image/webp';
        } else if (!lower.endsWith('.jpg') && !lower.endsWith('.jpeg')) {
          fileName = `profile-${Date.now()}.jpg`;
        }

        formData.append('profileImage', {
          uri,
          name: fileName,
          type: mimeType,
        });

        payload = formData;
      } else {
        payload = {
          name: name.trim(),
          phone: phone.trim(),
          address: address.trim(),
          ...(isNgo ? { organizationName: organizationName.trim() } : {}),
        };
      }

      const res = await updateUserProfile(token, payload);
      setUser(res.user);
      Alert.alert('Profile Updated', res.message, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert(
        'Update Failed',
        error.message || 'Could not update profile.'
      );
    } finally {
      setSaving(false);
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
          <Text style={styles.headerTitle}>Edit Profile</Text>
          <Text style={styles.headerSubtitle}>
            Update your personal details and photo
          </Text>
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.avatarSection}>
            {previewUri ? (
              <Image source={{ uri: previewUri }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Ionicons name="person" size={40} color={COLORS.primary} />
              </View>
            )}

            <TouchableOpacity
              style={styles.changePhotoBtn}
              onPress={pickProfileImage}
            >
              <Ionicons
                name="camera-outline"
                size={16}
                color={COLORS.darkGreen}
              />
              <Text style={styles.changePhotoText}>Change Profile Photo</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.card}>
            {isNgo ? (
              <AppInput
                label="Organization Name"
                placeholder="Enter NGO name"
                leftIcon="business-outline"
                value={organizationName}
                onChangeText={(text) => {
                  setOrganizationName(text);
                  if (errors.organizationName) {
                    setErrors({ ...errors, organizationName: '' });
                  }
                }}
                error={errors.organizationName}
              />
            ) : null}

            <AppInput
              label={isNgo ? 'Contact Person Name' : 'Full Name'}
              placeholder="Enter your name"
              leftIcon="person-outline"
              value={name}
              onChangeText={(text) => {
                setName(text);
                if (errors.name) setErrors({ ...errors, name: '' });
              }}
              error={errors.name}
            />

            <AppInput
              label="Phone Number"
              placeholder="Enter 10 digit phone"
              leftIcon="call-outline"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={(text) => {
                setPhone(text);
                if (errors.phone) setErrors({ ...errors, phone: '' });
              }}
              error={errors.phone}
            />

            <AppInput
              label="Address"
              placeholder="Street, area, and city"
              leftIcon="location-outline"
              value={address}
              onChangeText={(text) => {
                setAddress(text);
                if (errors.address) setErrors({ ...errors, address: '' });
              }}
              error={errors.address}
            />

            <AppButton
              title="Save Profile"
              icon="checkmark-circle-outline"
              loading={saving}
              onPress={handleSave}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  flex: {
    flex: 1,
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
    paddingBottom: 32,
    gap: 16,
  },
  avatarSection: {
    alignItems: 'center',
    gap: 10,
  },
  avatarImage: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: COLORS.grayLight,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  avatarPlaceholder: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  changePhotoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.lightGreen,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  changePhotoText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.darkGreen,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
});
