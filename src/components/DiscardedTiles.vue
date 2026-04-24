<template>
  <div class="discarded-tiles" :class="`position-${position}`">
    <div class="discarded-grid">
      <MahjongTile
        v-for="tile in displayTiles"
        :key="tile.id"
        :tile="tile"
        :is-discarded="true"
      />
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
  return props.discardedTiles.slice(-16);
});
</script>

<style scoped>
.discarded-tiles {
  display: flex;
  justify-content: center;
  align-items: center;
}

.discarded-grid {
  display: grid;
  grid-template-columns: repeat(8, 44px);
  grid-template-rows: repeat(2, 64px);
  gap: 4px;
  justify-content: center;
}

.position-bottom .discarded-grid,
.position-top .discarded-grid {
  grid-template-columns: repeat(8, 44px);
  grid-template-rows: repeat(2, 64px);
}

.position-left .discarded-grid,
.position-right .discarded-grid {
  grid-template-columns: repeat(2, 44px);
  grid-template-rows: repeat(8, 64px);
}

.position-left,
.position-right {
  transform: rotate(90deg);
}

.discarded-grid .mahjong-tile {
  transform: scale(0.85);
}
</style>
