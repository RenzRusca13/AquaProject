import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  BackHandler,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { IP_ADDRESS } from '../utils/constants';

export default function UserHome() {
  const router = useRouter();
  const [status, setStatus] = useState<'paid' | 'unpaid' | null>(null);
  const [residentName, setResidentName] = useState<string>(''); 
  const [loading, setLoading] = useState(true);
  const [unpaidCount, setUnpaidCount] = useState<number>(0);
  const [waterConsumption, setWaterConsumption] = useState<number>(0); 
  const [profilePicUrl, setProfilePicUrl] = useState<string | null>(null);
  const [waterRate, setWaterRate] = useState<number>(0);

  // 🔔 Welcome modal
  const [showModal, setShowModal] = useState(true);

  const handleProfileMenu = () => {
    Alert.alert('User Menu', '', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', onPress: () => router.replace('/') },
    ]);
  };

  // Fetch Resident Status
  const fetchStatus = async () => {
    const residentId = await AsyncStorage.getItem('userId');
    try {
      const res = await fetch(`${IP_ADDRESS}/aquabill-api/residents.php?id=${residentId}`);
      const text = await res.text();
      const json = JSON.parse(text);

      if (json.status === 'success') {
        const data = json.data;

        setResidentName(data.name || 'Resident');
        setStatus(data.status);
        setProfilePicUrl(data.profile_pic);

        if (data.bills) {
          const count = data.bills.filter((b: any) => b.status === 'unpaid').length;
          setUnpaidCount(count);

          const totalConsumption = data.bills.reduce(
            (acc: number, b: any) => acc + (b.consumption || 0),
            0
          );
          setWaterConsumption(totalConsumption);
        }
      } else {
        Alert.alert('Error', json.message || 'Failed to fetch status');
      }
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Cannot connect to server');
    } finally {
      setLoading(false);
    }
  };

  // Fetch Water Rate
  const fetchWaterRate = async () => {
    try {
      const res = await fetch(`${IP_ADDRESS}/aquabill-api/get-rate.php`);
      const text = await res.text();
      const json = JSON.parse(text);

      if (json.status === 'success') {
        setWaterRate(json.rate);
      } else {
        Alert.alert('Error', json.message || 'Failed to fetch water rate');
      }
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Cannot connect to server');
    }
  };

  useEffect(() => {
    fetchStatus();
    fetchWaterRate();
  }, []);

  // 🔒 Block back button
  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => true;
      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        onBackPress
      );
      return () => subscription.remove();
    }, [])
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#fff' }}>
      {/* 🔔 Welcome Modal */}
      <Modal visible={showModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Ionicons name="hand-left" size={60} color="#0077B6" />
            <Text style={styles.modalTitle}>Welcome, {residentName} 👋</Text>
            <Text style={styles.modalSubtitle}>
              Here’s a quick look at your account.
            </Text>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => setShowModal(false)}
            >
              <Text style={styles.modalButtonText}>Get Started</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Top Bar */}
      <View style={styles.topBar}>
        <Text style={styles.topTitle}>Dashboard</Text>
        <TouchableOpacity onPress={handleProfileMenu}>
          {profilePicUrl ? (
            <Image source={{ uri: profilePicUrl }} style={styles.avatar} />
          ) : (
            <Ionicons name="person-circle" size={44} color="white" />
          )}
        </TouchableOpacity>
      </View>

      {/* Page Content */}
      <View style={styles.cardsGrid}>
        {loading ? (
          <ActivityIndicator size="large" color="#0077B6" style={{ flex: 1 }} />
        ) : (
          <>
            <View style={styles.cardSquare}>
              <Ionicons
                name={status === 'paid' ? 'checkmark-circle' : 'close-circle'}
                size={36}
                color={status === 'paid' ? '#38b000' : '#ef4444'}
              />
              <Text style={styles.cardLabel}>Status</Text>
              <Text style={styles.cardValue}>{status?.toUpperCase()}</Text>
            </View>

            <View style={styles.cardSquare}>
              <Ionicons name="cash" size={36} color="#0077B6" />
              <Text style={styles.cardLabel}>Bills to Pay</Text>
              <Text style={styles.cardValue}>{unpaidCount}</Text>
            </View>

            {/* ✅ Water Consumption with speedometer */}
            <View style={styles.cardSquare}>
              <Ionicons name="speedometer-outline" size={36} color="#0077B6" />
              <Text style={styles.cardLabel}>Water{"\n"}Consumption</Text>
              <Text style={styles.cardValue}>{waterConsumption} m³</Text>
            </View>

            {/* ✅ Water Rate with drop icon */}
            <View style={styles.cardSquare}>
              <Ionicons name="water" size={36} color="#0077B6" />
              <Text style={styles.cardLabel}>Water Rate</Text>
              <Text style={styles.cardValue}>₱{waterRate} / m³</Text>
            </View>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  topBar: {
    height: 90,
    backgroundColor: '#0077B6',
    paddingTop: 30,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  topTitle: { color: 'white', fontSize: 24, fontWeight: 'bold' },
  avatar: { width: 44, height: 44, borderRadius: 22 },
  cardsGrid: {
    padding: 20,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  cardSquare: {
    width: '47%',
    height: 160, // ⬅️ mas mataas na container
    borderRadius: 12,
    backgroundColor: '#f1f5f9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  cardLabel: { fontSize: 14, color: '#555', marginTop: 10, textAlign: 'center' },
  cardValue: { fontSize: 18, fontWeight: 'bold', marginTop: 4 },

  // 🔔 Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 30,
    width: '80%',
    alignItems: 'center',
    elevation: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 10,
    color: '#333',
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#555',
    marginTop: 6,
    textAlign: 'center',
  },
  modalButton: {
    marginTop: 20,
    backgroundColor: '#0077B6',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
