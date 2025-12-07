import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Button, Picker } from '@tarojs/components';
import TeamCard from '../../components/TeamCard';
import { teamsAPI, tournamentsAPI } from '../../api/football';
import styles from './index.module.scss';

interface Team {
  id: string;
  name: string;
  university_name?: string;
  logo_url?: string;
  players?: any[];
  tournament_id: string;
}

interface Tournament {
  id: string;
  name: string;
  season: string;
}

const TeamsPage: React.FC = () => {
  const [teams, setTeams] = useState<Team[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [selectedTournamentId, setSelectedTournamentId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [teamsData, tournamentsData] = await Promise.all([
        teamsAPI.list(),
        tournamentsAPI.list(),
      ]);

      setTeams(teamsData);
      setTournaments(tournamentsData);
      if (tournamentsData.length > 0) {
        setSelectedTournamentId(tournamentsData[0].id);
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      console.error('Error loading data:', errMsg);
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredTeams = () => {
    if (!selectedTournamentId) {
      return teams;
    }
    return teams.filter(t => t.tournament_id === selectedTournamentId);
  };

  if (loading) {
    return (
      <View className={styles.container}>
        <Text className={styles.loadingText}>加载中...</Text>
      </View>
    );
  }

  const filteredTeams = getFilteredTeams();

  return (
    <View className={styles.container}>
      {/* Filter */}
      <View className={styles.header}>
        <Text className={styles.headerLabel}>赛事：</Text>
        <Picker
          value={selectedTournamentId ? tournaments.findIndex(t => t.id === selectedTournamentId) : 0}
          onChange={(e) => {
            const index = e.detail.value;
            if (index >= 0 && index < tournaments.length) {
              setSelectedTournamentId(tournaments[index].id);
            }
          }}
          range={tournaments.map(t => t.name)}
        >
          <View className={styles.pickerButton}>
            <Text className={styles.pickerText}>
              {selectedTournamentId ? tournaments.find(t => t.id === selectedTournamentId)?.name : '选择赛事'}
            </Text>
          </View>
        </Picker>
      </View>

      {error && (
        <View className={styles.errorContainer}>
          <Text className={styles.errorText}>{error}</Text>
        </View>
      )}

      {/* Teams List */}
      <ScrollView scrollY className={styles.scrollContent}>
        {filteredTeams.length > 0 ? (
          <View className={styles.teamsList}>
            {filteredTeams.map(team => (
              <TeamCard
                key={team.id}
                id={team.id}
                name={team.name}
                universityName={team.university_name}
                logoUrl={team.logo_url}
                playerCount={team.players?.length || 0}
              />
            ))}
          </View>
        ) : (
          <View className={styles.emptyContainer}>
            <Text className={styles.emptyText}>暂无球队数据</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default TeamsPage;
