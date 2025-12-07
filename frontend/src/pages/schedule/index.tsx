import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Button, Picker } from '@tarojs/components';
import MatchCard from '../../components/MatchCard';
import { matchesAPI, tournamentsAPI } from '../../api/football';
import styles from './index.module.scss';

interface Match {
  id: string;
  home_team_name: string;
  away_team_name: string;
  home_score: number;
  away_score: number;
  match_date: string;
  match_time: string;
  status: string;
  venue?: string;
  tournament_id: string;
}

interface Tournament {
  id: string;
  name: string;
  season: string;
}

const SchedulePage: React.FC = () => {
  const [matches, setMatches] = useState<Match[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [selectedTournamentId, setSelectedTournamentId] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const statuses = ['scheduled', 'playing', 'finished'];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [matchesData, tournamentsData] = await Promise.all([
        matchesAPI.list(),
        tournamentsAPI.list(),
      ]);

      setMatches(matchesData);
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

  const getFilteredMatches = () => {
    let filtered = matches;

    if (selectedTournamentId) {
      filtered = filtered.filter(m => m.tournament_id === selectedTournamentId);
    }

    if (selectedStatus) {
      filtered = filtered.filter(m => m.status === selectedStatus);
    }

    return filtered.sort((a, b) => new Date(b.match_date).getTime() - new Date(a.match_date).getTime());
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      scheduled: '未开始',
      playing: '进行中',
      finished: '已结束',
    };
    return labels[status] || status;
  };

  if (loading) {
    return (
      <View className={styles.container}>
        <Text className={styles.loadingText}>加载中...</Text>
      </View>
    );
  }

  const filteredMatches = getFilteredMatches();

  return (
    <View className={styles.container}>
      {/* Filters */}
      <View className={styles.filters}>
        <View className={styles.filterGroup}>
          <Text className={styles.filterLabel}>赛事：</Text>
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

        <View className={styles.filterGroup}>
          <Text className={styles.filterLabel}>状态：</Text>
          <Picker
            value={selectedStatus ? statuses.indexOf(selectedStatus) : 0}
            onChange={(e) => {
              const index = e.detail.value;
              setSelectedStatus(statuses[index] || '');
            }}
            range={['全部', ...statuses.map(getStatusLabel)]}
          >
            <View className={styles.pickerButton}>
              <Text className={styles.pickerText}>
                {selectedStatus ? getStatusLabel(selectedStatus) : '全部'}
              </Text>
            </View>
          </Picker>
        </View>

        {error && <Text className={styles.errorText}>{error}</Text>}
      </View>

      {/* Matches List */}
      <ScrollView scrollY className={styles.scrollContent}>
        {filteredMatches.length > 0 ? (
          <View className={styles.matchesList}>
            {filteredMatches.map(match => (
              <MatchCard
                key={match.id}
                id={match.id}
                homeTeamName={match.home_team_name}
                awayTeamName={match.away_team_name}
                homeScore={match.home_score}
                awayScore={match.away_score}
                matchDate={match.match_date}
                matchTime={match.match_time}
                status={match.status}
                venue={match.venue}
              />
            ))}
          </View>
        ) : (
          <View className={styles.emptyContainer}>
            <Text className={styles.emptyText}>暂无比赛数据</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default SchedulePage;
