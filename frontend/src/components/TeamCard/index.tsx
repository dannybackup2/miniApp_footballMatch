import React from 'react';
import { View, Text, Image } from '@tarojs/components';
import Taro from '@tarojs/taro';
import styles from './index.module.scss';

interface TeamCardProps {
  id: string;
  name: string;
  universityName?: string;
  logoUrl?: string;
  playerCount?: number;
}

const TeamCard: React.FC<TeamCardProps> = ({
  id,
  name,
  universityName,
  logoUrl,
  playerCount = 0,
}) => {
  const handleTeamClick = () => {
    Taro.navigateTo({
      url: `/pages/team-detail/index?id=${id}`,
    });
  };

  return (
    <View className={styles.teamCard} onClick={handleTeamClick}>
      <View className={styles.logoContainer}>
        {logoUrl ? (
          <Image
            src={logoUrl}
            alt={name}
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
        <Text className={styles.teamName}>{name}</Text>
        {universityName && <Text className={styles.university}>{universityName}</Text>}
        {playerCount > 0 && <Text className={styles.players}>球员数: {playerCount}</Text>}
      </View>

      <View className={styles.arrow}>
        <Text className={styles.arrowText}>›</Text>
      </View>
    </View>
  );
};

export default TeamCard;
