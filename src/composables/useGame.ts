import { ref, computed, onMounted, onUnmounted } from 'vue';
import { MahjongGame } from '../game/MahjongGame';
import { GameState, Tile, Suit, ActionType, Player } from '../types/mahjong';
import { playSound, SoundType, toggleSound, getSoundEnabled, initAudio, playClickSound } from '../utils/soundManager';

const game = ref<MahjongGame | null>(null);
const gameState = ref<GameState | null>(null);
const selectedTile = ref<Tile | null>(null);
const timerInterval = ref<number | null>(null);
const showQueMenSelect = ref(false);
const isAutoPlay = ref(false);
const isSoundEnabled = ref(true);
let unsubscribe: (() => void) | null = null;

export function useGame() {
  const initGame = () => {
    game.value = new MahjongGame();
    gameState.value = game.value.getState();
    isSoundEnabled.value = getSoundEnabled();

    unsubscribe = game.value.subscribe((newState) => {
      gameState.value = newState;

      if (isAutoPlay.value && 
          newState.currentPlayerIndex === 0 && 
          newState.phase === 'playing' &&
          !newState.players[0].isHu) {
        setTimeout(() => {
          autoDiscard();
        }, 1500);
      }
    });
  };

  const refreshGameState = () => {
    if (game.value) {
      gameState.value = game.value.getState();
    }
  };

  const startGame = () => {
    if (!game.value) return;
    
    initAudio();
    playClickSound();
    
    game.value.startNewRound();
    
    const player0 = gameState.value?.players[0];
    if (!player0?.queMen) {
      showQueMenSelect.value = true;
    }
    
    startTimer();

    if (isSoundEnabled.value) {
      playSound(SoundType.DRAW);
    }
  };

  const selectQueMen = (suit: Suit) => {
    if (!game.value) return;
    
    initAudio();
    playClickSound();
    
    game.value.setQueMen(0, suit);
    showQueMenSelect.value = false;
  };

  const startTimer = () => {
    if (timerInterval.value) {
      clearInterval(timerInterval.value);
    }
    
    timerInterval.value = window.setInterval(() => {
      if (game.value) {
        game.value.updateTurnTime();
      }
    }, 1000);
  };

  const stopTimer = () => {
    if (timerInterval.value) {
      clearInterval(timerInterval.value);
      timerInterval.value = null;
    }
  };

  const selectTileForDiscard = (tile: Tile) => {
    if (!gameState.value || gameState.value.phase !== 'playing') return;
    if (gameState.value.currentPlayerIndex !== 0) return;
    if (isAutoPlay.value) return;
    
    selectedTile.value = selectedTile.value?.id === tile.id ? null : tile;
  };

  const discardSelectedTile = () => {
    if (!game.value || !selectedTile.value) return;
    
    initAudio();
    playClickSound();
    
    game.value.discardTile(selectedTile.value);
    selectedTile.value = null;

    if (isSoundEnabled.value) {
      playSound(SoundType.DISCARD);
    }
  };

  const autoDiscard = () => {
    if (!game.value || !gameState.value) return;
    if (gameState.value.phase !== 'playing') return;
    if (gameState.value.currentPlayerIndex !== 0) return;

    const player = gameState.value.players[0];
    if (player.isHu) return;

    const suggestions = getDiscardSuggestionsSafe(player.handTiles, player.exposedTiles, player.queMen);

    if (suggestions.length > 0) {
      game.value.discardTile(suggestions[0]);
      if (isSoundEnabled.value) {
        playSound(SoundType.DISCARD);
      }
    }
  };

  const getDiscardSuggestionsSafe = (tiles: Tile[], exposed: any[], queMen: Suit | null): Tile[] => {
    if (queMen) {
      const queMenTiles = tiles.filter(t => t.suit === queMen);
      if (queMenTiles.length > 0) {
        return queMenTiles;
      }
    }

    const tileValue = (tile: Tile): number => {
      const counts = new Map<string, number>();
      for (const t of tiles) {
        const key = `${t.suit}:${t.value}`;
        counts.set(key, (counts.get(key) || 0) + 1);
      }
      
      const key = `${tile.suit}:${tile.value}`;
      const count = counts.get(key) || 0;
      
      if (count === 1) {
        const prevKey = `${tile.suit}:${tile.value - 1}`;
        const nextKey = `${tile.suit}:${tile.value + 1}`;
        const hasPrev = (counts.get(prevKey) || 0) > 0;
        const hasNext = (counts.get(nextKey) || 0) > 0;
        
        if (!hasPrev && !hasNext) {
          return 0;
        }
        return 1;
      } else if (count === 2) {
        return 2;
      }
      return 3;
    };

    return [...tiles].sort((a, b) => tileValue(a) - tileValue(b));
  };

  const takeAction = (action: ActionType) => {
    if (!game.value) return;
    
    initAudio();
    playClickSound();
    
    game.value.takeAction(action);
    
    if (isSoundEnabled.value) {
      switch (action) {
        case ActionType.PENG:
          playSound(SoundType.PENG);
          break;
        case ActionType.GANG:
          playSound(SoundType.GANG);
          break;
        case ActionType.HU:
          playSound(SoundType.HU);
          break;
      }
    }
  };

  const toggleAutoPlay = () => {
    initAudio();
    playClickSound();
    
    isAutoPlay.value = !isAutoPlay.value;
    if (game.value) {
      game.value.setPlayerAi(0, isAutoPlay.value);
    }

    if (isAutoPlay.value && 
        gameState.value?.currentPlayerIndex === 0 && 
        gameState.value?.phase === 'playing' &&
        !gameState.value?.players[0].isHu) {
      setTimeout(() => {
        autoDiscard();
      }, 1500);
    }
  };

  const toggleGameSound = () => {
    initAudio();
    playClickSound();
    
    isSoundEnabled.value = toggleSound();
  };

  const isPlayerTurn = computed(() => {
    return gameState.value?.currentPlayerIndex === 0;
  });

  const player0 = computed(() => {
    return gameState.value?.players[0];
  });

  const remainingTiles = computed(() => {
    return game.value?.getRemainingTilesCount() || 0;
  });

  const getPlayerByPosition = (position: number): Player | undefined => {
    if (!gameState.value) return undefined;
    
    const positionMap: Record<number, number> = {
      0: 0,
      1: 3,
      2: 2,
      3: 1
    };
    
    const actualIndex = positionMap[position] ?? position;
    return gameState.value.players[actualIndex];
  };

  onMounted(() => {
    initGame();
  });

  onUnmounted(() => {
    stopTimer();
    if (unsubscribe) {
      unsubscribe();
    }
  });

  return {
    game,
    gameState,
    selectedTile,
    showQueMenSelect,
    isPlayerTurn,
    player0,
    remainingTiles,
    isAutoPlay,
    isSoundEnabled,
    initGame,
    startGame,
    selectQueMen,
    selectTileForDiscard,
    discardSelectedTile,
    takeAction,
    getPlayerByPosition,
    toggleAutoPlay,
    toggleGameSound,
    refreshGameState
  };
}
