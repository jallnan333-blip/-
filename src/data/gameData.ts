import {
  IngredientCard,
  PizzaRecipe,
  ItemCard,
  NewsCard,
  StaffCard,
  BoardTile,
} from '../types/game';

// -------------------------------------------------------------
// [재료 카드 데이터베이스]
// -------------------------------------------------------------
export const INGREDIENT_CARDS: Omit<IngredientCard, 'id'>[] = [
  // 1. 도우
  {
    name: '오리지널 도우',
    category: 'dough',
    isRare: false,
    icon: '🥖',
    description: '가장 기본적이고 쫄깃한 숙성 생도우',
  },
  {
    name: '씬 도우',
    category: 'dough',
    isRare: false,
    icon: '🫓',
    description: '바삭하고 얇아서 토핑의 맛을 살려주는 도우',
  },
  {
    name: '[희귀] 치즈크러스트 도우',
    category: 'dough',
    isRare: true,
    icon: '🧀',
    description: '엣지 속에 고소한 스트링치즈가 듬뿍! (+5점 보너스)',
  },
  {
    name: '[희귀] 고구마무스 도우',
    category: 'dough',
    isRare: true,
    icon: '🍠',
    description: '달콤하고 부드러운 해남 고구마무스 엣지 (+5점 보너스)',
  },

  // 2. 소스
  {
    name: '토마토 소스',
    category: 'sauce',
    isRare: false,
    icon: '🍅',
    description: '신선한 토마토와 허브로 졸여낸 클래식 소스',
  },
  {
    name: '크림 소스',
    category: 'sauce',
    isRare: false,
    icon: '🥛',
    description: '진하고 부드러운 생크림 베이스의 화이트 소스',
  },
  {
    name: '바베큐 소스',
    category: 'sauce',
    isRare: false,
    icon: '🥫',
    description: '훈제 향과 달콤 짭조름함이 어우러진 특제 BBQ 소스',
  },
  {
    name: '[희귀] 트러플 바질 페스토',
    category: 'sauce',
    isRare: true,
    icon: '🌿',
    description: '풍미 넘치는 고급 트러플과 생바질 소스 (+5점 보너스)',
  },

  // 3. 고기 / 해산물
  {
    name: '페퍼로니',
    category: 'meat',
    isRare: false,
    icon: '🍕',
    description: '매콤 짭짤한 정통 살라미 햄',
  },
  {
    name: '베이컨',
    category: 'meat',
    isRare: false,
    icon: '🥓',
    description: '바삭하게 구워내 기름진 풍미를 더하는 훈제 베이컨',
  },
  {
    name: '불고기',
    category: 'meat',
    isRare: false,
    icon: '🥩',
    description: '달콤한 양념에 잰 한국인의 소울 고기 토핑',
  },
  {
    name: '소세지',
    category: 'meat',
    isRare: false,
    icon: '🌭',
    description: '탱글탱글 씹히는 육즙 가득 수제 소시지',
  },
  {
    name: '새우',
    category: 'meat',
    isRare: false,
    icon: '🦐',
    description: '탱글탱글한 식감의 고급 바다 새우',
  },

  // 4. 야채 / 기타
  {
    name: '모짜렐라 치즈',
    category: 'veg',
    isRare: false,
    icon: '🧀',
    description: '쭉 늘어나는 피자의 핵심 자연산 모짜렐라',
  },
  {
    name: '양파',
    category: 'veg',
    isRare: false,
    icon: '🧅',
    description: '구우면 단맛이 배가되는 아삭한 양파',
  },
  {
    name: '피망',
    category: 'veg',
    isRare: false,
    icon: '🫑',
    description: '알록달록 산뜻한 향기를 주는 청피망',
  },
  {
    name: '버섯',
    category: 'veg',
    isRare: false,
    icon: '🍄',
    description: '은은한 흙내음과 쫄깃한 식감의 양송이버섯',
  },
  {
    name: '블랙 올리브',
    category: 'veg',
    isRare: false,
    icon: '🫒',
    description: '지중해 풍미의 짭짤하고 고소한 블랙 올리브',
  },
  {
    name: '감자',
    category: 'veg',
    isRare: false,
    icon: '🥔',
    description: '포슬포슬 부드럽게 익힌 웨지 감자',
  },
  {
    name: '파인애플',
    category: 'veg',
    isRare: false,
    icon: '🍍',
    description: '상큼하고 달콤한 열대 과일 토핑',
  },

  // 5. 희귀 토핑 (낮은 확률로 재료 덱에서 등장, 기본 재료 대체 +5점 보너스)
  {
    name: '[희귀] 부라타 모짜렐라 치즈',
    baseName: '모짜렐라 치즈',
    category: 'veg',
    isRare: true,
    icon: '🧀',
    description: '고소하고 크리미한 프리미엄 모짜렐라 (+5점 보너스)',
  },
  {
    name: '[희귀] 이베리코 베이컨',
    baseName: '베이컨',
    category: 'meat',
    isRare: true,
    icon: '🥓',
    description: '풍미가 일품인 최고급 숙성 베이컨 (+5점 보너스)',
  },
  {
    name: '[희귀] 트러플 양송이버섯',
    baseName: '버섯',
    category: 'veg',
    isRare: true,
    icon: '🍄',
    description: '송로버섯 향이 배어든 최상급 버섯 (+5점 보너스)',
  },
  {
    name: '[희귀] 킹타이거 새우',
    baseName: '새우',
    category: 'meat',
    isRare: true,
    icon: '🦐',
    description: '압도적인 크기의 탱글한 특대 새우 (+5점 보너스)',
  },
];

// -------------------------------------------------------------
// [피자 레시피 데이터베이스] (8종)
// -------------------------------------------------------------
export const PIZZA_RECIPES: PizzaRecipe[] = [
  {
    id: 'recipe_1',
    name: '클래식 치즈 피자',
    points: 10,
    icon: '🧀',
    description: '도우 + 토마토 소스 + 모짜렐라 치즈 2장',
    requirements: [
      { name: '도우', count: 1, matchType: 'category_dough' },
      { name: '토마토 소스', count: 1, matchType: 'exact' },
      { name: '모짜렐라 치즈', count: 2, matchType: 'exact' },
    ],
  },
  {
    id: 'recipe_2',
    name: '버섯 피자',
    points: 12,
    icon: '🍄',
    description: '도우 + 크림 소스(또는 토마토) + 모짜렐라 치즈 + 버섯 2장',
    requirements: [
      { name: '도우', count: 1, matchType: 'category_dough' },
      { name: '크림 또는 토마토 소스', count: 1, matchType: 'cream_or_tomato' },
      { name: '모짜렐라 치즈', count: 1, matchType: 'exact' },
      { name: '버섯', count: 2, matchType: 'exact' },
    ],
  },
  {
    id: 'recipe_3',
    name: '페퍼로니 피자',
    points: 12,
    icon: '🍕',
    description: '도우 + 토마토 소스 + 모짜렐라 치즈 + 페퍼로니',
    requirements: [
      { name: '도우', count: 1, matchType: 'category_dough' },
      { name: '토마토 소스', count: 1, matchType: 'exact' },
      { name: '모짜렐라 치즈', count: 1, matchType: 'exact' },
      { name: '페퍼로니', count: 1, matchType: 'exact' },
    ],
  },
  {
    id: 'recipe_4',
    name: '하와이안 피자',
    points: 14,
    icon: '🍍',
    description: '도우 + 토마토 소스 + 모짜렐라 치즈 + 베이컨 + 파인애플',
    requirements: [
      { name: '도우', count: 1, matchType: 'category_dough' },
      { name: '토마토 소스', count: 1, matchType: 'exact' },
      { name: '모짜렐라 치즈', count: 1, matchType: 'exact' },
      { name: '베이컨', count: 1, matchType: 'exact' },
      { name: '파인애플', count: 1, matchType: 'exact' },
    ],
  },
  {
    id: 'recipe_5',
    name: '베이컨 포테이토',
    points: 16,
    icon: '🥔',
    description: '도우 + 크림 소스 + 모짜렐라 치즈 + 베이컨 + 감자',
    requirements: [
      { name: '도우', count: 1, matchType: 'category_dough' },
      { name: '크림 소스', count: 1, matchType: 'exact' },
      { name: '모짜렐라 치즈', count: 1, matchType: 'exact' },
      { name: '베이컨', count: 1, matchType: 'exact' },
      { name: '감자', count: 1, matchType: 'exact' },
    ],
  },
  {
    id: 'recipe_6',
    name: '슈프림',
    points: 18,
    icon: '👑',
    description: '도우 + 토마토 소스 + 모짜렐라 치즈 + 페퍼로니 + 양파 + 피망',
    requirements: [
      { name: '도우', count: 1, matchType: 'category_dough' },
      { name: '토마토 소스', count: 1, matchType: 'exact' },
      { name: '모짜렐라 치즈', count: 1, matchType: 'exact' },
      { name: '페퍼로니', count: 1, matchType: 'exact' },
      { name: '양파', count: 1, matchType: 'exact' },
      { name: '피망', count: 1, matchType: 'exact' },
    ],
  },
  {
    id: 'recipe_7',
    name: '갈릭 불고기',
    points: 20,
    icon: '🥩',
    description: '도우 + 바베큐 소스 + 모짜렐라 치즈 + 불고기 + 양파 + 버섯',
    requirements: [
      { name: '도우', count: 1, matchType: 'category_dough' },
      { name: '바베큐 소스', count: 1, matchType: 'exact' },
      { name: '모짜렐라 치즈', count: 1, matchType: 'exact' },
      { name: '불고기', count: 1, matchType: 'exact' },
      { name: '양파', count: 1, matchType: 'exact' },
      { name: '버섯', count: 1, matchType: 'exact' },
    ],
  },
  {
    id: 'recipe_8',
    name: '쉬림프 킹',
    points: 25,
    icon: '🦐',
    description: '도우 + 소스(아무거나 1개) + 모짜렐라 치즈 + 새우 2장 + 피망 + 블랙 올리브',
    requirements: [
      { name: '도우', count: 1, matchType: 'category_dough' },
      { name: '소스(아무거나)', count: 1, matchType: 'category_sauce' },
      { name: '모짜렐라 치즈', count: 1, matchType: 'exact' },
      { name: '새우', count: 2, matchType: 'exact' },
      { name: '피망', count: 1, matchType: 'exact' },
      { name: '블랙 올리브', count: 1, matchType: 'exact' },
    ],
  },
];

// -------------------------------------------------------------
// [아이템 카드 데이터베이스] (찬스 칸, 9종)
// -------------------------------------------------------------
export const ITEM_CARDS: ItemCard[] = [
  // 공격
  {
    id: 'item_recipe_theft',
    name: '레시피 도난',
    type: 'attack',
    icon: '🕵️',
    description: '상대방의 손패에서 재료 1장을 지정하여 강탈합니다.',
  },
  {
    id: 'item_hygiene_report',
    name: '위생 신고',
    type: 'attack',
    icon: '🚨',
    description: '상대방을 즉시 위생 단속 감옥으로 보냅니다.',
  },
  {
    id: 'item_discard_ingredient',
    name: '재료 폐기',
    type: 'attack',
    icon: '🗑️',
    description: '상대방의 손패 중 재료 1장을 무작위로 삭제시킵니다.',
  },
  // 방어 / 유틸
  {
    id: 'item_pay_fine',
    name: '벌금 납부',
    type: 'defense',
    icon: '💰',
    description: '감옥에 갇혔을 때 즉시 석방되거나, 감옥행을 방어합니다.',
  },
  {
    id: 'item_shield',
    name: '방어막',
    type: 'defense',
    icon: '🛡️',
    description: '상대방의 모든 공격 아이템을 1회 무효화합니다.',
  },
  {
    id: 'item_bike_delivery',
    name: '오토바이 배달',
    type: 'defense',
    icon: '🛵',
    description: '다음 주사위를 굴린 후 이동할 칸 수가 +3칸 증가합니다.',
  },
  // 조작
  {
    id: 'item_recipe_swap',
    name: '레시피 스틸',
    type: 'manipulation',
    icon: '🔄',
    description: '나와 상대방의 현재 목표 레시피를 맞바꿉니다.',
  },
  {
    id: 'item_bad_customer',
    name: '진상 손님',
    type: 'manipulation',
    icon: '👿',
    description: '상대방의 목표 레시피를 새로운 무작위 레시피로 강제 교체합니다.',
  },
  {
    id: 'item_menu_renewal',
    name: '메뉴 리뉴얼',
    type: 'manipulation',
    icon: '📜',
    description: '내 목표 레시피를 버리고 새로운 무작위 레시피 1장을 뽑습니다.',
  },
];

// -------------------------------------------------------------
// [뉴스 특보 데이터베이스] (12종)
// -------------------------------------------------------------
export const NEWS_CARDS: NewsCard[] = [
  // 글로벌 (전원)
  {
    id: 'news_global_1',
    name: '가축 폐사',
    scope: 'global',
    headline: '축산 농가 비상! 전원 고기류 전량 폐기!',
    icon: '🥩',
    description: '모든 플레이어가 보유한 고기류(페퍼로니/베이컨/불고기/소세지/새우)를 전량 버립니다.',
  },
  {
    id: 'news_global_2',
    name: '버섯 폭등',
    scope: 'global',
    headline: '버섯 귀족화! 전원 버섯 전량 폐기!',
    icon: '🍄',
    description: '모든 플레이어가 보유한 버섯 카드를 전량 버립니다.',
  },
  {
    id: 'news_global_3',
    name: '밀가루 파동',
    scope: 'global',
    headline: '곡물 수급 비상! 전원 도우 1장씩 폐기!',
    icon: '🌾',
    description: '모든 플레이어가 보유한 도우 재료 1장을 폐기합니다.',
  },
  {
    id: 'news_global_4',
    name: '치즈 대란',
    scope: 'global',
    headline: '목장 파업! 전원 치즈 1장 폐기!',
    icon: '🧀',
    description: '모든 플레이어가 보유한 모짜렐라 치즈 1장을 폐기합니다.',
  },
  {
    id: 'news_global_5',
    name: '토마토 풍년',
    scope: 'global',
    headline: '토마토 축제 열려! 전원 토마토 소스 1장 획득!',
    icon: '🍅',
    description: '모든 플레이어가 토마토 소스 재료 카드 1장씩을 무료 획득합니다.',
  },
  {
    id: 'news_global_6',
    name: '배달앱 다운',
    scope: 'global',
    headline: '배달 플랫폼 마비! 다음 턴 전원 주사위 1개만!',
    icon: '📱',
    description: '다음 턴에 모든 플레이어는 주사위를 1개만 굴립니다.',
  },

  // 지역 (본인만)
  {
    id: 'news_local_7',
    name: '정전',
    scope: 'local',
    headline: '우리 가게 깜깜! 본인 재료 1장 랜덤 폐기!',
    icon: '⚡',
    description: '내 손패 중 재료 카드 1장이 무작위로 상해서 버려집니다.',
  },
  {
    id: 'news_local_8',
    name: '냉장고 고장',
    scope: 'local',
    headline: '쇼케이스 고장! 본인 재료 절반 폐기!',
    icon: '❄️',
    description: '내 보유 재료 중 절반(내림)이 상해서 폐기 처리됩니다.',
  },
  {
    id: 'news_local_9',
    name: '위생 단속',
    scope: 'local',
    headline: '위생점검 적발! 즉시 위생 단속 감옥으로 이동!',
    icon: '🚨',
    description: '즉시 위생 단속 감옥으로 끌려가 2턴 동안 영업 정지됩니다.',
  },
  {
    id: 'news_local_10',
    name: '단골 손님',
    scope: 'local',
    headline: '단골 손님의 선물! 버려진 덱에서 재료 1장 획득!',
    icon: '🎁',
    description: '버려진 재료 카드 더미에서 1장을 주워옵니다.',
  },
  {
    id: 'news_local_11',
    name: '인플루언서 방문',
    scope: 'local',
    headline: '유명 맛집 유튜버 방문! 다음 피자 완성 시 +5점!',
    icon: '📸',
    description: '다음 피자를 완성하여 판매할 때 매출 보너스 +5점을 추가 획득합니다.',
  },
  {
    id: 'news_local_12',
    name: '비법 소스 전수',
    scope: 'local',
    headline: '이탈리아 장인의 비법! 조커 토큰 1개 획득!',
    icon: '⭐',
    description: '어떤 일반 재료로도 대체 가능한 [조커 토큰] 1개를 획득합니다.',
  },
];

// -------------------------------------------------------------
// [알바생 패시브 데이터베이스] (12종)
// -------------------------------------------------------------
export const STAFF_CARDS: StaffCard[] = [
  {
    id: 'staff_1',
    name: '열혈 배달부',
    title: '스피드 러너',
    icon: '🏃',
    passiveName: '부스터 가동',
    description: '주사위 더블(Double)이 나오면 보너스로 재료 1장을 추가 드로우합니다.',
  },
  {
    id: 'staff_2',
    name: '재료 손질 달인',
    title: '칼잡이',
    icon: '🔪',
    passiveName: '칼질의 예술',
    description: '버섯을 획득할 때마다 단짝 토핑인 소세지 1장을 무료로 함께 획득합니다.',
  },
  {
    id: 'staff_3',
    name: '전단지 알바생',
    title: '홍보 요정',
    icon: '📢',
    passiveName: '오픈 이벤트',
    description: 'START 칸을 통과하거나 도착할 때 도우 1장과 소스 1장을 모두 획득합니다.',
  },
  {
    id: 'staff_4',
    name: '야채 도매상 아들',
    title: '가락시장 큰손',
    icon: '🥬',
    passiveName: '덤 얹어주기',
    description: '야채 토핑(양파/피망/버섯)을 획득할 때마다 재료 1장을 더 뽑습니다.',
  },
  {
    id: 'staff_5',
    name: '창고 정리 알바',
    title: '테트리스 장인',
    icon: '📦',
    passiveName: '공간 압축',
    description: '재료 보유 한도가 기본 10장에서 12장으로 증가합니다 (총 14장).',
  },
  {
    id: 'staff_6',
    name: '위생 청결 매니저',
    title: '클린 마스터',
    icon: '🧼',
    passiveName: '방역 쉴드',
    description: '게임 중 1회 한정으로 재해(특보 재해) 효과를 무시하거나 감옥행을 면제합니다.',
  },
  {
    id: 'staff_7',
    name: '진상 대처 반장',
    title: '강철 멘탈',
    icon: '🥊',
    passiveName: '철벽 방어',
    description: '상대방의 모든 공격형 아이템 카드(도난/위생신고/폐기)에 대해 완전 면역입니다.',
  },
  {
    id: 'staff_8',
    name: '퀵서비스 에이스',
    title: '네비게이션',
    icon: '🧭',
    passiveName: '유연한 주행',
    description: '주사위 이동 시 최종 도착 칸을 기준점의 -1, 0, +1 중에서 직접 선택할 수 있습니다.',
  },
  {
    id: 'staff_9',
    name: '능구렁이 매니저',
    title: '줍줍의 제왕',
    icon: '🦊',
    passiveName: '알짜 수거',
    description: '다른 플레이어가 피자를 완성할 때마다 버려진 재료 더미에서 1장을 공짜로 가져옵니다.',
  },
  {
    id: 'staff_10',
    name: '짠돌이 점장',
    title: '재활용 장인',
    icon: '💸',
    passiveName: '재료 아끼기',
    description: '피자를 완성할 때 사용한 재료 중 1장을 버리지 않고 그대로 회수합니다.',
  },
  {
    id: 'staff_11',
    name: '황금 화덕 장인',
    title: '피자 명장',
    icon: '🔥',
    passiveName: '장인의 손길',
    description: '[오리지널 도우]를 사용하여 피자를 완성하면 매출 점수 +3점을 추가로 받습니다.',
  },
  {
    id: 'staff_12',
    name: '경쟁사 스파이',
    title: '비밀 요원',
    icon: '🕵️',
    passiveName: '기밀 탐지',
    description: '이동 후 다른 플레이어와 정확히 같은 칸에 도착하면 상대의 재료 1장을 강탈합니다.',
  },
];

// -------------------------------------------------------------
// [보드판 24칸 배열 데이터 (시계 방향 0~23)]
// -------------------------------------------------------------
export const BOARD_TILES: BoardTile[] = [
  // 0: START (코너1)
  {
    index: 0,
    name: 'START 본점',
    type: 'start',
    icon: '🏁',
    description: '통과/도착 시 도우·소스 또는 모짜렐라 치즈 중 1개 선택 획득',
    colorClass: 'from-amber-500 to-orange-500 text-white',
    isCorner: true,
  },
  // 1: 재료 마켓
  {
    index: 1,
    name: '재료 마켓',
    type: 'ingredient_market',
    icon: '🛒',
    description: '신선한 재료 카드 1장 랜덤 획득',
    colorClass: 'from-emerald-400 to-teal-500 text-white',
  },
  // 2: 찬스
  {
    index: 2,
    name: '찬스',
    type: 'chance',
    icon: '❓',
    description: '전략적인 아이템 카드 1장 획득',
    colorClass: 'from-purple-500 to-indigo-600 text-white',
  },
  // 3: 지역 특보
  {
    index: 3,
    name: '지역 특보',
    type: 'local_news',
    icon: '📰',
    description: '나에게만 적용되는 긴급 소식 발생',
    colorClass: 'from-blue-400 to-sky-500 text-white',
  },
  // 4: 재료 마켓
  {
    index: 4,
    name: '재료 마켓',
    type: 'ingredient_market',
    icon: '🛒',
    description: '신선한 재료 카드 1장 랜덤 획득',
    colorClass: 'from-emerald-400 to-teal-500 text-white',
  },
  // 5: 글로벌 특보
  {
    index: 5,
    name: '글로벌 특보',
    type: 'global_news',
    icon: '🌍',
    description: '모든 플레이어에게 적용되는 대형 뉴스',
    colorClass: 'from-red-500 to-rose-600 text-white',
  },
  // 6: 위생 단속 감옥 (코너2)
  {
    index: 6,
    name: '위생 단속 감옥',
    type: 'prison',
    icon: '🚨',
    description: '영업 정지 2턴! (더블/벌금 카드로 탈출 가능)',
    colorClass: 'from-slate-700 to-zinc-800 text-white',
    isCorner: true,
  },
  // 7: 재료 마켓
  {
    index: 7,
    name: '재료 마켓',
    type: 'ingredient_market',
    icon: '🛒',
    description: '신선한 재료 카드 1장 랜덤 획득',
    colorClass: 'from-emerald-400 to-teal-500 text-white',
  },
  // 8: 찬스
  {
    index: 8,
    name: '찬스',
    type: 'chance',
    icon: '❓',
    description: '전략적인 아이템 카드 1장 획득',
    colorClass: 'from-purple-500 to-indigo-600 text-white',
  },
  // 9: 글로벌 특보
  {
    index: 9,
    name: '글로벌 특보',
    type: 'global_news',
    icon: '🌍',
    description: '모든 플레이어에게 적용되는 대형 뉴스',
    colorClass: 'from-red-500 to-rose-600 text-white',
  },
  // 10: 지역 특보
  {
    index: 10,
    name: '지역 특보',
    type: 'local_news',
    icon: '📰',
    description: '나에게만 적용되는 긴급 소식 발생',
    colorClass: 'from-blue-400 to-sky-500 text-white',
  },
  // 11: 재료 마켓
  {
    index: 11,
    name: '재료 마켓',
    type: 'ingredient_market',
    icon: '🛒',
    description: '신선한 재료 카드 1장 랜덤 획득',
    colorClass: 'from-emerald-400 to-teal-500 text-white',
  },
  // 12: 피자 페스티벌 무료주차장 (코너3)
  {
    index: 12,
    name: '피자 페스티벌',
    type: 'festival',
    icon: '🎪',
    description: '원하는 일반 토핑 재료 1장 직접 선택 획득!',
    colorClass: 'from-yellow-400 to-amber-500 text-white',
    isCorner: true,
  },
  // 13: 찬스
  {
    index: 13,
    name: '찬스',
    type: 'chance',
    icon: '❓',
    description: '전략적인 아이템 카드 1장 획득',
    colorClass: 'from-purple-500 to-indigo-600 text-white',
  },
  // 14: 재료 마켓
  {
    index: 14,
    name: '재료 마켓',
    type: 'ingredient_market',
    icon: '🛒',
    description: '신선한 재료 카드 1장 랜덤 획득',
    colorClass: 'from-emerald-400 to-teal-500 text-white',
  },
  // 15: 지역 특보
  {
    index: 15,
    name: '지역 특보',
    type: 'local_news',
    icon: '📰',
    description: '나에게만 적용되는 긴급 소식 발생',
    colorClass: 'from-blue-400 to-sky-500 text-white',
  },
  // 16: 재료 마켓
  {
    index: 16,
    name: '재료 마켓',
    type: 'ingredient_market',
    icon: '🛒',
    description: '신선한 재료 카드 1장 랜덤 획득',
    colorClass: 'from-emerald-400 to-teal-500 text-white',
  },
  // 17: 글로벌 특보
  {
    index: 17,
    name: '글로벌 특보',
    type: 'global_news',
    icon: '🌍',
    description: '모든 플레이어에게 적용되는 대형 뉴스',
    colorClass: 'from-red-500 to-rose-600 text-white',
  },
  // 18: 인력 사무소 (코너4)
  {
    index: 18,
    name: '인력 사무소',
    type: 'staff_office',
    icon: '💼',
    description: '알바생 1명 드로우 후 교체 또는 유지 선택',
    colorClass: 'from-cyan-500 to-blue-600 text-white',
    isCorner: true,
  },
  // 19: 재료 마켓
  {
    index: 19,
    name: '재료 마켓',
    type: 'ingredient_market',
    icon: '🛒',
    description: '신선한 재료 카드 1장 랜덤 획득',
    colorClass: 'from-emerald-400 to-teal-500 text-white',
  },
  // 20: 지역 특보
  {
    index: 20,
    name: '지역 특보',
    type: 'local_news',
    icon: '📰',
    description: '나에게만 적용되는 긴급 소식 발생',
    colorClass: 'from-blue-400 to-sky-500 text-white',
  },
  // 21: 찬스
  {
    index: 21,
    name: '찬스',
    type: 'chance',
    icon: '❓',
    description: '전략적인 아이템 카드 1장 획득',
    colorClass: 'from-purple-500 to-indigo-600 text-white',
  },
  // 22: 글로벌 특보
  {
    index: 22,
    name: '글로벌 특보',
    type: 'global_news',
    icon: '🌍',
    description: '모든 플레이어에게 적용되는 대형 뉴스',
    colorClass: 'from-red-500 to-rose-600 text-white',
  },
  // 23: 재료 마켓
  {
    index: 23,
    name: '재료 마켓',
    type: 'ingredient_market',
    icon: '🛒',
    description: '신선한 재료 카드 1장 랜덤 획득',
    colorClass: 'from-emerald-400 to-teal-500 text-white',
  },
];

// Helper to create uniquely ID'd cards
let uniqueCardCounter = 1000;
export function createIngredientCard(rawCard: Omit<IngredientCard, 'id'>): IngredientCard {
  return {
    ...rawCard,
    id: `ing_${++uniqueCardCounter}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
  };
}

// Fisher-Yates unbiased shuffle
export function shuffleArray<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Builds the random ingredient card deck:
 * - Dough and sauce are excluded (they are obtained from the START tile).
 * - Common toppings (meat/veg) appear 4 copies each (+1 extra mozzarella = 49 cards) for diverse variety.
 * - Rare toppings appear 1 copy each (4 cards total, ~7.5% low rare drop rate).
 */
export function createIngredientDeck(): IngredientCard[] {
  const deck: IngredientCard[] = [];
  const toppingCards = INGREDIENT_CARDS.filter(
    (c) => c.category !== 'dough' && c.category !== 'sauce'
  );

  toppingCards.forEach((card) => {
    if (card.isRare) {
      deck.push(createIngredientCard(card));
    } else {
      const copies = card.name === '모짜렐라 치즈' ? 5 : 4;
      for (let i = 0; i < copies; i++) {
        deck.push(createIngredientCard(card));
      }
    }
  });

  return shuffleArray(deck);
}
