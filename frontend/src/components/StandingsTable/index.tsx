import React from 'react';
import { View, Text, ScrollView } from '@tarojs/components';
import styles from './index.module.scss';

interface Standing {
  id: string;
  rank: number;
  teamName: string;
  matchesPlayed: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
}

interface StandingsTableProps {
  standings: Standing[];
  loading?: boolean;
}

const StandingsTable: React.FC<StandingsTableProps> = ({ standings, loading = false }) => {
  if (loading) {
    return (
      <View className={styles.container}>
        <Text className={styles.loadingText}>加载中...</Text>
      </View>
    );
  }

  if (!standings || standings.length === 0) {
    return (
      <View className={styles.container}>
        <Text className={styles.emptyText}>暂无数据</Text>
      </View>
    );
  }

  return (
    <View className={styles.container}>
      <ScrollView scrollX className={styles.tableWrapper}>
        <View className={styles.table}>
          <View className={styles.header}>
            <View className={`${styles.cell} ${styles.rankCell}`}>
              <Text className={styles.headerText}>排名</Text>
            </View>
            <View className={`${styles.cell} ${styles.nameCell}`}>
              <Text className={styles.headerText}>球队</Text>
            </View>
            <View className={`${styles.cell} ${styles.numberCell}`}>
              <Text className={styles.headerText}>场</Text>
            </View>
            <View className={`${styles.cell} ${styles.numberCell}`}>
              <Text className={styles.headerText}>胜</Text>
            </View>
            <View className={`${styles.cell} ${styles.numberCell}`}>
              <Text className={styles.headerText}>平</Text>
            </View>
            <View className={`${styles.cell} ${styles.numberCell}`}>
              <Text className={styles.headerText}>负</Text>
            </View>
            <View className={`${styles.cell} ${styles.numberCell}`}>
              <Text className={styles.headerText}>进</Text>
            </View>
            <View className={`${styles.cell} ${styles.numberCell}`}>
              <Text className={styles.headerText}>失</Text>
            </View>
            <View className={`${styles.cell} ${styles.pointCell}`}>
              <Text className={styles.headerText}>积分</Text>
            </View>
          </View>

          {standings.map((standing, index) => (
            <View key={standing.id} className={styles.row}>
              <View className={`${styles.cell} ${styles.rankCell}`}>
                <Text className={styles.rankText}>{standing.rank || index + 1}</Text>
              </View>
              <View className={`${styles.cell} ${styles.nameCell}`}>
                <Text className={styles.nameText}>{standing.teamName}</Text>
              </View>
              <View className={`${styles.cell} ${styles.numberCell}`}>
                <Text className={styles.cellText}>{standing.matchesPlayed}</Text>
              </View>
              <View className={`${styles.cell} ${styles.numberCell}`}>
                <Text className={styles.cellText}>{standing.wins}</Text>
              </View>
              <View className={`${styles.cell} ${styles.numberCell}`}>
                <Text className={styles.cellText}>{standing.draws}</Text>
              </View>
              <View className={`${styles.cell} ${styles.numberCell}`}>
                <Text className={styles.cellText}>{standing.losses}</Text>
              </View>
              <View className={`${styles.cell} ${styles.numberCell}`}>
                <Text className={styles.cellText}>{standing.goalsFor}</Text>
              </View>
              <View className={`${styles.cell} ${styles.numberCell}`}>
                <Text className={styles.cellText}>{standing.goalsAgainst}</Text>
              </View>
              <View className={`${styles.cell} ${styles.pointCell}`}>
                <Text className={`${styles.cellText} ${styles.pointText}`}>{standing.points}</Text>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

export default StandingsTable;
