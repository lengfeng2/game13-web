<template>
  <div class="player-hand" :class="handClasses">
    <div class="exposed-tiles" v-if="exposedTiles.length > 0">
      <div class="combination-group" v-for="(combo, idx) in exposedTiles" :key="idx">
        <div class="combination-type" :class="combo.type">
          {{ combo.type === 'peng' ? '碰' : combo.type === 'gang' ? '杠' : combo.type === 'anGang' ? '暗杠' : '吃' }}
        </div>
        <div class="combination-tiles">
          <MahjongTile 
            v-for="tile in combo.tiles" 
            :key="tile.id" 
            :tile="tile"
          />
        </div>
      </div>
    </div>
    
    <div class="hand-tiles">
      <MahjongTile
        v-for="tile in sortedHandTiles"
        :key="tile.id"
        :tile="tile"
        :is-selected="isSelected(tile)"
        :is-drawn="isDrawn(tile)"
        :is-ting="isTingTile(tile)"
        :is-clickable="isPlayerTurn && !showActionOptions"
        @click="handleTileClick"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Tile, Combination, TingTile } from '../types/mahjong';
import { sortTiles } from '../utils/tileUtils';
import MahjongTile from './MahjongTile.vue';

const props = defineProps<{
  handTiles: Tile[];
  exposedTiles: Combination[];
  drawnTile: Tile | null;
  selectedTile: Tile | null;
  tingTiles: TingTile[];
  isPlayerTurn: boolean;
  showActionOptions: boolean;
  position?: 'bottom' | 'left' | 'top' | 'right';
}>();

const emit = defineEmits<{
  (e: 'select', tile: Tile): void;
}>();

const handClasses = computed(() => ({
  [`position-${props.position || 'bottom'}`]: true
}));

const sortedHandTiles = computed(() => {
  return sortTiles(props.handTiles);
});

const isSelected = (tile: Tile): boolean => {
  return props.selectedTile?.id === tile.id;
};

const isDrawn = (tile: Tile): boolean => {
  return props.drawnTile?.id === tile.id;
};

const isTingTile = (tile: Tile): boolean => {
  return props.tingTiles.some(ting => ting.tile.suit === tile.suit && ting.tile.value === tile.value);
};

const handleTileClick = (tile: Tile) => {
  emit('select', tile);
};
</script>

<style scoped>
.player-hand {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.exposed-tiles {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: center;
}

.combination-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.combination-type {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 4px;
  background: rgba(0, 0, 0, 0.3);
  color: white;
}

.combination-type.peng {
  background: rgba(255, 165, 0, 0.8);
}

.combination-type.gang {
  background: rgba(255, 69, 0, 0.8);
}

.combination-type.anGang {
  background: rgba(138, 43, 226, 0.8);
}

.combination-type.chi {
  background: rgba(34, 139, 34, 0.8);
}

.combination-tiles {
  display: flex;
  gap: -4px;
}

.combination-tiles .mahjong-tile {
  margin-left: -8px;
}

.combination-tiles .mahjong-tile:first-child {
  margin-left: 0;
}

.hand-tiles {
  display: flex;
  gap: -4px;
  justify-content: center;
}

.hand-tiles .mahjong-tile {
  margin-left: -8px;
}

.hand-tiles .mahjong-tile:first-child {
  margin-left: 0;
}

.position-bottom .hand-tiles {
  margin-top: 8px;
}

.position-top .hand-tiles {
  margin-bottom: 8px;
}

.position-left,
.position-right {
  transform: rotate(90deg);
}

.position-left .hand-tiles,
.position-right .hand-tiles {
  flex-direction: column;
}

.position-left .hand-tiles .mahjong-tile,
.position-right .hand-tiles .mahjong-tile {
  margin-left: 0;
  margin-top: -8px;
}

.position-left .hand-tiles .mahjong-tile:first-child,
.position-right .hand-tiles .mahjong-tile:first-child {
  margin-top: 0;
}
</style>
