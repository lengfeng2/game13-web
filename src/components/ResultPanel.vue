<template>
  <div class="result-panel" v-if="roundResult">
    <div class="result-overlay"></div>
    <div class="result-content">
      <h2 class="result-title">
        {{ isDraw ? '流局' : '结算' }}
      </h2>
      
      <div class="result-winners" v-if="!isDraw">
        <div class="winner-item" v-for="(idx, winnerIdx) in winnerList" :key="winnerIdx">
          <div class="winner-name">{{ players[idx]?.name }}</div>
          <div class="winner-hu-types">
            <span v-for="(type, typeIdx) in roundResult.huTypes[winnerIdx]" :key="typeIdx" class="hu-type">
              {{ getHuTypeName(type) }}
            </span>
          </div>
          <div class="winner-fan">{{ roundResult.fanCounts[winnerIdx] }}番</div>
        </div>
      </div>

      <div class="result-scores">
        <div class="score-item" v-for="player in players" :key="player.index">
          <div class="score-player-name">{{ player.name }}</div>
          <div class="score-value" :class="player.score >= 0 ? 'positive' : 'negative'">
            {{ player.score >= 0 ? '+' : '' }}{{ player.score }}
          </div>
        </div>
      </div>

      <div class="result-actions">
        <button class="next-round-btn" @click="handleNextRound">
          继续游戏
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Player, RoundResult, HuType } from '../types/mahjong';

const props = defineProps<{
  players: Player[];
  roundResult: RoundResult | null;
}>();

const emit = defineEmits<{
  (e: 'nextRound'): void;
}>();

const isDraw = computed(() => {
  return !props.roundResult || props.roundResult.winnerIndices.length === 0;
});

const winnerList = computed(() => {
  return props.roundResult?.winnerIndices || [];
});

const huTypeNames: Record<HuType, string> = {
  [HuType.PING_HU]: '平胡',
  [HuType.DUI_DUI_HU]: '对对胡',
  [HuType.QING_YI_SE]: '清一色',
  [HuType.QI_DUI]: '七对',
  [HuType.LONG_QI_DUI]: '龙七对',
  [HuType.GANG_SHANG_HUA]: '杠上花',
  [HuType.QIANG_GANG_HU]: '抢杠胡',
  [HuType.ZI_MO]: '自摸',
  [HuType.TIAN_HU]: '天胡',
  [HuType.DI_HU]: '地胡',
  [HuType.JIN_GOU_DIAO]: '金钩钓'
};

const getHuTypeName = (type: HuType): string => {
  return huTypeNames[type] || type;
};

const handleNextRound = () => {
  emit('nextRound');
};
</script>

<style scoped>
.result-panel {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.result-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.8);
}

.result-content {
  position: relative;
  background: linear-gradient(135deg, #2c5530 0%, #1a3a1e 100%);
  border-radius: 16px;
  padding: 32px 48px;
  text-align: center;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
  border: 2px solid #fbbf24;
  min-width: 400px;
}

.result-title {
  color: #fbbf24;
  font-size: 32px;
  margin-bottom: 24px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
}

.result-winners {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-bottom: 24px;
}

.winner-item {
  background: rgba(16, 185, 129, 0.2);
  border: 2px solid #10b981;
  border-radius: 8px;
  padding: 16px;
}

.winner-name {
  color: #10b981;
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 8px;
}

.winner-hu-types {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-bottom: 8px;
}

.hu-type {
  padding: 4px 12px;
  background: rgba(251, 191, 36, 0.3);
  color: #fbbf24;
  border-radius: 4px;
  font-size: 14px;
  font-weight: bold;
}

.winner-fan {
  color: #4ade80;
  font-size: 18px;
  font-weight: bold;
}

.result-scores {
  background: rgba(0, 0, 0, 0.3);
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 24px;
}

.score-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.score-item:last-child {
  border-bottom: none;
}

.score-player-name {
  color: #e5e7eb;
  font-size: 16px;
}

.score-value {
  font-size: 18px;
  font-weight: bold;
}

.score-value.positive {
  color: #4ade80;
}

.score-value.negative {
  color: #f87171;
}

.result-actions {
  display: flex;
  justify-content: center;
}

.next-round-btn {
  padding: 12px 32px;
  font-size: 18px;
  font-weight: bold;
  background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
  color: #1f2937;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.next-round-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(251, 191, 36, 0.4);
}
</style>
