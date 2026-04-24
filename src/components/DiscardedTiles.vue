<template>
  <div class="discarded-tiles" :class="`position-${position}`">
    <div class="discarded-grid">
      <div v-for="tile in displayTiles" :key="tile.id" class="tile-wrapper">
        <MahjongTile :tile="tile" :is-discarded="true" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Tile } from '../types/mahjong';
import MahjongTile from './MahjongTile.vue';

const props = defineProps<{
  discardedTiles: Tile[];
  position: 'bottom' | 'left' | 'top' | 'right';
}>();

const displayTiles = computed(() => {
  const maxShow = props.position === 'left' || props.position === 'right' ? 8 : 16;
  return props.discardedTiles.slice(-maxShow);
});
</script>

<style scoped>
.discarded-tiles {
  display: flex;
  justify-content: center;
  align-items: center;
}

.discarded-grid {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 2px;
}

.position-bottom .discarded-grid,
.position-top .discarded-grid {
  max-width: 400px;
  flex-direction: row;
}

.position-left .discarded-grid,
.position-right .discarded-grid {
  max-height: 200px;
  flex-direction: column;
}

.position-left .tile-wrapper,
.position-right .tile-wrapper {
  display: flex;
  justify-content: center;
}

.tile-wrapper {
  transition: transform 0.2s ease;
}

.position-left .discarded-grid :deep(.mahjong-tile),
.position-right .discarded-grid :deep(.mahjong-tile) {
  width: 36px;
  height: 52px;
}

.position-left .discarded-grid :deep(.tile-value),
.position-right .discarded-grid :deep(.tile-value) {
  font-size: 18px;
}

.position-left .discarded-grid :deep(.tile-suit),
.position-right .discarded-grid :deep(.tile-suit) {
  font-size: 10px;
}

.position-top .discarded-grid :deep(.mahjong-tile),
.position-bottom .discarded-grid :deep(.mahjong-tile) {
  width: 40px;
  height: 58px;
}

.position-top .discarded-grid :deep(.tile-value),
.position-bottom .discarded-grid :deep(.tile-value) {
  font-size: 20px;
}

.position-top .discarded-grid :deep(.tile-suit),
.position-bottom .discarded-grid :deep(.tile-suit) {
  font-size: 11px;
}
</style>
