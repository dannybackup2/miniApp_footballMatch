import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { matchesAPI } from '../../api/football';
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
  goals: any[];
  cards: any[];
}

const MatchDetailPage: React.FC = () => {
  const [match, setMatch] = useState<Match | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [matchId, setMatchId] = useState('');

  useEffect(() => {
    const router = Taro.getCurrentInstance().router;
    const id = router?.params?.id || '';
    setMatchId(id);
    if (id) {
      loadMatch(id);
    }
  }, []);

  const loadMatch = async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      const data = await matchesAPI.get(id);
      setMatch(data);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      console.error('Error loading match:', errMsg);
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  };

  const getStatusText = (status: string) => {
    const statusMap: Record<string, string> = {
      scheduled: '未开始',
      playing: '进行中',
      finished: '已结束',
    };
    return statusMap[status] || status;
  };

  const getStatusClass = (status: string) => {
    const classMap: Record<string, string> = {
      scheduled: styles.statusScheduled,
      playing: styles.statusPlaying,
      finished: styles.statusFinished,
    };
    return classMap[status] || '';
  };

  if (loading) {
    return (
      <View className={styles.container}>
        <Text className={styles.loadingText}>加载中...</Text>
      </View>
    );
  }

  if (error || !match) {
    return (
      <View className={styles.container}>
        <View className={styles.errorContainer}>
          <Text className={styles.errorTitle}>加载失败</Text>
          <Text className={styles.errorText}>{error || '比赛信息不存在'}</Text>
        </View>
      </View>
    );
  }

  return (
    <View className={styles.container}>
      <ScrollView scrollY className={styles.scrollContent}>
        {/* Match Header */}
        <View className={styles.header}>
          <View className={styles.dateSection}>
            <Text className={styles.date}>{formatDate(match.match_date)}</Text>
            {match.match_time && <Text className={styles.time}>{match.match_time}</Text>}
          </View>
          <View className={`${styles.status} ${getStatusClass(match.status)}`}>
            <Text className={styles.statusText}>{getStatusText(match.status)}</Text>
          </View>
        </View>

        {/* Match Score */}
        <View className={styles.scoreSection}>
          <View className={styles.team}>
            <Text className={styles.teamName}>{match.home_team_name}</Text>
          </View>

          <View className={styles.scoreDisplay}>
            <Text className={styles.score}>{match.home_score}</Text>
            <Text className={styles.scoreSeparator}>-</Text>
            <Text className={styles.score}>{match.away_score}</Text>
          </View>

          <View className={styles.team}>
            <Text className={styles.teamName}>{match.away_team_name}</Text>
          </View>
        </View>

        {/* Venue */}
        {match.venue && (
          <View className={styles.venueSection}>
            <Text className={styles.venueLabel}>场地</Text>
            <Text className={styles.venueText}>{match.venue}</Text>
          </View>
        )}

        {/* Goals */}
        {match.goals && match.goals.length > 0 && (
          <View className={styles.section}>
            <Text className={styles.sectionTitle}>进球</Text>
            <View className={styles.goalsList}>
              {match.goals.map(goal => (
                <View key={goal.id} className={styles.goalItem}>
                  <Text className={styles.minute}>{goal.minute}'</Text>
                  <Text className={styles.playerName}>{goal.player_name}</Text>
                  {goal.is_own_goal === 1 && <Text className={styles.ownGoal}>乌龙球</Text>}
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Cards */}
        {match.cards && match.cards.length > 0 && (
          <View className={styles.section}>
            <Text className={styles.sectionTitle}>黄红牌</Text>
            <View className={styles.cardsList}>
              {match.cards.map(card => (
                <View key={card.id} className={styles.cardItem}>
                  <View
                    className={`${styles.card} ${card.card_type === 'red' ? styles.redCard : styles.yellowCard}`}
                  />
                  <View className={styles.cardInfo}>
                    <Text className={styles.minute}>{card.minute}'</Text>
                    <Text className={styles.playerName}>{card.player_name}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        <View className={styles.footer} />
      </ScrollView>
    </View>
  );
};

export default MatchDetailPage;
