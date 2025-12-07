import React from 'react';
import { View, Text } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';

interface MatchCardProps {
  id: string;
  homeTeamName: string;
  awayTeamName: string;
  homeScore: number;
  awayScore: number;
  matchDate: string;
  matchTime?: string;
  status: string;
  venue?: string;
}

const MatchCard: React.FC<MatchCardProps> = ({
  id,
  homeTeamName,
  awayTeamName,
  homeScore,
  awayScore,
  matchDate,
  matchTime,
  status,
  venue,
}) => {
  const handleMatchClick = () => {
    Taro.navigateTo({
      url: `/pages/match-detail/index?id=${id}`,
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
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

  return (
    <View className={styles.matchCard} onClick={handleMatchClick}>
      <View className={styles.dateSection}>
        <Text className={styles.date}>{formatDate(matchDate)}</Text>
        {matchTime && <Text className={styles.time}>{matchTime}</Text>}
      </View>

      <View className={styles.matchContent}>
        <View className={styles.teamSection}>
          <Text className={styles.teamName}>{homeTeamName}</Text>
        </View>

        <View className={styles.scoreSection}>
          <Text className={styles.score}>{homeScore}</Text>
          <Text className={styles.scoreSeparator}>-</Text>
          <Text className={styles.score}>{awayScore}</Text>
          <View className={`${styles.status} ${getStatusClass(status)}`}>
            <Text className={styles.statusText}>{getStatusText(status)}</Text>
          </View>
        </View>

        <View className={styles.teamSection}>
          <Text className={styles.teamName}>{awayTeamName}</Text>
        </View>
      </View>

      {venue && <Text className={styles.venue}>{venue}</Text>}
    </View>
  );
};

export default MatchCard;
