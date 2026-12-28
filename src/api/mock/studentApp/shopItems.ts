import type { ItemSlot, ShopItem } from '../../../types/studentApp'

type CatalogItem = Omit<Extract<ShopItem, { slot: ItemSlot }>, 'isOwned'>

const SMALL = 60
const MIDDLE = 120
const LARGE = 240

export const shopItems = [
  { slot: 'shape', id: 'frog', name: '개구리', price: LARGE },
  { slot: 'shape', id: 'penguin', name: '펭귄', price: LARGE },
  { slot: 'shape', id: 'dino', name: '공룡', price: LARGE },
  { slot: 'shape', id: 'axolotl', name: '우파루파', price: LARGE },
  { slot: 'shape', id: 'ghost', name: '유령', price: LARGE },
  { slot: 'shape', id: 'octopus', name: '문어', price: LARGE },
  { slot: 'shape', id: 'mushroom', name: '버섯', price: LARGE },
  { slot: 'shape', id: 'cloud', name: '구름', price: LARGE },
  { slot: 'shape', id: 'cactus', name: '선인장', price: LARGE },
  { slot: 'shape', id: 'cat', name: '고양이', price: 0 },
  { slot: 'shape', id: 'dog', name: '강아지', price: 0 },
  { slot: 'shape', id: 'chick', name: '병아리', price: 0 },
  { slot: 'shape', id: 'bunny', name: '토끼', price: 0 },
  { slot: 'shape', id: 'bear', name: '곰', price: 0 },
  { slot: 'shape', id: 'bean', name: '콩', price: 0 },
  { slot: 'shape', id: 'star', name: '별', price: 0 },
  { slot: 'shape', id: 'drop', name: '물방울', price: 0 },
  { slot: 'hat', id: 'beanie', name: '비니', price: SMALL },
  { slot: 'hat', id: 'cap', name: '야구 모자', price: SMALL },
  { slot: 'hat', id: 'flower', name: '꽃 머리핀', price: SMALL },
  { slot: 'hat', id: 'headphones', name: '헤드폰', price: SMALL },
  { slot: 'hat', id: 'party', name: '고깔모자', price: SMALL },
  { slot: 'hat', id: 'crown', name: '왕관', price: MIDDLE },
  { slot: 'hat', id: 'wizard', name: '마법사 모자', price: MIDDLE },
  { slot: 'glasses', id: 'glasses', name: '안경', price: SMALL },
  { slot: 'glasses', id: 'sunglasses', name: '선글라스', price: SMALL },
  { slot: 'glasses', id: 'heart-glasses', name: '하트 안경', price: SMALL },
  { slot: 'glasses', id: 'mustache', name: '콧수염', price: SMALL },
  { slot: 'outfit', id: 'hoodie', name: '후드티', price: MIDDLE },
  { slot: 'outfit', id: 'tracksuit', name: '체육복', price: MIDDLE },
  { slot: 'outfit', id: 'uniform', name: '교복', price: MIDDLE },
  { slot: 'outfit', id: 'pajamas', name: '잠옷', price: MIDDLE },
  { slot: 'outfit', id: 'overalls', name: '멜빵바지', price: MIDDLE },
  { slot: 'outfit', id: 'raincoat', name: '우비', price: MIDDLE },
  { slot: 'outfit', id: 'padding', name: '패딩', price: MIDDLE },
  { slot: 'outfit', id: 'bee', name: '꿀벌 옷', price: MIDDLE },
  { slot: 'place', id: 'meadow', name: '들판', price: 0 },
  { slot: 'place', id: 'beach', name: '바닷가', price: LARGE },
  { slot: 'place', id: 'forest', name: '가을 숲', price: LARGE },
  { slot: 'place', id: 'snow', name: '눈밭', price: LARGE },
  { slot: 'place', id: 'night', name: '밤 캠프', price: LARGE },
] satisfies CatalogItem[]
