import React, { useState } from 'react';
import {
  ActivityIndicator,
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
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import AppButton from '../../components/common/AppButton';
import AppInput from '../../components/common/AppInput';
import COLORS from '../../constants/colors';
import { useAuth } from '../../context/AuthContext';
import { createDonation, SERVER_URL, updateDonation } from '../../services/api';
import { scheduleDeadlineReminder } from '../../services/notifications';

const FOOD_CATEGORIES = [
  'Cooked Meals',
  'Bakery & Bread',
  'Fruits & Vegetables',
  'Packaged Food',
  'Dairy & Beverages',
  'Event Surplus',
];

const QUANTITY_UNITS = ['plates', 'kg', 'boxes', 'packets', 'liters'];

const PREP_PRESETS = [
  { label: 'Just Now', minutesAgo: 0 },
  { label: '30m ago', minutesAgo: 30 },
  { label: '1h ago', minutesAgo: 60 },
  { label: '2h ago', minutesAgo: 120 },
];

const EXPIRY_PRESETS = [
  { label: '2 hrs', hoursFromNow: 2 },
  { label: '4 hrs', hoursFromNow: 4 },
  { label: '6 hrs', hoursFromNow: 6 },
  { label: '12 hrs', hoursFromNow: 12 },
  { label: '24 hrs', hoursFromNow: 24 },
];

export default function CreateDonationScreen({ navigation, route }) {
  const existingDonation = route?.params?.donation || null;
  const isEditing = Boolean(existingDonation);

  const { user, token } = useAuth();

  const [title, setTitle] = useState(existingDonation?.title || '');
  const [description, setDescription] = useState(
    existingDonation?.description || ''
  );
  const [category, setCategory] = useState(
    existingDonation?.category || 'Cooked Meals'
  );
  const [quantity, setQuantity] = useState(
    existingDonation ? String(existingDonation.quantity) : ''
  );
  const [quantityUnit, setQuantityUnit] = useState(
    existingDonation?.quantityUnit || 'plates'
  );
  const [servings, setServings] = useState(
    existingDonation ? String(existingDonation.servings) : ''
  );
  const [pickupAddress, setPickupAddress] = useState(
    existingDonation?.pickupAddress || user?.address || ''
  );
  const [latitude, setLatitude] = useState(
    existingDonation?.latitude ?? null
  );
  const [longitude, setLongitude] = useState(
    existingDonation?.longitude ?? null
  );
  const [instructions, setInstructions] = useState(
    existingDonation?.instructions || ''
  );

  const [prepTime, setPrepTime] = useState(
    existingDonation
      ? new Date(existingDonation.preparationTime)
      : new Date()
  );
  const [expiryTime, setExpiryTime] = useState(
    existingDonation
      ? new Date(existingDonation.expiryTime)
      : new Date(Date.now() + 4 * 60 * 60 * 1000)
  );

  const existingImageUri = existingDonation?.image
    ? existingDonation.image.startsWith('http')
      ? existingDonation.image
      : `${SERVER_URL}${existingDonation.image}`
    : '';

  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUri, setPreviewUri] = useState(existingImageUri);
  const [safetyChecked, setSafetyChecked] = useState(isEditing);
  const [locating, setLocating] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const pickImageFromGallery = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Permission Needed',
        'Please allow gallery access to upload a food photo.'
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.75,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      const asset = result.assets[0];
      setSelectedImage(asset);
      setPreviewUri(asset.uri);
    }
  };

  const takePhotoWithCamera = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        'Permission Needed',
        'Please allow camera access to take a food photo.'
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.75,
    });

    if (!result.canceled && result.assets && result.assets.length > 0) {
      const asset = result.assets[0];
      setSelectedImage(asset);
      setPreviewUri(asset.uri);
    }
  };

  const handleUseCurrentLocation = async () => {
    try {
      setLocating(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Location Permission',
          'Location permission is required to auto-fill your pickup address.'
        );
        return;
      }

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      const { latitude: lat, longitude: lng } = position.coords;
      setLatitude(lat);
      setLongitude(lng);

      const places = await Location.reverseGeocodeAsync({
        latitude: lat,
        longitude: lng,
      });

      if (places && places.length > 0) {
        const place = places[0];
        const parts = [
          place.name,
          place.street,
          place.district,
          place.city,
          place.region,
        ].filter(Boolean);
        const formatted = parts.join(', ');
        if (formatted) {
          setPickupAddress(formatted);
          if (errors.pickupAddress) {
            setErrors({ ...errors, pickupAddress: '' });
          }
        }
      }
    } catch (error) {
      Alert.alert(
        'Location Error',
        'Could not detect location. Please type your pickup address manually.'
      );
    } finally {
      setLocating(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    const combinedText = `${title} ${description}`.toLowerCase();
    const blockedWords = [
      'medicine',
      'medicines',
      'tablet',
      'tablets',
      'capsule',
      'capsules',
      'syrup',
      'pharmacy',
    ];

    if (!title.trim()) {
      newErrors.title = 'Food title is required.';
    } else if (blockedWords.some((word) => combinedText.includes(word))) {
      newErrors.title =
        'FoodShare only supports edible food (no medicines or non-food items).';
    }
    if (!description.trim()) {
      newErrors.description = 'Please describe the food item.';
    }
    if (!quantity || Number.isNaN(Number(quantity)) || Number(quantity) <= 0) {
      newErrors.quantity = 'Enter a quantity greater than 0.';
    }
    if (!servings || Number.isNaN(Number(servings)) || Number(servings) < 1) {
      newErrors.servings = 'Enter how many people this can serve.';
    }
    if (!pickupAddress.trim()) {
      newErrors.pickupAddress = 'Pickup address is required.';
    }
    if (expiryTime <= new Date()) {
      newErrors.expiryTime = 'Collection deadline must be in the future.';
    }
    if (!safetyChecked) {
      newErrors.safety = 'Please confirm the food safety declaration.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    setSubmitting(true);
    try {
      let payload;

      if (selectedImage && selectedImage.uri) {
        const formData = new FormData();
        formData.append('title', title.trim());
        formData.append('description', description.trim());
        formData.append('category', category);
        formData.append('quantity', String(Number(quantity)));
        formData.append('quantityUnit', quantityUnit);
        formData.append('servings', String(Number(servings)));
        formData.append('preparationTime', prepTime.toISOString());
        formData.append('expiryTime', expiryTime.toISOString());
        formData.append('pickupAddress', pickupAddress.trim());
        formData.append('instructions', instructions.trim());

        if (latitude !== null && longitude !== null) {
          formData.append('latitude', String(latitude));
          formData.append('longitude', String(longitude));
        }

        const uri = selectedImage.uri;
        const rawName = (
          selectedImage.fileName ||
          uri.split('/').pop() ||
          'food.jpg'
        ).split('?')[0];
        const lower = rawName.toLowerCase();

        let mimeType = 'image/jpeg';
        let fileName = rawName;
        if (lower.endsWith('.png')) {
          mimeType = 'image/png';
        } else if (lower.endsWith('.webp')) {
          mimeType = 'image/webp';
        } else if (!lower.endsWith('.jpg') && !lower.endsWith('.jpeg')) {
          fileName = `food-${Date.now()}.jpg`;
        }

        formData.append('image', {
          uri,
          name: fileName,
          type: mimeType,
        });

        payload = formData;
      } else {
        payload = {
          title: title.trim(),
          description: description.trim(),
          category,
          quantity: Number(quantity),
          quantityUnit,
          servings: Number(servings),
          preparationTime: prepTime.toISOString(),
          expiryTime: expiryTime.toISOString(),
          pickupAddress: pickupAddress.trim(),
          instructions: instructions.trim(),
          latitude,
          longitude,
        };
      }

      if (isEditing) {
        await updateDonation(token, existingDonation._id, payload);
        Alert.alert('Updated', 'Your food donation has been updated.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      } else {
        await createDonation(token, payload);
        await scheduleDeadlineReminder(title.trim(), expiryTime);
        Alert.alert(
          'Donation Posted!',
          'Your surplus food is now visible to receivers and NGOs.',
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      }
    } catch (error) {
      Alert.alert(
        'Submission Error',
        error.message || 'Could not save donation. Please try again.'
      );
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
          <Text style={styles.headerTitle}>
            {isEditing ? 'Edit Donation' : 'Create Food Donation'}
          </Text>
          <Text style={styles.headerSubtitle}>
            Only fresh, edible food items are allowed
          </Text>
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.card}>
            <Text style={styles.label}>Food Photo (Optional)</Text>
            {previewUri ? (
              <View style={styles.imagePreviewBox}>
                <Image source={{ uri: previewUri }} style={styles.previewImg} />
                <TouchableOpacity
                  style={styles.removeImgButton}
                  onPress={() => {
                    setSelectedImage(null);
                    setPreviewUri('');
                  }}
                >
                  <Ionicons name="close" size={16} color={COLORS.white} />
                </TouchableOpacity>
              </View>
            ) : null}

            <View style={styles.photoButtonsRow}>
              <TouchableOpacity
                style={styles.photoButton}
                onPress={pickImageFromGallery}
              >
                <Ionicons
                  name="images-outline"
                  size={18}
                  color={COLORS.primary}
                />
                <Text style={styles.photoButtonText}>Choose Photo</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.photoButton}
                onPress={takePhotoWithCamera}
              >
                <Ionicons
                  name="camera-outline"
                  size={18}
                  color={COLORS.primary}
                />
                <Text style={styles.photoButtonText}>Take Photo</Text>
              </TouchableOpacity>
            </View>

            <AppInput
              label="Food Title"
              placeholder="e.g., Fresh Vegetable Biryani"
              leftIcon="fast-food-outline"
              value={title}
              onChangeText={(text) => {
                setTitle(text);
                if (errors.title) setErrors({ ...errors, title: '' });
              }}
              error={errors.title}
            />

            <AppInput
              label="Description"
              placeholder="Describe ingredients, packaging, or freshness"
              multiline
              value={description}
              onChangeText={(text) => {
                setDescription(text);
                if (errors.description)
                  setErrors({ ...errors, description: '' });
              }}
              error={errors.description}
            />

            <Text style={styles.label}>Food Category</Text>
            <View style={styles.chipsWrap}>
              {FOOD_CATEGORIES.map((item) => {
                const active = category === item;
                return (
                  <TouchableOpacity
                    key={item}
                    onPress={() => setCategory(item)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text
                      style={[styles.chipText, active && styles.chipTextActive]}
                    >
                      {item}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.twoColRow}>
              <View style={styles.halfCol}>
                <AppInput
                  label="Quantity"
                  placeholder="e.g., 15"
                  keyboardType="numeric"
                  value={quantity}
                  onChangeText={(text) => {
                    setQuantity(text);
                    if (errors.quantity) setErrors({ ...errors, quantity: '' });
                  }}
                  error={errors.quantity}
                />
              </View>

              <View style={styles.halfCol}>
                <AppInput
                  label="People It Serves"
                  placeholder="e.g., 15"
                  keyboardType="numeric"
                  value={servings}
                  onChangeText={(text) => {
                    setServings(text);
                    if (errors.servings) setErrors({ ...errors, servings: '' });
                  }}
                  error={errors.servings}
                />
              </View>
            </View>

            <Text style={styles.label}>Quantity Unit</Text>
            <View style={styles.chipsWrap}>
              {QUANTITY_UNITS.map((unit) => {
                const active = quantityUnit === unit;
                return (
                  <TouchableOpacity
                    key={unit}
                    onPress={() => setQuantityUnit(unit)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text
                      style={[styles.chipText, active && styles.chipTextActive]}
                    >
                      {unit}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.label}>
              Preparation Time:{' '}
              <Text style={styles.timeHighlight}>
                {prepTime.toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            </Text>
            <View style={styles.chipsWrap}>
              {PREP_PRESETS.map((preset) => (
                <TouchableOpacity
                  key={preset.label}
                  style={styles.presetChip}
                  onPress={() =>
                    setPrepTime(
                      new Date(Date.now() - preset.minutesAgo * 60 * 1000)
                    )
                  }
                >
                  <Text style={styles.presetChipText}>{preset.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>
              Safe Collection Deadline:{' '}
              <Text style={styles.timeHighlight}>
                {expiryTime.toLocaleString([], {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            </Text>
            <View style={styles.chipsWrap}>
              {EXPIRY_PRESETS.map((preset) => (
                <TouchableOpacity
                  key={preset.label}
                  style={styles.presetChip}
                  onPress={() => {
                    setExpiryTime(
                      new Date(Date.now() + preset.hoursFromNow * 60 * 60 * 1000)
                    );
                    if (errors.expiryTime)
                      setErrors({ ...errors, expiryTime: '' });
                  }}
                >
                  <Text style={styles.presetChipText}>+{preset.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            {errors.expiryTime ? (
              <Text style={styles.errorText}>{errors.expiryTime}</Text>
            ) : null}

            <View style={styles.addressHeader}>
              <Text style={styles.label}>Pickup Address</Text>
              <TouchableOpacity
                style={styles.gpsButton}
                onPress={handleUseCurrentLocation}
                disabled={locating}
              >
                {locating ? (
                  <ActivityIndicator size="small" color={COLORS.primary} />
                ) : (
                  <>
                    <Ionicons
                      name="locate-outline"
                      size={16}
                      color={COLORS.primary}
                    />
                    <Text style={styles.gpsText}>Use Current Location</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>

            <AppInput
              placeholder="Building, street, landmark, city"
              leftIcon="location-outline"
              value={pickupAddress}
              onChangeText={(text) => {
                setPickupAddress(text);
                if (errors.pickupAddress)
                  setErrors({ ...errors, pickupAddress: '' });
              }}
              error={errors.pickupAddress}
            />

            <AppInput
              label="Pickup Instructions (Optional)"
              placeholder="e.g., Bring containers, call on arrival"
              leftIcon="chatbubble-outline"
              multiline
              value={instructions}
              onChangeText={setInstructions}
            />

            <TouchableOpacity
              style={styles.safetyRow}
              onPress={() => {
                setSafetyChecked(!safetyChecked);
                if (errors.safety) setErrors({ ...errors, safety: '' });
              }}
              activeOpacity={0.8}
            >
              <Ionicons
                name={safetyChecked ? 'checkbox' : 'square-outline'}
                size={22}
                color={safetyChecked ? COLORS.primary : COLORS.secondaryText}
              />
              <Text style={styles.safetyText}>
                I confirm this listing contains safe, edible food (no medicines
                or non-food items) and accurate preparation/deadline times.
              </Text>
            </TouchableOpacity>
            {errors.safety ? (
              <Text style={styles.errorText}>{errors.safety}</Text>
            ) : null}

            <AppButton
              title={isEditing ? 'Save Changes' : 'Publish Food Donation'}
              icon="checkmark-circle-outline"
              loading={submitting}
              onPress={handleSubmit}
              style={styles.submitBtn}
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
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 8,
  },
  timeHighlight: {
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  imagePreviewBox: {
    position: 'relative',
    marginBottom: 10,
  },
  previewImg: {
    width: '100%',
    height: 180,
    borderRadius: 12,
    backgroundColor: COLORS.grayLight,
  },
  removeImgButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoButtonsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  photoButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: COLORS.lightGreen,
  },
  photoButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.darkGreen,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 13,
    color: COLORS.text,
  },
  chipTextActive: {
    color: COLORS.white,
    fontWeight: '600',
  },
  presetChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    backgroundColor: COLORS.lightGreen,
  },
  presetChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.darkGreen,
  },
  twoColRow: {
    flexDirection: 'row',
    gap: 10,
  },
  halfCol: {
    flex: 1,
  },
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  gpsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  gpsText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
  },
  safetyRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginTop: 4,
    marginBottom: 12,
  },
  safetyText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.secondaryText,
    lineHeight: 19,
  },
  errorText: {
    fontSize: 12,
    color: COLORS.error,
    marginBottom: 10,
  },
  submitBtn: {
    marginTop: 6,
  },
});
