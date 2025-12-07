import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import { teamsAPI } from '../../api/football';
import styles from './index.module.scss';

interface Player {
  id: string;
  name: string;
  jersey_number?: number;
  position?: string;
  height?: number;
  weight?: number;
  date_of_birth?: string;
}

interface Team {
  id: string;
  name: string;
  university_name?: string;
  logo_url?: string;
  players: Player[];
}

const TeamDetailPage: React.FC = () => {
  const [team, setTeam] = useState<Team | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [teamId, setTeamId] = useState('');

  useEffect(() => {
    const router = Taro.getCurrentInstance().router;
    const id = router?.params?.id || '';
    setTeamId(id);
    if (id) {
      loadTeam(id);
    }
  }, []);

  const loadTeam = async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      const data = await teamsAPI.get(id);
      setTeam(data);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      console.error('Error loading team:', errMsg);
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const getPositionLabel = (position?: string) => {
    const positionMap: Record<string, string> = {
      goalkeeper: '门将',
      defender: '后卫',
      midfielder: '中场',
      forward: '前锋',
    };
    return position ? positionMap[position] || position : '未知';
  };

  if (loading) {
    return (
      <View className={styles.container}>
        <Text className={styles.loadingText}>加载中...</Text>
      </View>
    );
  }

  if (error || !team) {
    return (
      <View className={styles.container}>
        <View className={styles.errorContainer}>
          <Text className={styles.errorTitle}>加载失败</Text>
          <Text className={styles.errorText}>{error || '球队信息不存在'}</Text>
        </View>
      </View>
    );
  }

  const players = team.players || [];

  return (
    <View className={styles.container}>
      <ScrollView scrollY className={styles.scrollContent}>
        {/* Team Header */}
        <View className={styles.header}>
          <View className={styles.logoContainer}>
            {team.logo_url ? (
              <Image
                src={team.logo_url}
                alt={team.name}
                className={styles.logo}
                mode="aspectFit"
              />
            ) : (
              <View className={styles.placeholder}>
                <Text className={styles.placeholderText}>无</Text>
              </View>
            )}
          </View>

          <View className={styles.info}>
            <Text className={styles.teamName}>{team.name}</Text>
            {team.university_name && <Text className={styles.university}>{team.university_name}</Text>}
            <Text className={styles.playerCount}>球员数: {players.length}</Text>
          </View>
        </View>

        {/* Players Section */}
        {players.length > 0 && (
          <View className={styles.section}>
            <Text className={styles.sectionTitle}>球员名单</Text>
            <View className={styles.playersList}>
              {players.map(player => (
                <View key={player.id} className={styles.playerCard}>
                  <View className={styles.playerHeader}>
                    {player.jersey_number && (
                      <View className={styles.jerseyNumber}>
                        <Text className={styles.jerseyText}>{player.jersey_number}</Text>
                      </View>
                    )}
                    <View className={styles.playerNameSection}>
                      <Text className={styles.playerName}>{player.name}</Text>
                      {player.position && (
                        <Text className={styles.position}>{getPositionLabel(player.position)}</Text>
                      )}
                    </View>
                  </View>

                  {(player.height || player.weight || player.date_of_birth) && (
                    <View className={styles.playerStats}>
                      {player.height && <Text className={styles.stat}>身高: {player.height}cm</Text>}
                      {player.weight && <Text className={styles.stat}>体重: {player.weight}kg</Text>}
                      {player.date_of_birth && (
                        <Text className={styles.stat}>
                          出生: {new Date(player.date_of_birth).toLocaleDateString('zh-CN')}
                        </Text>
                      )}
                    </View>
                  )}
                </View>
              ))}
            </View>
          </View>
        )}

        {players.length === 0 && (
          <View className={styles.emptySection}>
            <Text className={styles.emptyText}>暂无球员信息</Text>
          </View>
        )}

        <View className={styles.footer} />
      </ScrollView>
    </View>
  );
};

export default TeamDetailPage;
