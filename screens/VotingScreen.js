import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { db } from '../config/firebase';
import { collection, getDocs, doc, setDoc, getDoc } from 'firebase/firestore';

export default function VotingScreen() {
  const [votings, setVotings] = useState([]);
  const [selectedVote, setSelectedVote] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadVotings();
  }, []);

  const loadVotings = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'votings'));
      const votingsData = [];
      
      querySnapshot.forEach((doc) => {
        votingsData.push({ id: doc.id, ...doc.data() });
      });
      
      setVotings(votingsData);
    } catch (error) {
      console.error('Erro ao carregar votações:', error);
    }
  };

  const hasUserVoted = async (votingId) => {
    // Verificar se o usuário já votou nesta pauta
    // Substituir 'user-id' pelo ID real do usuário
    const voteRef = doc(db, 'votes', `${votingId}_user-id`);
    const voteDoc = await getDoc(voteRef);
    return voteDoc.exists();
  };

  const handleVote = async (votingId, option) => {
    setLoading(true);
    try {
      // Verificar se já votou
      const alreadyVoted = await hasUserVoted(votingId);
      if (alreadyVoted) {
        Alert.alert('Atenção', 'Você já votou nesta pauta!');
        return;
      }

      // Registrar o voto
      const voteRef = doc(db, 'votes', `${votingId}_user-id`);
      await setDoc(voteRef, {
        votingId,
        option,
        userId: 'user-id', // Substituir pelo ID do usuário
        userName: 'Nome do Usuário', // Substituir pelo nome do usuário
        votedAt: new Date(),
      });

      Alert.alert('Sucesso', 'Seu voto foi registrado!');
      setSelectedVote(null);
      loadVotings(); // Recarregar as votações para atualizar contagens
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível registrar seu voto');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getVoteCount = async (votingId, option) => {
    // Esta função precisaria ser implementada no backend
    // para contar os votos de forma eficiente
    return Math.floor(Math.random() * 10); // Exemplo temporário
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Votações de Assembleia</Text>

      {votings.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="checkmark-circle-outline" size={64} color="#ccc" />
          <Text style={styles.emptyText}>Nenhuma votação disponível no momento</Text>
        </View>
      ) : (
        votings.map((voting) => (
          <View key={voting.id} style={styles.votingCard}>
            <Text style={styles.votingTitle}>{voting.title}</Text>
            <Text style={styles.votingDescription}>{voting.description}</Text>
            
            {voting.options.map((option, index) => (
              <TouchableOpacity
                key={index}
                style={[
                  styles.optionButton,
                  selectedVote === `${voting.id}-${index}` && styles.selectedOption
                ]}
                onPress={() => setSelectedVote(`${voting.id}-${index}`)}
                disabled={loading}
              >
                <Text style={styles.optionText}>{option}</Text>
                <Text style={styles.voteCount}>
                  {voting.voteCounts ? voting.voteCounts[index] || 0 : 0} votos
                </Text>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={[
                styles.voteButton,
                (!selectedVote || !selectedVote.startsWith(voting.id)) && styles.disabledButton
              ]}
              onPress={() => {
                if (selectedVote && selectedVote.startsWith(voting.id)) {
                  const optionIndex = parseInt(selectedVote.split('-')[1]);
                  handleVote(voting.id, optionIndex);
                }
              }}
              disabled={!selectedVote || !selectedVote.startsWith(voting.id) || loading}
            >
              <Text style={styles.voteButtonText}>
                {loading ? 'Processando...' : 'Confirmar Voto'}
              </Text>
            </TouchableOpacity>
          </View>
        ))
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
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyText: {
    marginTop: 10,
    color: '#666',
    textAlign: 'center',
  },
  votingCard: {
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  votingTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  votingDescription: {
    color: '#666',
    marginBottom: 15,
  },
  optionButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#eee',
  },
  selectedOption: {
    backgroundColor: '#e3f2fd',
    borderColor: '#2f95dc',
  },
  optionText: {
    flex: 1,
  },
  voteCount: {
    color: '#666',
    fontSize: 12,
  },
  voteButton: {
    backgroundColor: '#4CAF50',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  disabledButton: {
    backgroundColor: '#ccc',
  },
  voteButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});