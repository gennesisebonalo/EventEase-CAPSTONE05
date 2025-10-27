import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '@/constants/axios';
import { useTheme } from '../assets/components/theme-provider';

export default function RFIDTap() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { colors } = useTheme();
  const [user, setUser] = useState(null);
  const [eventId, setEventId] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [eventInfo, setEventInfo] = useState(null);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const userJson = await AsyncStorage.getItem('user');
      const userData = userJson ? JSON.parse(userJson) : null;
      setUser(userData);
      
      // Get event ID from params or AsyncStorage
      const eventIdFromParams = params.eventId;
      if (eventIdFromParams) {
        setEventId(eventIdFromParams);
        await loadEventInfo(eventIdFromParams);
      } else {
        // Try to get from AsyncStorage if not in params
        const storedEventId = await AsyncStorage.getItem('currentEventId');
        if (storedEventId) {
          setEventId(storedEventId);
          await loadEventInfo(storedEventId);
        }
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const loadEventInfo = async (eventId) => {
    try {
      const response = await api.get('/api/events', {
        params: { user_id: user?.id }
      });
      
      if (response.data.success) {
        const event = response.data.data.find(e => e.id == eventId);
        if (event) {
          setEventInfo(event);
        }
      }
    } catch (error) {
      console.error('Error loading event info:', error);
    }
  };

  const simulateRFIDTap = async () => {
    if (!user || !eventId) {
      Alert.alert('Error', 'Missing user or event information');
      return;
    }

    setIsProcessing(true);
    
    try {
      // Simulate RFID scanning delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Call the API to complete RFID tapping
      const response = await api.post('/api/attendance/rfid-complete', {
        user_id: user.id,
        event_id: eventId
      });

      if (response.data.success) {
        Alert.alert(
          'Success!', 
          'You have been successfully checked in to the event!',
          [
            {
              text: 'OK',
              onPress: () => {
                // Clear stored event ID
                AsyncStorage.removeItem('currentEventId');
                router.push('/(tabs)/');
              }
            }
          ]
        );
      } else {
        Alert.alert('Error', response.data.message || 'Failed to check in');
      }
    } catch (error) {
      console.error('RFID tap error:', error);
      Alert.alert(
        'Error', 
        error.response?.data?.message || 'Failed to complete RFID tapping'
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.card }]}>
      <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
        <Text style={[styles.backArrow, { color: colors.primary }]}>{'<' } </Text>
        <Text style={[styles.backText, { color: colors.primary }]}>Back</Text>
      </TouchableOpacity>
      <Text style={[styles.title, { color: colors.text }]}>RFID Tapping</Text>
      <Text style={[styles.subtitle, { color: colors.text, opacity: 0.7 }]}>Please tap your RFID card to check in.</Text>
      
      {/* Event Time Information */}
      {eventInfo && (
        <View style={[styles.eventInfoBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.eventInfoTitle, { color: colors.text }]}>Event Information</Text>
          <Text style={[styles.eventInfoText, { color: colors.text }]}>Event: {eventInfo.title}</Text>
          <Text style={[styles.eventInfoText, { color: colors.text }]}>Venue: {eventInfo.location}</Text>
          <Text style={[styles.eventInfoText, { color: colors.text }]}>
            Time: {new Date(eventInfo.start_time).toLocaleString('en-US', {
              weekday: 'short',
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })} - {new Date(eventInfo.end_time).toLocaleString('en-US', {
              hour: '2-digit',
              minute: '2-digit'
            })}
          </Text>
        </View>
      )}
      
      <View style={[styles.placeholderBox, { backgroundColor: colors.surface, borderColor: colors.primary }]}>
        <Text style={[styles.placeholderText, { color: colors.primary }]}>
          {isProcessing ? 'Processing RFID scan...' : 'Tap your RFID card on the reader'}
        </Text>
        
        <TouchableOpacity 
          style={[styles.tapButton, { backgroundColor: colors.primary }, isProcessing && styles.tapButtonDisabled]}
          onPress={simulateRFIDTap}
          disabled={isProcessing}
        >
          <Text style={[styles.tapButtonText, isProcessing && styles.tapButtonTextDisabled]}>
            {isProcessing ? 'Scanning...' : 'Simulate RFID Tap'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  backArrow: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  backText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 8,
    marginTop: 32,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 24,
  },
  placeholderBox: {
    marginTop: 32,
    padding: 24,
    borderWidth: 1,
    borderRadius: 12,
  },
  placeholderText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  tapButton: {
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
    marginTop: 10,
  },
  tapButtonDisabled: {
    backgroundColor: '#ccc',
  },
  tapButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  tapButtonTextDisabled: {
    color: '#666',
  },
  eventInfoBox: {
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  eventInfoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  eventInfoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
}); 