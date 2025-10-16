// app/screens/HistoryScreen.tsx
import { Picker } from '@react-native-picker/picker';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { IP_ADDRESS } from '../utils/constants';

type HistoryItem = {
  id: string;
  resident_name: string;
  amount: string;
  date: string;
};

export default function HistoryScreen() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterMonth, setFilterMonth] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [profilePicUrl, setProfilePicUrl] = useState<string | null>(null);

  const tabBarHeight = useBottomTabBarHeight();

  const fetchHistory = async () => {
    try {
      const res = await fetch(`${IP_ADDRESS}/aquabill-api/history.php`);
      const json = await res.json();
      if (json.status === 'success') {
        const mapped: HistoryItem[] = json.data.map((h: any) => ({
          id: h.id,
          resident_name: h.resident_name,
          amount: h.amount,
          date: h.date,
        }));
        setHistory(mapped);
      } else {
        setHistory([]);
      }
    } catch (e) {
      console.warn('Failed to load history:', e);
      setHistory([]);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      fetchHistory();
    }, [])
  );

  const filteredHistory = history.filter((item) => {
    const itemDate = new Date(item.date);
    const itemMonth = itemDate.getMonth();
    const itemYear = itemDate.getFullYear();

    return (
      (filterMonth ? itemMonth === parseInt(filterMonth) : true) &&
      (filterYear ? itemYear === parseInt(filterYear) : true)
    );
  });

  const renderItem = ({ item }: { item: HistoryItem }) => {
    const formattedDate = new Date(item.date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    return (
      <View style={styles.tableRow}>
        <Text style={styles.tableCell}>{item.resident_name}</Text>
        <Text style={[styles.tableCell, { color: '#0077B6', fontWeight: '600' }]}>
          ₱{parseFloat(item.amount).toFixed(2)}
        </Text>
        <Text style={styles.tableCell}>{formattedDate}</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* 🔵 Top Bar */}
      <View style={styles.topBar}>
        <Text style={styles.topTitle}>Payment History</Text>
        <TouchableOpacity onPress={() => alert('Profile clicked')}>
          {profilePicUrl ? (
            <Image source={{ uri: profilePicUrl }} style={styles.avatar} />
          ) : (
            <Ionicons name="person-circle" size={44} color="white" />
          )}
        </TouchableOpacity>
      </View>

      {/* 🔵 Filters */}
      <View style={styles.searchContainer}>
        <View style={styles.filterRow}>
          {/* Month Filter */}
          <View style={styles.filterBox}>
            <Text style={styles.filterLabel}>Month</Text>
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={filterMonth}
                onValueChange={(v) => setFilterMonth(v)}
                style={styles.picker}
              >
                <Picker.Item label="All" value="" />
                {[
                  'January','February','March','April','May','June',
                  'July','August','September','October','November','December',
                ].map((month, index) => (
                  <Picker.Item key={index} label={month} value={index.toString()} />
                ))}
              </Picker>
            </View>
          </View>

          {/* Year Filter */}
          <View style={styles.filterBox}>
            <Text style={styles.filterLabel}>Year</Text>
            <View style={styles.pickerWrapper}>
              <Picker
                selectedValue={filterYear}
                onValueChange={(v) => setFilterYear(v)}
                style={styles.picker}
              >
                <Picker.Item label="All" value="" />
                {Array.from({ length: 10 }, (_, index) => (
                  <Picker.Item
                    key={index}
                    label={`${new Date().getFullYear() - index}`}
                    value={`${new Date().getFullYear() - index}`}
                  />
                ))}
              </Picker>
            </View>
          </View>
        </View>
      </View>

      {/* 🔵 Table Header */}
      <View style={styles.tableHeader}>
        <Text style={[styles.headerCell, { flex: 1 }]}>Name</Text>
        <Text style={[styles.headerCell, { flex: 1 }]}>Price</Text>
        <Text style={[styles.headerCell, { flex: 1 }]}>Date</Text>
      </View>

      {/* 🔵 Table Body */}
      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} size="large" color="#0077B6" />
      ) : (
        <FlatList
          data={filteredHistory}
          keyExtractor={(i) => i.id}
          renderItem={renderItem}
          contentContainerStyle={[styles.table, { paddingBottom: tabBarHeight + 20 }]} // ⬅️ auto-space for tab bar
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No results for selected filters.</Text>
          }
          style={{ flex: 1 }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white' },

  // 🔵 Top Bar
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
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  topTitle: { color: 'white', fontSize: 20, fontWeight: 'bold' },
  avatar: { width: 44, height: 44, borderRadius: 22 },

  // 🔵 Filters
  searchContainer: { paddingHorizontal: 20, marginTop: 10, marginBottom: 10 },
  filterRow: { flexDirection: 'row', gap: 10 },
  filterBox: { flex: 1 },
  filterLabel: { fontWeight: 'bold', marginBottom: 4, color: '#111827' },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    height: 42,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  picker: { fontSize: 13 },

  // 🔵 Table
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
    backgroundColor: '#f9f9f9',
  },
  headerCell: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },

  table: { paddingHorizontal: 20 },
  tableRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  tableCell: {
    fontSize: 13,
    color: '#333',
    flex: 1,
    textAlign: 'center',
  },

  // 🔵 Empty state
  emptyText: {
    textAlign: 'center',
    marginTop: 40,
    fontSize: 14,
    color: '#666',
  },
});
