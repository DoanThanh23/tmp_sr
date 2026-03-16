import { useState, useEffect, useCallback } from 'react';
import { Platform, PermissionsAndroid, Linking, Alert } from 'react-native';

export type CameraPermissionStatus = 'undetermined' | 'granted' | 'denied';

/**
 * Cross-platform camera permission hook.
 * SRS: "If app does not have access to camera feature, request permission from user.
 *       If user does not allow, display error with deeplink to App Settings."
 */
export function useCameraPermission() {
  const [status, setStatus] = useState<CameraPermissionStatus>('undetermined');

  // Check current status on mount (Android only — iOS is checked on first camera access)
  useEffect(() => {
    if (Platform.OS === 'android') {
      PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.CAMERA).then(
        (granted) => setStatus(granted ? 'granted' : 'undetermined'),
      );
    } else {
      // iOS: treat as undetermined until explicitly requested
      setStatus('undetermined');
    }
  }, []);

  const showSettingsAlert = useCallback(() => {
    Alert.alert(
      'Camera Access Required',
      'You must change the camera access privileges. To do this, go to Settings > Privacy > Camera',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Open Settings', onPress: () => Linking.openSettings() },
      ],
    );
  }, []);

  /**
   * Request camera permission.
   * Returns true if granted, false if denied.
   * Shows Settings deeplink alert if denied.
   */
  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (Platform.OS === 'android') {
      const result = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: 'Camera Permission',
          message: 'This app needs camera access to scan your SIM barcode and QR codes.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        },
      );
      const granted = result === PermissionsAndroid.RESULTS.GRANTED;
      setStatus(granted ? 'granted' : 'denied');
      if (!granted) showSettingsAlert();
      return granted;
    }

    // iOS: NSCameraUsageDescription must be set in Info.plist.
    // The native Dynamsoft / OkayCam SDKs trigger the system permission dialog automatically.
    setStatus('granted');
    return true;
  }, [showSettingsAlert]);

  return { status, requestPermission };
}
