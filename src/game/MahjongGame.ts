import { 
  Tile, Player, Wind, Suit, ActionType, HuType, 
  Combination, RoundResult, GameState, TingTile 
} from '../types/mahjong';
import { createDeck, sortTiles, removeTileFromArray, removeTilesFromArray } from '../utils/tileUtils';
import { isHu, canPeng, canGang, getTingTiles, getDiscardSuggestions } from '../utils/mahjongLogic';

export type GameCallback = (state: GameState) => void;

export class MahjongGame {
  private state: GameState;
  private callbacks: Set<GameCallback> = new Set();

  constructor() {
    this.state = this.initializeGame();
  }

  subscribe(callback: GameCallback): () => void {
    this.callbacks.add(callback);
    return () => this.callbacks.delete(callback);
  }

  private notify(): void {
    for (const callback of this.callbacks) {
      callback(this.getState());
    }
  }

  private initializeGame(): GameState {
    const players: Player[] = [];
    const names = ['玩家', '玩家2', '玩家3', '玩家4'];
    
    for (let i = 0; i < 4; i++) {
      players.push({
        index: i,
        name: names[i],
        wind: i as Wind,
        handTiles: [],
        exposedTiles: [],
        drawnTile: null,
        discardedTiles: [],
        isAi: i !== 0,
        isHu: false,
        score: 1000,
        queMen: null,
        tingTiles: []
      });
    }

    return {
      players,
      deck: [],
      currentPlayerIndex: 0,
      bankerIndex: 0,
      round: 1,
      phase: 'idle',
      lastDiscardedTile: null,
      lastDiscardedBy: null,
      actionOptions: [],
      actionPlayerIndex: null,
      roundResult: null,
      turnTimeLeft: 15,
      totalTime: 15,
      isBloodshed: true
    };
  }

  getState(): GameState {
    return JSON.parse(JSON.stringify(this.state));
  }

  setPlayerAi(playerIndex: number, isAi: boolean): void {
    if (playerIndex >= 0 && playerIndex < 4) {
      this.state.players[playerIndex].isAi = isAi;
      this.notify();
    }
  }

  startNewRound(): void {
    this.state.deck = createDeck();
    this.state.phase = 'playing';
    this.state.currentPlayerIndex = this.state.bankerIndex;
    this.state.lastDiscardedTile = null;
    this.state.lastDiscardedBy = null;
    this.state.actionOptions = [];
    this.state.actionPlayerIndex = null;
    this.state.roundResult = null;
    this.state.turnTimeLeft = this.state.totalTime;

    for (const player of this.state.players) {
      player.handTiles = [];
      player.exposedTiles = [];
      player.drawnTile = null;
      player.discardedTiles = [];
      player.isHu = false;
      player.queMen = null;
      player.tingTiles = [];
    }

    this.notify();
    this.dealInitialTiles();
    this.selectQueMen();
    this.drawTile();
  }

  private dealInitialTiles(): void {
    for (const player of this.state.players) {
      player.handTiles = [];
    }

    for (let i = 0; i < 13; i++) {
      for (const player of this.state.players) {
        const tile = this.state.deck.pop();
        if (tile) {
          player.handTiles.push(tile);
        }
      }
    }

    for (const player of this.state.players) {
      player.handTiles = sortTiles(player.handTiles);
    }
    this.notify();
  }

  private selectQueMen(): void {
    for (const player of this.state.players) {
      if (player.isAi) {
        player.queMen = this.aiSelectQueMen(player.handTiles);
      }
    }
    this.notify();
  }

  private aiSelectQueMen(tiles: Tile[]): Suit {
    const wanCount = tiles.filter(t => t.suit === Suit.WAN).length;
    const tiaoCount = tiles.filter(t => t.suit === Suit.TIAO).length;
    const tongCount = tiles.filter(t => t.suit === Suit.TONG).length;

    if (wanCount <= tiaoCount && wanCount <= tongCount) {
      return Suit.WAN;
    } else if (tiaoCount <= tongCount) {
      return Suit.TIAO;
    } else {
      return Suit.TONG;
    }
  }

  setQueMen(playerIndex: number, suit: Suit): void {
    if (playerIndex >= 0 && playerIndex < 4) {
      this.state.players[playerIndex].queMen = suit;
      this.notify();
    }
  }

  private drawTile(): void {
    if (this.state.deck.length === 0) {
      this.endRound();
      return;
    }

    const currentPlayer = this.state.players[this.state.currentPlayerIndex];
    
    if (currentPlayer.isHu) {
      this.nextPlayer();
      return;
    }

    const tile = this.state.deck.pop();
    if (tile) {
      currentPlayer.drawnTile = tile;
      currentPlayer.handTiles.push(tile);
      currentPlayer.handTiles = sortTiles(currentPlayer.handTiles);

      const huResult = isHu(
        removeTileFromArray(currentPlayer.handTiles, tile),
        currentPlayer.exposedTiles,
        tile
      );

      if (huResult.isHu) {
        this.handleZiMo(currentPlayer, huResult.huTypes, huResult.fan);
      } else {
        currentPlayer.tingTiles = getTingTiles(
          currentPlayer.handTiles,
          currentPlayer.exposedTiles
        );
        this.state.turnTimeLeft = this.state.totalTime;
        this.notify();

        if (currentPlayer.isAi && this.state.phase === 'playing') {
          setTimeout(() => this.aiDiscard(), 1500);
        }
      }
    }
  }

  discardTile(tile: Tile): void {
    const currentPlayer = this.state.players[this.state.currentPlayerIndex];
    
    if (currentPlayer.drawnTile && currentPlayer.drawnTile.id === tile.id) {
      currentPlayer.drawnTile = null;
    }

    currentPlayer.handTiles = removeTileFromArray(currentPlayer.handTiles, tile);
    currentPlayer.discardedTiles.push(tile);
    this.state.lastDiscardedTile = tile;
    this.state.lastDiscardedBy = this.state.currentPlayerIndex;

    this.notify();
    this.checkActions();
  }

  private checkActions(): void {
    const discardedTile = this.state.lastDiscardedTile;
    if (!discardedTile) return;

    const actions: { playerIndex: number; action: ActionType; priority: number }[] = [];

    for (let i = 0; i < 4; i++) {
      if (i === this.state.currentPlayerIndex) continue;
      
      const player = this.state.players[i];
      if (player.isHu) continue;

      const huResult = isHu(player.handTiles, player.exposedTiles, discardedTile);
      if (huResult.isHu) {
        actions.push({ playerIndex: i, action: ActionType.HU, priority: 1 });
      }

      const gangResult = canGang(player.handTiles, discardedTile, player.exposedTiles);
      if (gangResult.canMingGang) {
        actions.push({ playerIndex: i, action: ActionType.GANG, priority: 2 });
      }

      if (canPeng(player.handTiles, discardedTile)) {
        actions.push({ playerIndex: i, action: ActionType.PENG, priority: 3 });
      }
    }

    if (actions.length === 0) {
      this.nextPlayer();
    } else {
      actions.sort((a, b) => a.priority - b.priority);
      
      const highestPriority = actions[0].priority;
      const highestActions = actions.filter(a => a.priority === highestPriority);

      if (highestPriority === 1) {
        const huPlayers = highestActions.map(a => this.state.players[a.playerIndex]);
        const huTiles = highestActions.map(() => discardedTile!);
        
        this.handleDianPao(huPlayers, discardedTile, this.state.currentPlayerIndex);
      } else {
        const firstAction = highestActions[0];
        this.state.actionPlayerIndex = firstAction.playerIndex;
        this.state.actionOptions = [firstAction.action, ActionType.PASS];
        this.state.phase = 'actionWait';
        this.notify();

        if (this.state.players[firstAction.playerIndex].isAi) {
          setTimeout(() => this.aiTakeAction(), 1000);
        }
      }
    }
  }

  takeAction(action: ActionType): void {
    if (this.state.actionPlayerIndex === null) return;

    const player = this.state.players[this.state.actionPlayerIndex];
    const discardedTile = this.state.lastDiscardedTile;

    if (!discardedTile) return;

    switch (action) {
      case ActionType.PENG:
        this.handlePeng(player, discardedTile);
        break;
      case ActionType.GANG:
        this.handleGang(player, discardedTile);
        break;
      case ActionType.HU:
        this.handleDianPao([player], discardedTile, this.state.lastDiscardedBy!);
        break;
      case ActionType.PASS:
        this.state.actionPlayerIndex = null;
        this.state.actionOptions = [];
        this.state.phase = 'playing';
        this.notify();
        this.nextPlayer();
        break;
    }
  }

  private handlePeng(player: Player, tile: Tile): void {
    const tilesToRemove = player.handTiles.filter(t => 
      t.suit === tile.suit && t.value === tile.value
    ).slice(0, 2);

    player.handTiles = removeTilesFromArray(player.handTiles, tilesToRemove);
    
    player.exposedTiles.push({
      type: 'peng',
      tiles: [...tilesToRemove, tile],
      fromPlayer: this.state.lastDiscardedBy!
    });

    this.state.lastDiscardedTile = null;
    this.state.lastDiscardedBy = null;
    this.state.currentPlayerIndex = player.index;
    this.state.actionPlayerIndex = null;
    this.state.actionOptions = [];
    this.state.phase = 'playing';
    this.notify();

    if (player.isAi) {
      setTimeout(() => this.aiDiscard(), 1500);
    }
  }

  private handleGang(player: Player, tile: Tile): void {
    const tilesToRemove = player.handTiles.filter(t => 
      t.suit === tile.suit && t.value === tile.value
    ).slice(0, 3);

    player.handTiles = removeTilesFromArray(player.handTiles, tilesToRemove);
    
    player.exposedTiles.push({
      type: 'gang',
      tiles: [...tilesToRemove, tile],
      fromPlayer: this.state.lastDiscardedBy!
    });

    this.state.lastDiscardedTile = null;
    this.state.lastDiscardedBy = null;
    this.state.currentPlayerIndex = player.index;
    this.state.actionPlayerIndex = null;
    this.state.actionOptions = [];
    this.state.phase = 'playing';
    this.notify();

    setTimeout(() => this.gangDrawTile(), 500);
  }

  private gangDrawTile(): void {
    if (this.state.deck.length === 0) {
      this.endRound();
      return;
    }

    const currentPlayer = this.state.players[this.state.currentPlayerIndex];
    const tile = this.state.deck.pop();
    
    if (tile) {
      currentPlayer.drawnTile = tile;
      currentPlayer.handTiles.push(tile);
      currentPlayer.handTiles = sortTiles(currentPlayer.handTiles);

      const huResult = isHu(
        removeTileFromArray(currentPlayer.handTiles, tile),
        currentPlayer.exposedTiles,
        tile
      );

      if (huResult.isHu) {
        this.handleGangShangHua(currentPlayer, huResult.huTypes, huResult.fan);
      } else {
        if (currentPlayer.isAi) {
          setTimeout(() => this.aiDiscard(), 1500);
        }
        this.notify();
      }
    }
  }

  private handleZiMo(player: Player, huTypes: HuType[], fan: number): void {
    player.isHu = true;
    
    const winnerIndices = [player.index];
    const huTiles = [player.drawnTile!];
    const fanCounts = [fan];
    const huTypesList = [huTypes.concat(HuType.ZI_MO)];

    this.calculateScores(winnerIndices, fanCounts, null);

    if (this.state.isBloodshed) {
      this.checkBloodshedEnd(winnerIndices);
    } else {
      this.endRoundWithResult(winnerIndices, huTiles, fanCounts, huTypesList, true);
    }
  }

  private handleGangShangHua(player: Player, huTypes: HuType[], fan: number): void {
    player.isHu = true;
    
    const winnerIndices = [player.index];
    const huTiles = [player.drawnTile!];
    const finalFan = fan * 2;
    const fanCounts = [finalFan];
    const huTypesList = [huTypes.concat(HuType.GANG_SHANG_HUA, HuType.ZI_MO)];

    this.calculateScores(winnerIndices, fanCounts, null);

    if (this.state.isBloodshed) {
      this.checkBloodshedEnd(winnerIndices);
    } else {
      this.endRoundWithResult(winnerIndices, huTiles, fanCounts, huTypesList, true, true);
    }
  }

  private handleDianPao(huPlayers: Player[], huTile: Tile, dianPaoIndex: number): void {
    const winnerIndices = huPlayers.map(p => p.index);
    const huTiles = huPlayers.map(() => huTile);
    const fanCounts: number[] = [];
    const huTypesList: HuType[][] = [];

    for (const player of huPlayers) {
      player.isHu = true;
      const huResult = isHu(
        removeTileFromArray(player.handTiles, huTile),
        player.exposedTiles,
        huTile
      );
      fanCounts.push(huResult.fan);
      huTypesList.push(huResult.huTypes);
    }

    this.calculateScores(winnerIndices, fanCounts, dianPaoIndex);

    if (this.state.isBloodshed) {
      this.checkBloodshedEnd(winnerIndices);
    } else {
      this.endRoundWithResult(winnerIndices, huTiles, fanCounts, huTypesList, false, false, dianPaoIndex);
    }
  }

  private calculateScores(winnerIndices: number[], fanCounts: number[], loserIndex: number | null): void {
    const baseScore = 10;

    if (loserIndex !== null) {
      for (let i = 0; i < winnerIndices.length; i++) {
        const winnerScore = baseScore * fanCounts[i];
        this.state.players[winnerIndices[i]].score += winnerScore;
        this.state.players[loserIndex].score -= winnerScore;
      }
    } else {
      for (let i = 0; i < winnerIndices.length; i++) {
        const winnerScore = baseScore * fanCounts[i];
        const winnerIndex = winnerIndices[i];

        for (let j = 0; j < 4; j++) {
          if (j !== winnerIndex && !this.state.players[j].isHu) {
            this.state.players[winnerIndex].score += winnerScore;
            this.state.players[j].score -= winnerScore;
          }
        }
      }
    }
  }

  private checkBloodshedEnd(newWinnerIndices: number[]): void {
    const huCount = this.state.players.filter(p => p.isHu).length;
    const remainingPlayers = this.state.players.filter(p => !p.isHu);

    if (huCount >= 3 || this.state.deck.length === 0 || remainingPlayers.length <= 1) {
      const allWinners = this.state.players.filter(p => p.isHu);
      const allWinnerIndices = allWinners.map(p => p.index);
      const fanCounts = allWinners.map(() => 1);
      const huTypesList = allWinners.map(() => [HuType.PING_HU]);

      this.endRoundWithResult(allWinnerIndices, [], fanCounts, huTypesList, false);
    } else {
      this.nextPlayer();
    }
  }

  private endRoundWithResult(
    winnerIndices: number[],
    huTiles: Tile[],
    fanCounts: number[],
    huTypesList: HuType[][],
    isZiMo: boolean,
    isGangShangHua: boolean = false,
    loserIndex?: number
  ): void {
    this.state.roundResult = {
      winnerIndices,
      huTiles,
      fanCounts,
      huTypes: huTypesList,
      isZiMo,
      isGangShangHua,
      isQiangGang: false,
      loserIndex
    };
    this.state.phase = 'result';
    this.notify();
  }

  private endRound(): void {
    this.state.phase = 'result';
    this.state.roundResult = {
      winnerIndices: [],
      huTiles: [],
      fanCounts: [],
      huTypes: [],
      isZiMo: false,
      isGangShangHua: false,
      isQiangGang: false
    };
    this.notify();
  }

  private nextPlayer(): void {
    let nextIndex = (this.state.currentPlayerIndex + 1) % 4;
    let attempts = 0;

    while (this.state.players[nextIndex].isHu && attempts < 4) {
      nextIndex = (nextIndex + 1) % 4;
      attempts++;
    }

    if (attempts >= 4) {
      this.endRound();
      return;
    }

    this.state.currentPlayerIndex = nextIndex;
    this.state.lastDiscardedTile = null;
    this.state.lastDiscardedBy = null;
    this.state.actionPlayerIndex = null;
    this.state.actionOptions = [];
    this.state.phase = 'playing';
    this.notify();

    this.drawTile();
  }

  private aiTakeAction(): void {
    if (this.state.actionPlayerIndex === null) return;

    const player = this.state.players[this.state.actionPlayerIndex];
    const action = this.state.actionOptions.includes(ActionType.HU) ? ActionType.HU :
                   this.state.actionOptions.includes(ActionType.GANG) ? ActionType.GANG :
                   this.state.actionOptions.includes(ActionType.PENG) ? ActionType.PENG : ActionType.PASS;

    this.takeAction(action);
  }

  private aiDiscard(): void {
    const currentPlayer = this.state.players[this.state.currentPlayerIndex];
    if (currentPlayer.isHu) {
      this.nextPlayer();
      return;
    }

    if (this.state.phase !== 'playing' || this.state.currentPlayerIndex !== currentPlayer.index) {
      return;
    }

    const suggestions = getDiscardSuggestions(
      currentPlayer.handTiles,
      currentPlayer.exposedTiles,
      currentPlayer.queMen
    );

    if (suggestions.length > 0) {
      this.discardTile(suggestions[0]);
    } else if (currentPlayer.handTiles.length > 0) {
      this.discardTile(currentPlayer.handTiles[0]);
    }
  }

  getRemainingTilesCount(): number {
    return this.state.deck.length;
  }

  getPlayer(playerIndex: number): Player | undefined {
    return this.state.players[playerIndex];
  }

  updateTurnTime(): void {
    if (this.state.phase === 'playing' && this.state.turnTimeLeft > 0) {
      this.state.turnTimeLeft--;
      this.notify();
      
      if (this.state.turnTimeLeft === 0) {
        const currentPlayer = this.state.players[this.state.currentPlayerIndex];
        if (currentPlayer.handTiles.length > 0) {
          this.discardTile(currentPlayer.handTiles[0]);
        }
      }
    }
  }
}
