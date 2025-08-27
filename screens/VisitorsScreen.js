import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import DateTimePicker from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { db } from '../config/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export default function VisitorsScreen() {
  const [visitorName, setVisitorName] = useState('');
  const [document, setDocument] = useState('');
  const [apartment, setApartment] = useState('');
  const [visitDate, setVisitDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!visitorName || !document || !apartment) {
      Alert.alert('Erro', 'Por favor, preencha todos os campos obrigatórios');
      return;
    }

    setLoading(true);
    try {
      await addDoc(collection(db, 'visitors'), {
        visitorName,
        document,
        apartment,
        visitDate: visitDate.toISOString(),
        status: 'pending',
        createdAt: serverTimestamp(),
        registeredBy: 'user-id', // Substituir pelo ID do usuário
        registeredByName: 'Nome do Usuário', // Substituir pelo nome do usuário
      });

      Alert.alert('Sucesso', 'Visitante registrado com sucesso!');
      setVisitorName('');
      setDocument('');
      setApartment('');
      setVisitDate(new Date());
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível registrar o visitante');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Controle de Visitantes</Text>

      <TextInput
        style={styles.input}
        placeholder="Nome do Visitante *"
        value={visitorName}
        onChangeText={setVisitorName}
      />

      <TextInput
        style={styles.input}
        placeholder="Documento (RG/CPF) *"
        value={document}
        onChangeText={setDocument}
        keyboardType="numeric"
      />

      <TextInput
        style={styles.input}
        placeholder="Apartamento *"
        value={apartment}
        onChangeText={setApartment}
        keyboardType="numeric"
      />

      <Text style={styles.sectionTitle}>Data da Visita</Text>
      <TouchableOpacity 
        style={styles.dateButton}
        onPress={() => setShowDatePicker(true)}
      >
        <Ionicons name="calendar" size={20} color="#666" />
        <Text style={styles.dateText}>
          {visitDate.toLocaleDateString('pt-BR')}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.submitButton} 
        onPress={handleRegister}
        disabled={loading}
      >
        <Text style={styles.submitButtonText}>
          {loading ? 'Registrando...' : 'Registrar Visitante'}
        </Text>
      </TouchableOpacity>

      <View style={styles.infoBox}>
        <Ionicons name="information-circle" size={24} color="#2f95dc" />
        <Text style={styles.infoText}>
          Todos os visitantes serão registrados no sistema de segurança do condomínio.
          Os moradores serão notificados sobre a visita.
        </Text>
      </View>

      {showDatePicker && (
        <DateTimePicker
          value={visitDate}
          mode="date"
          display="default"
          onChange={(event, selectedDate) => {
            setShowDatePicker(false);
            if (selectedDate) setVisitDate(selectedDate);
          }}
        />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  dateText: {
    marginLeft: 10,
    color: '#666',
  },
  submitButton: {
    backgroundColor: '#4CAF50',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 20,
  },
  submitButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  infoBox: {
    flexDirection: 'row',
    backgroundColor: '#e3f2fd',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  infoText: {
    marginLeft: 10,
    color: '#1976d2',
    flex: 1,
  },
});