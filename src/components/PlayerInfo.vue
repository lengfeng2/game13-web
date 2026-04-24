<template>
  <div class="player-info" :class="infoClasses">
    <div class="player-avatar">
      <span class="wind-icon">{{ windChar }}</span>
    </div>
    <div class="player-details">
      <div class="player-name">{{ playerName }}</div>
      <div class="player-score" :class="scoreClass">
        {{ formattedScore }}
      </div>
    </div>
    <div class="player-status" v-if="showStatus">
      <span class="status-bank" v-if="isBanker">庄家</span>
      <span class="status-hu" v-else-if="isHu">胡牌</span>
      <span class="status-ting" v-else-if="isTing">听牌</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Wind } from '../types/mahjong';

const props = defineProps<{
  playerName: string;
  wind: Wind;
  score: number;
  isBanker?: boolean;
  isHu?: boolean;
  isTing?: boolean;
  isCurrentPlayer?: boolean;
  position?: 'bottom' | 'left' | 'top' | 'right';
}>();

const infoClasses = computed(() => ({
  [`position-${props.position || 'bottom'}`]: true,
  'current-player': props.isCurrentPlayer,
  'is-hu': props.isHu
}));

const windChar = computed(() => {
  switch (props.wind) {
    case Wind.EAST:
      return '东';
    case Wind.SOUTH:
      return '南';
    case Wind.WEST:
      return '西';
    case Wind.NORTH:
      return '北';
  }
});

const formattedScore = computed(() => {
  return props.score >= 0 ? `+${props.score}` : `${props.score}`;
});

const scoreClass = computed(() => ({
  'positive': props.score >= 0,
  'negative': props.score < 0
}));

const showStatus = computed(() => {
  return props.isBanker || props.isHu || props.isTing;
});
</script>

<style scoped>
.player-info {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 8px;
  color: white;
}

.player-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
}

.wind-icon {
  font-size: 16px;
}

.player-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.player-name {
  font-size: 14px;
  font-weight: bold;
}

.player-score {
  font-size: 16px;
  font-weight: bold;
}

.player-score.positive {
  color: #4ade80;
}

.player-score.negative {
  color: #f87171;
}

.player-status {
  margin-left: 8px;
}

.status-bank,
.status-hu,
.status-ting {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: bold;
}

.status-bank {
  background: #fbbf24;
  color: #1f2937;
}

.status-hu {
  background: #10b981;
  color: white;
}

.status-ting {
  background: #3b82f6;
  color: white;
}

.current-player {
  border: 2px solid #fbbf24;
  box-shadow: 0 0 10px rgba(251, 191, 36, 0.5);
}

.is-hu {
  background: rgba(16, 185, 129, 0.3);
}
</style>
