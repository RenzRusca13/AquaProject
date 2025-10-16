import { IP_ADDRESS } from '@/app/utils/constants';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Camera } from 'expo-camera';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import * as Tesseract from 'tesseract.js';

export default function AddBillScreen() {
  const { id } = useLocalSearchParams();
  const [resident, setResident] = useState<{ name: string; meter_no: string } | null>(null);
  const [coverageFrom, setCoverageFrom] = useState<Date | null>(null);
  const [coverageTo, setCoverageTo] = useState<Date | null>(null);
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [consumption, setConsumption] = useState('');
  const [showPicker, setShowPicker] = useState({ field: '', visible: false });

  const [rate, setRate] = useState<number>(15); // default rate
  const [isCameraVisible, setIsCameraVisible] = useState(false);
  const [cameraRef, setCameraRef] = useState<Camera | null>(null);

  // Fetch resident info
  useEffect(() => {
    const fetchResident = async () => {
      try {
        const res = await fetch(`${IP_ADDRESS}/aquabill-api/residents.php?id=${id}`);
        const json = await res.json();
        if (json.status === 'success') {
          setResident(json.data);
        } else {
          Alert.alert('Error', json.message || 'Failed to load resident.');
        }
      } catch (err) {
        console.error('Failed to load resident', err);
        Alert.alert('Error', 'Server connection failed.');
      }
    };
    fetchResident();
  }, [id]);

  // Fetch water rate (still used internally)
  useEffect(() => {
    const fetchRate = async () => {
      try {
        const res = await fetch(`${IP_ADDRESS}/aquabill-api/get-rate.php`);
        const json = await res.json();
        if (json.status === 'success') {
          setRate(json.rate);
        }
      } catch (err) {
        console.error("Failed to load rate", err);
      }
    };
    fetchRate();
  }, []);

  const handleDateChange = (event, selectedDate: Date | undefined) => {
    if (!selectedDate) {
      setShowPicker({ field: '', visible: false });
      return;
    }

    switch (showPicker.field) {
      case 'from':
        setCoverageFrom(selectedDate);
        break;
      case 'to':
        setCoverageTo(selectedDate);
        break;
      case 'due':
        setDueDate(selectedDate);
        break;
    }
    setShowPicker({ field: '', visible: false });
  };

  const formatDate = (date: Date | null, placeholder: string) =>
    date ? date.toLocaleDateString() : placeholder;

  const calculateTotal = () => {
    const usage = parseFloat(consumption);
    if (isNaN(usage)) return '0.00';
    if (usage <= 10) return (rate * 10).toFixed(2); // minimum 10 cubic meters
    return (usage * rate).toFixed(2);
  };

  const handleSave = async () => {
    if (!coverageFrom || !coverageTo || !dueDate || !consumption) {
      Alert.alert('Error', 'Please fill out all fields.');
      return;
    }

    const billData = {
      resident_id: id,
      coverage_from: coverageFrom.toISOString().split('T')[0],
      coverage_to: coverageTo.toISOString().split('T')[0],
      reading_date: coverageTo.toISOString().split('T')[0],
      due_date: dueDate.toISOString().split('T')[0],
      consumption: parseFloat(consumption),
      price_per_cubic: rate,
      total: parseFloat(calculateTotal()),
    };

    try {
      const res = await fetch(`${IP_ADDRESS}/aquabill-api/add-bill.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(billData),
      });
      const json = await res.json();

      if (json.status === 'success') {
        Alert.alert('Success', 'Bill added successfully.');
        router.push(`/tabs/residents/receipt?id=${json.data.id}`);
      } else {
        Alert.alert('Error', json.message || 'Failed to save');
      }
    } catch (error) {
      Alert.alert('Error', 'Server error.');
    }
  };

  const handleScan = async () => {
    if (cameraRef) {
      const photo = await cameraRef.takePictureAsync();
      if (photo.uri) {
        try {
          const recognizedText = await Tesseract.recognize(photo.uri, 'eng');
          const consumptionValue = recognizedText.text.replace(/[^0-9.]/g, '');
          setConsumption(consumptionValue);
        } catch (error) {
          console.log("OCR Error: ", error);
          Alert.alert('Error', 'Failed to recognize text.');
        }
      }
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: 'white' }}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={22} color="#0077B6" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.formContainer}>
        <Text style={styles.label}>Coverage Date From</Text>
        <TouchableOpacity style={styles.input} onPress={() => setShowPicker({ field: 'from', visible: true })}>
          <Text style={[styles.inputText, !coverageFrom && styles.placeholderText]}>
            {formatDate(coverageFrom, 'Select Date')}
          </Text>
        </TouchableOpacity>

        <Text style={styles.label}>Coverage Date To</Text>
        <TouchableOpacity style={styles.input} onPress={() => setShowPicker({ field: 'to', visible: true })}>
          <Text style={[styles.inputText, !coverageTo && styles.placeholderText]}>
            {formatDate(coverageTo, 'Select Date')}
          </Text>
        </TouchableOpacity>

        <Text style={styles.label}>Reading Date</Text>
        <View style={styles.input}>
          <Text style={styles.inputText}>{coverageTo ? coverageTo.toLocaleDateString() : ''}</Text>
        </View>

        <Text style={styles.label}>Due Date</Text>
        <TouchableOpacity style={styles.input} onPress={() => setShowPicker({ field: 'due', visible: true })}>
          <Text style={[styles.inputText, !dueDate && styles.placeholderText]}>
            {formatDate(dueDate, 'Select Date')}
          </Text>
        </TouchableOpacity>

        {/* Consumption Input (rate still used internally but hidden from display) */}
        <Text style={styles.label}>Consumption</Text>
        <TextInput
          style={styles.textInput}
          placeholder="Enter consumption"
          keyboardType="numeric"
          value={consumption}
          onChangeText={setConsumption}
        />

        <Text style={styles.label}>Total Amount (₱)</Text>
        <View style={styles.input}>
          <Text style={styles.inputText}>₱ {calculateTotal()}</Text>
        </View>

        <TouchableOpacity style={styles.scanButton} onPress={() => setIsCameraVisible(true)}>
          <Text style={styles.scanButtonText}>Scan Water Meter</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>Save</Text>
        </TouchableOpacity>
      </ScrollView>

      {showPicker.visible && (
        <DateTimePicker
          value={new Date()}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleDateChange}
        />
      )}

      {isCameraVisible && (
        <View style={styles.cameraContainer}>
          <Camera
            style={styles.camera}
            type={Camera.Constants.Type.back}
            ref={(ref) => setCameraRef(ref)}
          >
            <TouchableOpacity style={styles.captureButton} onPress={handleScan}>
              <Text style={styles.captureButtonText}>Scan</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setIsCameraVisible(false)}
            >
              <Ionicons name="close-circle" size={30} color="#fff" />
            </TouchableOpacity>
          </Camera>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    height: 60,
    backgroundColor: '#0077B6',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  backButton: {
    width: 36,
    height: 36,
    backgroundColor: 'white',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  formContainer: {
    padding: 20,
    paddingBottom: 120,
  },
  label: {
    fontSize: 16,
    marginBottom: 6,
    color: '#333',
  },
  input: {
    backgroundColor: '#f3f4f6',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  inputText: {
    fontSize: 16,
    color: '#111827',
  },
  placeholderText: {
    color: '#9ca3af',
  },
  textInput: {
    backgroundColor: '#f3f4f6',
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
    color: '#111827',
    marginBottom: 20,
  },
  scanButton: {
    backgroundColor: '#0077B6',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  scanButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  saveButton: {
    backgroundColor: '#0077B6',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  cameraContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  camera: {
    width: '100%',
    height: '100%',
  },
  captureButton: {
    position: 'absolute',
    bottom: 20,
    left: '50%',
    transform: [{ translateX: -50 }],
    padding: 12,
    backgroundColor: 'white',
    borderRadius: 50,
  },
  captureButtonText: {
    fontSize: 18,
    color: '#0077B6',
  },
  closeButton: {
    position: 'absolute',
    top: 20,
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 10,
    borderRadius: 20,
  },
});
