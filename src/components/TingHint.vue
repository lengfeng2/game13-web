<template>
  <div class="ting-hint" v-if="tingTiles.length > 0">
    <div class="hint-header">
      <span class="hint-title">听牌提示</span>
      <span class="ting-count">{{ tingTiles.length }}张</span>
    </div>
    <div class="ting-tiles">
      <div class="ting-tile-item" v-for="(ting, idx) in tingTiles" :key="idx">
        <MahjongTile :tile="ting.tile" :is-ting="true" />
        <div class="ting-info">
          <div class="fan-count">{{ ting.fan }}番</div>
          <div class="hu-types">
            <span v-for="(type, typeIdx) in ting.huTypes" :key="typeIdx" class="hu-type">
              {{ getHuTypeName(type) }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { TingTile, HuType } from '../types/mahjong';
import MahjongTile from './MahjongTile.vue';

const props = defineProps<{
  tingTiles: TingTile[];
}>();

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
</script>

<style scoped>
.ting-hint {
  background: rgba(0, 0, 0, 0.7);
  border-radius: 8px;
  padding: 12px 16px;
  max-width: 400px;
}

.hint-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.hint-title {
  color: #fbbf24;
  font-weight: bold;
  font-size: 14px;
}

.ting-count {
  color: #9ca3af;
  font-size: 12px;
}

.ting-tiles {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.ting-tile-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px 8px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 6px;
}

.ting-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.fan-count {
  color: #4ade80;
  font-weight: bold;
  font-size: 12px;
}

.hu-types {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.hu-type {
  font-size: 10px;
  padding: 1px 4px;
  background: rgba(251, 191, 36, 0.2);
  color: #fbbf24;
  border-radius: 2px;
}
</style>
