import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import { Alert, Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Tesseract from 'tesseract.js'; // Import tesseract.js for OCR

const { width } = Dimensions.get('window');
const SCAN_BOX_WIDTH = width * 0.8;  // Adjust width for scan box
const SCAN_BOX_HEIGHT = SCAN_BOX_WIDTH * 0.35;  // Adjust height for scan box

export default function WaterMeterScannerScreen() {
  const router = useRouter();
  const [flash, setFlash] = useState<'off' | 'torch'>('off');
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [consumption, setConsumption] = useState<string>('');
  const cameraRef = useRef(null);  // Camera reference for capturing image

  if (!permission) {
    return (
      <View style={styles.centered}>
        <Text>Checking camera permission...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <Text style={{ marginBottom: 20 }}>Camera permission required</Text>
        <TouchableOpacity onPress={requestPermission} style={styles.button}>
          <Text style={styles.buttonText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleCapture = async () => {
    if (cameraRef.current) {
      const photo = await cameraRef.current.takePictureAsync();
      if (photo.uri) {
        console.log("Captured photo URI: ", photo.uri); // Debugging photo URI

        // Use Tesseract.js to recognize text from the captured photo
        Tesseract.recognize(photo.uri, 'eng', { logger: (m) => console.log(m) })
          .then(({ data: { text } }) => {
            console.log("Recognized Text: ", text);
            const consumptionValue = text.match(/\d+(\.\d+)?/g);  // Extract numeric value for consumption (m³)
            if (consumptionValue) {
              setConsumption(consumptionValue[0]);  // Set the extracted consumption value
            } else {
              Alert.alert("OCR Error", "Failed to extract consumption.");
            }
          })
          .catch((err) => {
            console.log("OCR Error: ", err);
            Alert.alert('Error', 'Failed to recognize text.');
          });
      }
    }
  };

  return (
    <View style={styles.container}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={22} color="white" />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Water Meter Scanner</Text>
      </View>

      {/* Camera View */}
      <CameraView
        ref={cameraRef}  // Bind the camera ref for capturing
        cameraType="back"
        flash={flash}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Scan Box */}
      <View style={styles.centerOverlay}>
        <View style={styles.scanBox} />
        <TouchableOpacity
          style={styles.flashButton}
          onPress={() => setFlash(f => (f === 'off' ? 'torch' : 'off'))}
        >
          <Ionicons
            name={flash === 'off' ? 'flashlight-outline' : 'flashlight'}
            size={32}
            color="white"
          />
        </TouchableOpacity>
      </View>

      {/* Display Extracted Consumption */}
      {consumption && (
        <View style={styles.resultContainer}>
          <Text style={styles.resultText}>Water Consumption: {consumption} m³</Text>
        </View>
      )}

      {/* Capture Button */}
      <TouchableOpacity style={styles.captureButton} onPress={handleCapture}>
        <Text style={styles.captureButtonText}>Capture & Read</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  button: { backgroundColor: '#0077B6', padding: 12, borderRadius: 8 },
  buttonText: { color: '#fff', fontWeight: 'bold' },

  topBar: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    height: 90,
    paddingTop: 30,
    paddingHorizontal: 20,
    backgroundColor: '#0077B6',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 10,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  topTitle: { color: 'white', fontSize: 24, fontWeight: 'bold' },
  backButton: {
    position: 'absolute',
    left: 10,
    top: 30,
  },

  centerOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scanBox: {
    width: SCAN_BOX_WIDTH,
    height: SCAN_BOX_HEIGHT,
    borderColor: 'white',
    borderWidth: 3,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    overflow: 'hidden',
    justifyContent: 'center',
  },
  flashButton: { marginTop: 30, backgroundColor: 'rgba(0,0,0,0.5)', padding: 14, borderRadius: 50 },

  resultContainer: {
    position: 'absolute',
    bottom: 80,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 10,
    borderRadius: 8,
  },
  resultText: { color: 'white', fontSize: 18, fontWeight: 'bold' },

  captureButton: {
    position: 'absolute',
    bottom: 40,
    alignSelf: 'center',
    backgroundColor: '#0077B6',
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 10,
  },
  captureButtonText: { color: 'white', fontWeight: 'bold', fontSize: 18 },
});
