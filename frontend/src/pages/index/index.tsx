import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Button } from '@tarojs/components';
import Taro from '@tarojs/taro';
import MatchCard from '../../components/MatchCard';
import { matchesAPI, tournamentsAPI } from '../../api/football';
import styles from './index.module.scss';

interface Tournament {
  id: string;
  name: string;
  season: string;
  status: string;
}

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
}

const IndexPage: React.FC = () => {
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [tournamentsData, matchesData] = await Promise.all([
        tournamentsAPI.list(),
        matchesAPI.list(),
      ]);

      setTournaments(tournamentsData);
      setMatches(matchesData);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      console.error('Error loading data:', errMsg);
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const getUpcomingMatches = () => {
    return matches
      .filter(m => m.status === 'scheduled' || m.status === 'playing')
      .sort((a, b) => new Date(a.match_date).getTime() - new Date(b.match_date).getTime())
      .slice(0, 5);
  };

  const getCurrentTournament = () => {
    return tournaments.find(t => t.status === 'ongoing') || tournaments[0];
  };

  if (loading) {
    return (
      <View className={styles.container}>
        <Text className={styles.loadingText}>加载中...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View className={styles.container}>
        <View className={styles.errorContainer}>
          <Text className={styles.errorTitle}>加载失败</Text>
          <Text className={styles.errorText}>{error}</Text>
          <Button className={styles.retryButton} onClick={loadData}>
            重试
          </Button>
        </View>
      </View>
    );
  }

  const currentTournament = getCurrentTournament();
  const upcomingMatches = getUpcomingMatches();

  return (
    <View className={styles.container}>
      <ScrollView scrollY className={styles.scrollContent}>
        {/* Tournament Info */}
        {currentTournament && (
          <View className={styles.tournamentSection}>
            <Text className={styles.tournamentName}>{currentTournament.name}</Text>
            <Text className={styles.season}>{currentTournament.season}赛季</Text>
          </View>
        )}

        {/* Upcoming Matches */}
        {upcomingMatches.length > 0 && (
          <View className={styles.section}>
            <View className={styles.sectionHeader}>
              <Text className={styles.sectionTitle}>即将进行的比赛</Text>
            </View>
            <View className={styles.matchList}>
              {upcomingMatches.map(match => (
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
          </View>
        )}

        {/* Quick Links */}
        <View className={styles.quickLinksSection}>
          <Text className={styles.sectionTitle}>快速导航</Text>
          <View className={styles.quickLinks}>
            <View
              className={styles.quickLink}
              onClick={() => Taro.switchTab({ url: '/pages/schedule/index' })}
            >
              <Text className={styles.quickLinkIcon}>📅</Text>
              <Text className={styles.quickLinkText}>赛程</Text>
            </View>
            <View
              className={styles.quickLink}
              onClick={() => Taro.switchTab({ url: '/pages/standings/index' })}
            >
              <Text className={styles.quickLinkIcon}>📊</Text>
              <Text className={styles.quickLinkText}>排名</Text>
            </View>
            <View
              className={styles.quickLink}
              onClick={() => Taro.switchTab({ url: '/pages/teams/index' })}
            >
              <Text className={styles.quickLinkIcon}>⚽</Text>
              <Text className={styles.quickLinkText}>球队</Text>
            </View>
            <View
              className={styles.quickLink}
              onClick={() => Taro.navigateTo({ url: '/pages/admin/index' })}
            >
              <Text className={styles.quickLinkIcon}>🔧</Text>
              <Text className={styles.quickLinkText}>管理</Text>
            </View>
          </View>
        </View>

        {/* Stats Section */}
        {tournaments.length > 0 && matches.length > 0 && (
          <View className={styles.statsSection}>
            <View className={styles.statCard}>
              <Text className={styles.statNumber}>{tournaments.length}</Text>
              <Text className={styles.statLabel}>赛事</Text>
            </View>
            <View className={styles.statCard}>
              <Text className={styles.statNumber}>{matches.length}</Text>
              <Text className={styles.statLabel}>比赛</Text>
            </View>
            <View className={styles.statCard}>
              <Text className={styles.statNumber}>{matches.filter(m => m.status === 'finished').length}</Text>
              <Text className={styles.statLabel}>已完成</Text>
            </View>
          </View>
        )}

        <View className={styles.footer}>
          <Text className={styles.footerText}>
            © {new Date().getFullYear()} 足球赛事管理系统
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

export default IndexPage;
