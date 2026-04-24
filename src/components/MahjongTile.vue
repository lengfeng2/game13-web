<template>
  <div 
    class="mahjong-tile" 
    :class="tileClasses"
    @click="handleClick"
  >
    <div class="tile-content">
      <span class="tile-value">{{ displayValue }}</span>
      <span class="tile-suit">{{ suitSymbol }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Tile, Suit } from '../types/mahjong';

const props = defineProps<{
  tile: Tile;
  isSelected?: boolean;
  isDrawn?: boolean;
  isDiscarded?: boolean;
  isTing?: boolean;
  isClickable?: boolean;
}>();

const emit = defineEmits<{
  (e: 'click', tile: Tile): void;
}>();

const tileClasses = computed(() => ({
  'selected': props.isSelected,
  'drawn': props.isDrawn,
  'discarded': props.isDiscarded,
  'ting': props.isTing,
  'clickable': props.isClickable
}));

const displayValue = computed(() => {
  return props.tile.value;
});

const suitSymbol = computed(() => {
  switch (props.tile.suit) {
    case Suit.WAN:
      return '万';
    case Suit.TIAO:
      return '条';
    case Suit.TONG:
      return '筒';
  }
});

const suitColor = computed(() => {
  switch (props.tile.suit) {
    case Suit.WAN:
      return '#c41e3a';
    case Suit.TIAO:
      return '#228b22';
    case Suit.TONG:
      return '#1e90ff';
  }
});

const handleClick = () => {
  if (props.isClickable) {
    emit('click', props.tile);
  }
};
</script>

<style scoped>
.mahjong-tile {
  width: 48px;
  height: 68px;
  background: linear-gradient(145deg, #f5f5dc 0%, #e8e8c8 50%, #dcdcbc 100%);
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: default;
  box-shadow: 
    2px 2px 4px rgba(0, 0, 0, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.5);
  position: relative;
  transition: all 0.2s ease;
  user-select: none;
}

.mahjong-tile::before {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  right: 2px;
  bottom: 2px;
  border-radius: 4px;
  border: 1px solid rgba(0, 0, 0, 0.1);
}

.tile-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-weight: bold;
}

.tile-value {
  font-size: 24px;
  line-height: 1;
}

.tile-suit {
  font-size: 12px;
  margin-top: 2px;
}

.mahjong-tile.wan .tile-value,
.mahjong-tile.wan .tile-suit {
  color: #c41e3a;
}

.mahjong-tile.tiao .tile-value,
.mahjong-tile.tiao .tile-suit {
  color: #228b22;
}

.mahjong-tile.tong .tile-value,
.mahjong-tile.tong .tile-suit {
  color: #1e90ff;
}

.mahjong-tile.selected {
  transform: translateY(-10px);
  box-shadow: 
    2px 12px 8px rgba(0, 0, 0, 0.4),
    inset 0 1px 0 rgba(255, 255, 255, 0.5);
  background: linear-gradient(145deg, #fffacd 0%, #f5deb3 50%, #daa520 100%);
}

.mahjong-tile.drawn {
  transform: translateY(-8px);
  background: linear-gradient(145deg, #fffacd 0%, #f5deb3 50%, #daa520 100%);
}

.mahjong-tile.discarded {
  opacity: 0.9;
}

.mahjong-tile.ting {
  border: 2px solid #ffd700;
  box-shadow: 0 0 10px rgba(255, 215, 0, 0.5);
}

.mahjong-tile.clickable {
  cursor: pointer;
}

.mahjong-tile.clickable:hover {
  transform: translateY(-5px);
  box-shadow: 
    2px 8px 8px rgba(0, 0, 0, 0.35),
    inset 0 1px 0 rgba(255, 255, 255, 0.5);
}

.mahjong-tile.selected:hover {
  transform: translateY(-10px);
}
</style>
