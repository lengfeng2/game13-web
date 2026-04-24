import { Tile, Suit } from '../types/mahjong';

const WAN_NAMES = ['一万', '二万', '三万', '四万', '五万', '六万', '七万', '八万', '九万'];
const TIAO_NAMES = ['一条', '二条', '三条', '四条', '五条', '六条', '七条', '八条', '九条'];
const TONG_NAMES = ['一筒', '二筒', '三筒', '四筒', '五筒', '六筒', '七筒', '八筒', '九筒'];

const WAN_DISPLAYS = ['1万', '2万', '3万', '4万', '5万', '6万', '7万', '8万', '9万'];
const TIAO_DISPLAYS = ['1条', '2条', '3条', '4条', '5条', '6条', '7条', '8条', '9条'];
const TONG_DISPLAYS = ['1筒', '2筒', '3筒', '4筒', '5筒', '6筒', '7筒', '8筒', '9筒'];

export function createDeck(): Tile[] {
  const deck: Tile[] = [];
  let id = 0;

  for (let suit of [Suit.WAN, Suit.TIAO, Suit.TONG]) {
    const names = suit === Suit.WAN ? WAN_NAMES : suit === Suit.TIAO ? TIAO_NAMES : TONG_NAMES;
    const displays = suit === Suit.WAN ? WAN_DISPLAYS : suit === Suit.TIAO ? TIAO_DISPLAYS : TONG_DISPLAYS;
    
    for (let value = 1; value <= 9; value++) {
      for (let i = 0; i < 4; i++) {
        deck.push({
          id: id++,
          suit,
          value,
          name: names[value - 1],
          display: displays[value - 1]
        });
      }
    }
  }

  return shuffleDeck(deck);
}

export function shuffleDeck(deck: Tile[]): Tile[] {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function sortTiles(tiles: Tile[]): Tile[] {
  return [...tiles].sort((a, b) => {
    if (a.suit !== b.suit) {
      const suitOrder = { [Suit.WAN]: 0, [Suit.TIAO]: 1, [Suit.TONG]: 2 };
      return suitOrder[a.suit] - suitOrder[b.suit];
    }
    return a.value - b.value;
  });
}

export function tilesToString(tiles: Tile[]): string {
  return tiles.map(t => t.display).join(',');
}

export function countTiles(tiles: Tile[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const tile of tiles) {
    const key = `${tile.suit}:${tile.value}`;
    counts.set(key, (counts.get(key) || 0) + 1);
  }
  return counts;
}

export function getSuitTiles(tiles: Tile[], suit: Suit): Tile[] {
  return tiles.filter(t => t.suit === suit);
}

export function getSuitCount(tiles: Tile[], suit: Suit): number {
  return tiles.filter(t => t.suit === suit).length;
}

export function hasSuit(tiles: Tile[], suit: Suit): boolean {
  return tiles.some(t => t.suit === suit);
}

export function getAvailableSuits(tiles: Tile[]): Suit[] {
  const suits = new Set<Suit>();
  for (const tile of tiles) {
    suits.add(tile.suit);
  }
  return Array.from(suits);
}

export function findTileById(tiles: Tile[], id: number): Tile | undefined {
  return tiles.find(t => t.id === id);
}

export function findTilesBySuitValue(tiles: Tile[], suit: Suit, value: number): Tile[] {
  return tiles.filter(t => t.suit === suit && t.value === value);
}

export function removeTileFromArray(tiles: Tile[], tile: Tile): Tile[] {
  const index = tiles.findIndex(t => t.id === tile.id);
  if (index !== -1) {
    return [...tiles.slice(0, index), ...tiles.slice(index + 1)];
  }
  return [...tiles];
}

export function removeTilesFromArray(tiles: Tile[], tilesToRemove: Tile[]): Tile[] {
  let result = [...tiles];
  for (const tile of tilesToRemove) {
    result = removeTileFromArray(result, tile);
  }
  return result;
}

export function isSameTile(t1: Tile, t2: Tile): boolean {
  return t1.suit === t2.suit && t1.value === t2.value;
}

export function areSameTiles(tiles: Tile[]): boolean {
  if (tiles.length < 2) return true;
  const first = tiles[0];
  return tiles.every(t => isSameTile(t, first));
}

export function isSequence(tiles: Tile[]): boolean {
  if (tiles.length !== 3) return false;
  const sorted = sortTiles(tiles);
  if (sorted[0].suit !== sorted[1].suit || sorted[1].suit !== sorted[2].suit) {
    return false;
  }
  return sorted[1].value === sorted[0].value + 1 && sorted[2].value === sorted[1].value + 1;
}

export function getTileKey(tile: Tile): string {
  return `${tile.suit}:${tile.value}`;
}

export function createTile(suit: Suit, value: number, id: number = -1): Tile {
  const names = suit === Suit.WAN ? WAN_NAMES : suit === Suit.TIAO ? TIAO_NAMES : TONG_NAMES;
  const displays = suit === Suit.WAN ? WAN_DISPLAYS : suit === Suit.TIAO ? TIAO_DISPLAYS : TONG_DISPLAYS;
  return {
    id,
    suit,
    value,
    name: names[value - 1],
    display: displays[value - 1]
  };
}
