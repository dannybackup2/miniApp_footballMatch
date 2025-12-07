import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Picker } from '@tarojs/components';
import StandingsTable from '../../components/StandingsTable';
import { standingsAPI, tournamentsAPI } from '../../api/football';
import styles from './index.module.scss';

interface Standing {
  id: string;
  rank: number;
  team_name: string;
  matches_played: number;
  wins: number;
  draws: number;
  losses: number;
  goals_for: number;
  goals_against: number;
  points: number;
}

interface Tournament {
  id: string;
  name: string;
  season: string;
}

const StandingsPage: React.FC = () => {
  const [standings, setStandings] = useState<Standing[]>([]);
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

      const tournamentsData = await tournamentsAPI.list();
      setTournaments(tournamentsData);

      if (tournamentsData.length > 0) {
        const firstId = tournamentsData[0].id;
        setSelectedTournamentId(firstId);
        loadStandings(firstId);
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      console.error('Error loading data:', errMsg);
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const loadStandings = async (tournamentId: string) => {
    try {
      const standingsData = await standingsAPI.getTournamentStandings(tournamentId);
      const standingsWithRank = standingsData.map((s: any, index: number) => ({
        ...s,
        rank: index + 1,
      }));
      setStandings(standingsWithRank);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      console.error('Error loading standings:', errMsg);
      setError(errMsg);
    }
  };

  const handleTournamentChange = (index: number) => {
    if (index >= 0 && index < tournaments.length) {
      const tournamentId = tournaments[index].id;
      setSelectedTournamentId(tournamentId);
      loadStandings(tournamentId);
    }
  };

  const getTableData = () => {
    return standings.map(s => ({
      id: s.id,
      rank: s.rank,
      teamName: s.team_name,
      matchesPlayed: s.matches_played,
      wins: s.wins,
      draws: s.draws,
      losses: s.losses,
      goalsFor: s.goals_for,
      goalsAgainst: s.goals_against,
      points: s.points,
    }));
  };

  if (loading) {
    return (
      <View className={styles.container}>
        <Text className={styles.loadingText}>加载中...</Text>
      </View>
    );
  }

  return (
    <View className={styles.container}>
      {/* Tournament Selector */}
      <View className={styles.header}>
        <Text className={styles.headerLabel}>赛事排名：</Text>
        <Picker
          value={selectedTournamentId ? tournaments.findIndex(t => t.id === selectedTournamentId) : 0}
          onChange={(e) => handleTournamentChange(e.detail.value)}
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

      {/* Standings Table */}
      <ScrollView scrollY className={styles.scrollContent}>
        <View className={styles.tableContainer}>
          <StandingsTable standings={getTableData()} loading={loading} />
        </View>
      </ScrollView>
    </View>
  );
};

export default StandingsPage;
