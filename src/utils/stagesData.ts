export interface StageConcept {
  id: string;
  theme: 'teenieping' | 'heroes';
  overallRound: number; // 1 to 50
  stage: number; // 1 to 10
  round: number; // 1 to 5
  title: string;
  description: string;
  ready: boolean;
  originalImage?: string;
  diffImage?: string;
  differences?: Array<{
    leftX: number;
    leftY: number;
    rightX: number;
    rightY: number;
    radius: number;
    description: string;
  }>;
}

// 🧚‍♀️ [테마 1] 티니핑 스타일: 마법과 디저트, 환상의 세계 (50개)
export const TEENIEPING_50_STAGES: Omit<StageConcept, 'theme' | 'stage' | 'round'>[] = [
  { id: 'tp_1', overallRound: 1, title: '구름 위 놀이공원', description: '솜사탕 구름 위에서 별빛 관람차와 캔디 회전목마를 타는 요정들', ready: true, originalImage: '/assets/theme1_01_cloud_amusement_park.jpg', diffImage: '/assets/theme1_01_cloud_amusement_park_diff.jpg' },
  { id: 'tp_2', overallRound: 2, title: '과자 숲속 캠핑', description: '거대한 초코파이 텐트와 마시멜로 모닥불 주변에 모인 요정들', ready: true, originalImage: '/assets/theme1_02_cookie_camping.jpg', diffImage: '/assets/theme1_02_cookie_camping_diff.jpg' },
  { id: 'tp_3', overallRound: 3, title: '마카롱 티파티', description: '층층이 쌓인 거대한 마카롱 섬에서 열리는 오후의 홍차 파티', ready: true, originalImage: '/assets/theme1_03_macaron_teaparty.jpg', diffImage: '/assets/theme1_03_macaron_teaparty_diff.jpg' },
  { id: 'tp_4', overallRound: 4, title: '은하수 뱃놀이', description: '반짝이는 은하수 강물 위에서 초승달 보트를 타고 노를 젓는 모습', ready: true, originalImage: '/assets/theme1_04_milkyway_boating.jpg', diffImage: '/assets/theme1_04_milkyway_boating_diff.jpg' },
  { id: 'tp_5', overallRound: 5, title: '무지개 미끄럼틀', description: '무지개 미끄럼틀을 타고 별가루 웅덩이로 다이빙하는 요정들', ready: true, originalImage: '/assets/theme1_05_rainbow_slide.jpg', diffImage: '/assets/theme1_05_rainbow_slide_diff.jpg' },
  { id: 'tp_6', overallRound: 6, title: '찻잔 목욕탕', description: '거대한 빈티지 찻잔 속에서 딸기향 거품 목욕을 즐기는 모습', ready: true, originalImage: '/assets/theme1_06_teacup_bath.jpg', diffImage: '/assets/theme1_06_teacup_bath_diff.jpg' },
  { id: 'tp_7', overallRound: 7, title: '크리스탈 동굴 탐험', description: '다채롭게 빛나는 보석 동굴에서 야광 랜턴을 들고 탐험하는 요정들', ready: true, originalImage: '/assets/theme1_07_crystal_cave.jpg', diffImage: '/assets/theme1_07_crystal_cave_diff.jpg' },
  { id: 'tp_8', overallRound: 8, title: '해바라기 미로 정원', description: '요정 키보다 훨씬 큰 해바라기 미로에서 숨바꼭질하는 풍경', ready: true, originalImage: '/assets/theme1_08_sunflower_maze.jpg', diffImage: '/assets/theme1_08_sunflower_maze_diff.jpg' },
  { id: 'tp_9', overallRound: 9, title: '민들레 비행', description: '거대한 민들레 홀씨를 열기구처럼 타고 하늘을 나는 요정들', ready: true, originalImage: '/assets/theme1_09_dandelion_flight.jpg', diffImage: '/assets/theme1_09_dandelion_flight_diff.jpg' },
  { id: 'tp_10', overallRound: 10, title: '초승달 낚시터', description: '밤하늘 초승달 끝에 앉아 반짝이는 별조각을 낚시하는 모습', ready: true, originalImage: '/assets/theme1_10_crescent_fishing.jpg', diffImage: '/assets/theme1_10_crescent_fishing_diff.jpg' },
  { id: 'tp_11', overallRound: 11, title: '마법의 빵집', description: '거대한 오븐에서 갓 구운 식빵 침대 위로 뛰어오르는 요정들', ready: true, originalImage: '/assets/theme1_11_magic_bakery.jpg', diffImage: '/assets/theme1_11_magic_bakery_diff.jpg' },
  { id: 'tp_12', overallRound: 12, title: '바닷속 진주 궁전', description: '인어 꼬리를 단 요정들이 조개껍데기 침대에서 노는 산호초 마을', ready: true, originalImage: '/assets/theme1_12_underwater_palace.jpg', diffImage: '/assets/theme1_12_underwater_palace_diff.jpg' },
  { id: 'tp_13', overallRound: 13, title: '토마토 농장 수확', description: '거대한 방울토마토를 마차에 싣고 영차영차 끄는 요정들', ready: true, originalImage: '/assets/theme1_13_tomato_harvest.jpg', diffImage: '/assets/theme1_13_tomato_harvest_diff.jpg' },
  { id: 'tp_14', overallRound: 14, title: '숲속 음악회', description: '나뭇잎 바이올린과 도토리 북을 연주하는 숲속 밴드', ready: true, originalImage: '/assets/theme1_14_forest_concert.jpg', diffImage: '/assets/theme1_14_forest_concert_diff.jpg' },
  { id: 'tp_15', overallRound: 15, title: '우주 정거장', description: '장난감 로켓과 사탕 행성들 사이를 무중력으로 떠다니는 요정들', ready: true, originalImage: '/assets/theme1_15_space_station.jpg', diffImage: '/assets/theme1_15_space_station_diff.jpg' },
  { id: 'tp_16', overallRound: 16, title: '단풍잎 서핑', description: '가을 숲의 작은 계곡에서 붉은 단풍잎을 타고 서핑하는 모습', ready: true, originalImage: '/assets/theme1_16_maple_surfing.jpg', diffImage: '/assets/theme1_16_maple_surfing_diff.jpg' },
  { id: 'tp_17', overallRound: 17, title: '눈꽃 요새', description: '각설탕으로 성벽을 쌓고 눈싸움을 하는 겨울 요정들', ready: true, originalImage: '/assets/theme1_17_snow_fortress.jpg', diffImage: '/assets/theme1_17_snow_fortress_diff.jpg' },
  { id: 'tp_18', overallRound: 18, title: '마법 물약 교실', description: '빛나는 플라스크 안에서 보라색 거품이 넘쳐흐르는 연금술 수업', ready: true, originalImage: '/assets/theme1_18_potion_classroom.jpg', diffImage: '/assets/theme1_18_potion_classroom_diff.jpg' },
  { id: 'tp_19', overallRound: 19, title: '버섯 하우스 마을', description: '알록달록한 독버섯 모양의 집들 사이로 반딧불이가 날아다니는 밤', ready: true, originalImage: '/assets/theme1_19_mushroom_village.jpg', diffImage: '/assets/theme1_19_mushroom_village_diff.jpg' },
  { id: 'tp_20', overallRound: 20, title: '장난감 기차 여행', description: '장난감 블록으로 만들어진 다리를 건너는 기차와 창밖의 요정들', ready: true, originalImage: '/assets/theme1_20_toy_train.jpg', diffImage: '/assets/theme1_20_toy_train_diff.jpg' },
  { id: 'tp_21', overallRound: 21, title: '팝콘 화산', description: '화산에서 마그마 대신 갓 튀겨진 팝콘이 터져 나오는 팝콘 마을', ready: true, originalImage: '/assets/theme1_21_popcorn_volcano.jpg', diffImage: '/assets/theme1_21_popcorn_volcano_diff.jpg' },
  { id: 'tp_22', overallRound: 22, title: '크리스마스 트리하우스', description: '트리 오너먼트 속에서 살아가는 겨울 요정들의 아지트', ready: true, originalImage: '/assets/theme1_22_christmas_treehouse.jpg', diffImage: '/assets/theme1_22_christmas_treehouse_diff.jpg' },
  { id: 'tp_23', overallRound: 23, title: '거대 피자 놀이터', description: '페퍼로니 트램펄린과 치즈 미끄럼틀이 있는 피자 행성', ready: true, originalImage: '/assets/theme1_23_pizza_playground.jpg', diffImage: '/assets/theme1_23_pizza_playground_diff.jpg' },
  { id: 'tp_24', overallRound: 24, title: '은빛 얼음 호수', description: '시럽이 얼어붙은 핑크빛 호수 위에서 스케이트를 타는 요정들', ready: true, originalImage: '/assets/theme1_24_silver_ice_lake.jpg', diffImage: '/assets/theme1_24_silver_ice_lake_diff.jpg' },
  { id: 'tp_25', overallRound: 25, title: '우산 속 피난처', description: '비 오는 날, 거대한 버섯우산 아래 모여 따뜻한 코코아를 마시는 모습', ready: true, originalImage: '/assets/theme1_25_umbrella_shelter.jpg', diffImage: '/assets/theme1_25_umbrella_shelter_diff.jpg' },
  { id: 'tp_26', overallRound: 26, title: '실타래 공방', description: '거대한 털실 뭉치들 사이에서 바늘을 창처럼 들고 노는 요정들', ready: true, originalImage: '/assets/theme1_26_yarn_workshop.jpg' },
  { id: 'tp_27', overallRound: 27, title: '반딧불이 랜턴 축제', description: '유리병 속에 반딧불이를 담아 들고 퍼레이드를 하는 밤의 숲', ready: true, originalImage: '/assets/theme1_27_firefly_festival.jpg' },
  { id: 'tp_28', overallRound: 28, title: '거미줄 하프', description: '이슬 맺힌 거미줄을 하프처럼 연주하는 숲속의 요정', ready: true, originalImage: '/assets/theme1_28_spiderweb_harp.jpg' },
  { id: 'tp_29', overallRound: 29, title: '책장 속 도서관', description: '두꺼운 양장본 책들 사이에 숨겨진 요정들만의 비밀 도서관', ready: true, originalImage: '/assets/theme1_29_bookshelf_library.jpg' },
  { id: 'tp_30', overallRound: 30, title: '오르골 무도회', description: '태엽이 돌아가는 앤틱 오르골 위에서 왈츠를 추는 요정들', ready: true, originalImage: '/assets/theme1_30_musicbox_ball.jpg' },
  { id: 'tp_31', overallRound: 31, title: '비눗방울 이동', description: '거대한 비눗방울 안에 들어가 둥둥 떠다니며 여행하는 모습', ready: true, originalImage: '/assets/theme1_31_bubble_travel.jpg' },
  { id: 'tp_32', overallRound: 32, title: '과일 빙수 산맥', description: '팥과 젤리가 굴러떨어지는 거대한 과일 빙수 산을 등반하는 요정들', ready: true, originalImage: '/assets/theme1_32_bingsu_mountain.jpg' },
  { id: 'tp_33', overallRound: 33, title: '물감 팔레트 공장', description: '요정들이 붓을 들고 무지개색 물감을 섞어 하늘을 칠하는 모습', ready: true, originalImage: '/assets/theme1_33_paint_palette.jpg' },
  { id: 'tp_34', overallRound: 34, title: '조약돌 징검다리', description: '개구리 연잎과 빛나는 조약돌을 밟고 호수를 건너는 요정들', ready: true, originalImage: '/assets/theme1_34_pebble_stepping_stones.jpg' },
  { id: 'tp_35', overallRound: 35, title: '모래성 궁전', description: '핑크빛 모래사장에 지어진 거대한 모래성에서 열리는 파티', ready: true, originalImage: '/assets/theme1_35_sandcastle_palace.jpg' },
  { id: 'tp_36', overallRound: 36, title: '아이스크림 협곡', description: '녹아내리는 아이스크림 절벽에서 숟가락으로 아이스크림을 캐는 모습', ready: true, originalImage: '/assets/theme1_36_icecream_canyon.jpg' },
  { id: 'tp_37', overallRound: 37, title: '별가루 청소부', description: '밤하늘에서 떨어진 별가루를 빗자루로 쓸어 담는 요정들', ready: true, originalImage: '/assets/theme1_37_stardust_sweeper.jpg' },
  { id: 'tp_38', overallRound: 38, title: '시계탑 내부', description: '톱니바퀴가 맞물려 돌아가는 시계탑 안에서 시계추를 타는 요정', ready: true, originalImage: '/assets/theme1_38_clocktower_interior.jpg' },
  { id: 'tp_39', overallRound: 39, title: '풍선껌 열기구', description: '거대한 풍선껌을 불어 열기구처럼 타고 하늘을 나는 모습', ready: true, originalImage: '/assets/theme1_39_bubblegum_hotairballoon.jpg' },
  { id: 'tp_40', overallRound: 40, title: '마법의 거울 방', description: '거울마다 다른 차원의 풍경이 비치는 신비로운 화장대 위', ready: true, originalImage: '/assets/theme1_40_magic_mirror_room.jpg' },
  { id: 'tp_41', overallRound: 41, title: '꽃잎 침대', description: '활짝 핀 튤립 꽃잎 속에 파묻혀 낮잠을 자는 요정들', ready: true, originalImage: '/assets/theme1_41_flower_petal_bed.jpg' },
  { id: 'tp_42', overallRound: 42, title: '종이배 경주', description: '장마철 물웅덩이에서 알록달록한 종이배를 타고 벌이는 레이싱', ready: true, originalImage: '/assets/theme1_42_paper_boat_race.jpg' },
  { id: 'tp_43', overallRound: 43, title: '젤리빈 광산', description: '동굴 속에서 형형색색 빛나는 젤리빈을 곡괭이로 캐는 요정 광부들', ready: true, originalImage: '/assets/theme1_43_jellybean_mine.jpg' },
  { id: 'tp_44', overallRound: 44, title: '호박 마차 대기소', description: '할로윈 호박으로 만든 마차들이 줄지어 있는 요정들의 정류장', ready: true, originalImage: '/assets/theme1_44_pumpkin_carriage_depot.jpg' },
  { id: 'tp_45', overallRound: 45, title: '솜털 구름 공장', description: '양털을 잣아 하늘의 구름을 만들어내는 구름 공장의 풍경', ready: true, originalImage: '/assets/theme1_45_fluffy_cloud_factory.jpg' },
  { id: 'tp_46', overallRound: 46, title: '나비 택시', description: '거대한 호랑나비 등에 안장을 얹고 비행하는 요정 기수들', ready: true, originalImage: '/assets/theme1_46_butterfly_taxi.jpg' },
  { id: 'tp_47', overallRound: 47, title: '수정 구슬 속 겨울', description: '스노우 글로브 안에서 눈사람을 만들고 있는 요정들', ready: true, originalImage: '/assets/theme1_47_snowglobe_winter.jpg' },
  { id: 'tp_48', overallRound: 48, title: '딸기잼 폭포', description: '폭포수처럼 쏟아지는 딸기잼을 병에 담고 있는 과일 요정들', ready: true, originalImage: '/assets/theme1_48_strawberry_jam_waterfall.jpg' },
  { id: 'tp_49', overallRound: 49, title: '동화책 속 탈출', description: '펼쳐진 동화책 페이지 밖으로 요정들이 마법처럼 튀어나오는 모습', ready: true, originalImage: '/assets/theme1_49_fairytale_book_escape.jpg' },
  { id: 'tp_50', overallRound: 50, title: '야광 버섯 정원', description: '밤이 되면 네온사인처럼 빛나는 버섯 숲에서의 축제', ready: true, originalImage: '/assets/theme1_50_bioluminescent_mushroom_garden.jpg' },
];

// 📜 [테마 2] 위인 테마: 역사와 판타지의 만남 (50개)
export const HEROES_50_STAGES: Omit<StageConcept, 'theme' | 'stage' | 'round'>[] = [
  { id: 'hr_1', overallRound: 1, title: '세종대왕의 별빛 서재', description: '하늘에 떠 있는 훈민정음 글자들이 별자리처럼 빛나는 천문학 서재', ready: true, originalImage: '/assets/sejong_library_original.jpg' },
  { id: 'hr_2', overallRound: 2, title: '단군할아버지의 신비한 숲', description: '곰과 호랑이가 책을 읽고 있는 마법의 신단수 아래 풍경', ready: true, originalImage: '/assets/theme2_02_dangun_sacred_forest.jpg' },
  { id: 'hr_3', overallRound: 3, title: '이순신 장군의 빛나는 바다', description: '파도 대신 은하수가 출렁이는 바다 위를 항해하는 황금 거북선', ready: true, originalImage: '/assets/stage2_original.jpg' },
  { id: 'hr_4', overallRound: 4, title: '신사임당의 살아있는 화폭', description: '병풍 속 초충도의 나비와 수박이 밖으로 튀어나와 날아다니는 정원', ready: true, originalImage: '/assets/theme2_04_shinsaimdang_garden.jpg' },
  { id: 'hr_5', overallRound: 5, title: '장영실의 톱니바퀴 공방', description: '하늘을 나는 물시계(자격루)와 마법의 톱니바퀴들이 돌아가는 연구실', ready: true, originalImage: '/assets/theme2_05_jangyeongsil_workshop.jpg' },
  { id: 'hr_6', overallRound: 6, title: '정조대왕의 환상 행차', description: '수천 개의 형형색색 청사초롱이 공중에 떠 있는 화성 행궁의 밤', ready: true, originalImage: '/assets/theme2_06_jeongjo_night_procession.jpg' },
  { id: 'hr_7', overallRound: 7, title: '유관순 열사의 무궁화 언덕', description: '수만 송이의 무궁화꽃이 스스로 빛을 내는 환상적인 평화의 들판', ready: true, originalImage: '/assets/theme2_07_ryugwansun_mugunghwa_hill.jpg' },
  { id: 'hr_8', overallRound: 8, title: '허준의 신비한 약초방', description: '공중에 둥둥 떠서 끓고 있는 약탕기와 병을 낫게 하는 빛나는 약초들', ready: true, originalImage: '/assets/theme2_08_heojun_herbal_apothecary.jpg' },
  { id: 'hr_9', overallRound: 9, title: '광개토대왕의 오로라 벌판', description: '불타는 갈기를 가진 신비한 말을 타고 오로라를 향해 달리는 모습', ready: true, originalImage: '/assets/theme2_09_gwanggaeto_aurora_plains.jpg' },
  { id: 'hr_10', overallRound: 10, title: '선덕여왕의 천문대', description: '첨성대 꼭대기에서 마법의 빛줄기가 우주로 뻗어나가는 신라의 밤하늘', ready: true, originalImage: '/assets/theme2_10_seondeok_cheomseongdae.jpg' },
  { id: 'hr_11', overallRound: 11, title: '장보고의 해저 무역선', description: '산호초와 인어들이 물건을 사러 오는 바닷속 거대한 유리 무역선', ready: true, originalImage: '/assets/theme2_11_jangbogo_underwater_ship.jpg' },
  { id: 'hr_12', overallRound: 12, title: '원효대사의 깨달음 동굴', description: '해골바가지 속 물이 영롱한 은하수 빛으로 빛나는 환상적인 동굴', ready: true, originalImage: '/assets/theme2_12_wonhyo_enlightenment_cave.jpg' },
  { id: 'hr_13', overallRound: 13, title: '김홍도의 마법 씨름판', description: '씨름을 구경하는 사람들 사이로 숲속의 요괴와 호랑이가 숨어있는 모습', ready: true, originalImage: '/assets/theme2_13_kimhongdo_magic_ssireum.jpg' },
  { id: 'hr_14', overallRound: 14, title: '안중근 의사의 자작나무 숲', description: '눈 내리는 자작나무 숲에서 손바닥 도장(단지장)이 붉게 빛나는 풍경', ready: true, originalImage: '/assets/theme2_14_ahnjunggeun_birch_forest.jpg' },
  { id: 'hr_15', overallRound: 15, title: '윤동주의 별 헤는 밤', description: '방 안 가득 떠다니는 별빛과 원고지 위를 걷는 작은 요정들', ready: true, originalImage: '/assets/theme2_15_yundongju_counting_stars.jpg' },
  { id: 'hr_16', overallRound: 16, title: '김정호의 살아있는 대동여지도', description: '지도를 펼치면 실제 산과 강이 미니어처 홀로그램처럼 솟아오르는 모습', ready: true, originalImage: '/assets/theme2_16_kimjeongho_daedongyeojido.jpg' },
  { id: 'hr_17', overallRound: 17, title: '정약용의 거중기 건설 현장', description: '마법의 힘으로 거대한 돌들이 스스로 날아올라 성벽을 쌓는 수원화성', ready: true, originalImage: '/assets/theme2_17_jeongyangyong_geojunggi.jpg' },
  { id: 'hr_18', overallRound: 18, title: '황진이의 물결 가야금', description: '가야금을 뜯을 때마다 꽃잎과 물결이 공중으로 퍼져나가는 신비한 정자', ready: true, originalImage: '/assets/theme2_18_hwangjini_gayageum_pavilion.jpg' },
  { id: 'hr_19', overallRound: 19, title: '이황(퇴계)의 매화나무 서당', description: '선비들이 글을 읽을 때마다 매화꽃이 마법처럼 흩날리는 서당', ready: true, originalImage: '/assets/theme2_19_yihwang_plum_seodang.jpg' },
  { id: 'hr_20', overallRound: 20, title: '주몽의 빛의 화살', description: '태양을 향해 활을 쏘면 화살이 황금색 새(삼족오)로 변해 날아가는 모습', ready: true, originalImage: '/assets/theme2_20_jumong_light_arrow.jpg' },
  { id: 'hr_21', overallRound: 21, title: '최무선의 불꽃 축제', description: '바다 위에서 발사된 신기전이 하늘에서 화려한 불꽃놀이와 마법 동물로 변하는 풍경', ready: true, originalImage: '/assets/theme2_21_choemuseon_firework_festival.jpg' },
  { id: 'hr_22', overallRound: 22, title: '방정환의 선물 공장', description: '구름 위 비행선에서 아이들에게 줄 장난감이 폭포수처럼 쏟아지는 모습', ready: true, originalImage: '/assets/theme2_22_bangjeonghwan_toy_airship.jpg' },
  { id: 'hr_23', overallRound: 23, title: '신윤복의 달빛 놀이터', description: '미인도의 인물들이 달빛 아래서 마법의 그네를 타는 몽환적인 숲', ready: true, originalImage: '/assets/theme2_23_shinyunbok_moonlight_playground.jpg' },
  { id: 'hr_24', overallRound: 24, title: '관창(황산벌)의 황금 마스크', description: '화랑들이 신비한 기운을 내뿜는 검을 들고 훈련하는 무릉도원', ready: true, originalImage: '/assets/theme2_24_gwanchang_golden_mask.jpg' },
  { id: 'hr_25', overallRound: 25, title: '문무대왕의 해저 릉', description: '동해 바다 깊은 곳, 거대한 용이 지키고 있는 빛나는 수중 궁전', ready: true, originalImage: '/assets/theme2_25_munmu_underwater_palace.jpg' },
  { id: 'hr_26', overallRound: 26, title: '백결선생의 황금 거문고', description: '거문고를 타면 떡방아 소리 대신 황금빛 쌀알이 쏟아지는 초가집', ready: true, originalImage: '/assets/theme2_26_baekgyeol_golden_geomungo.jpg' },
  { id: 'hr_27', overallRound: 27, title: '의상대사의 부석사', description: '마법으로 공중에 떠 있는 거대한 바위 아래에서 불경을 외는 풍경', ready: true, originalImage: '/assets/theme2_27_uisang_floating_rock_temple.jpg' },
  { id: 'hr_28', overallRound: 28, title: '박혁거세의 탄생', description: '빛나는 거대한 알이 숲의 정령들에게 둘러싸여 있는 환상적인 숲', ready: true, originalImage: '/assets/theme2_28_parkhyeokgeose_sacred_egg.jpg' },
  { id: 'hr_29', overallRound: 29, title: '강감찬의 별똥별 마법', description: '적군을 물리치기 위해 하늘에서 유성우를 소환하는 귀주대첩의 요새', ready: true, originalImage: '/assets/theme2_29_ganggamchan_meteor_fortress.jpg' },
  { id: 'hr_30', overallRound: 30, title: '김구의 비밀 요새', description: '회중시계들이 공중에 둥둥 떠다니며 시간을 멈춘 상하이 임시정부의 비밀 방', ready: true, originalImage: '/assets/theme2_30_kimgu_secret_study.jpg' },
  { id: 'hr_31', overallRound: 31, title: '서희의 외교 담판', description: '거대한 용으로 변한 거란족의 장군과 차를 마시며 평화를 논하는 정자', ready: true, originalImage: '/assets/theme2_31_seohui_dragon_diplomacy.jpg' },
  { id: 'hr_32', overallRound: 32, title: '안창호의 뿌리 깊은 나무', description: '한반도 지형 모양으로 뻗은 거대한 세계수(World Tree)에 물을 주는 모습', ready: true, originalImage: '/assets/theme2_32_ahnchangho_world_tree.jpg' },
  { id: 'hr_33', overallRound: 33, title: '이사부의 나무 사자', description: '생명을 얻어 불을 뿜고 움직이는 거대한 목각 사자 부대', ready: true, originalImage: '/assets/theme2_33_isabu_wooden_lions.jpg' },
  { id: 'hr_34', overallRound: 34, title: '홍길동의 구름 기지', description: '율도국으로 향하는 무지개 다리와 솜구름 위의 이상 궁궐', ready: true, originalImage: '/assets/theme2_34_honggildong_cloud_utopia.jpg' },
  { id: 'hr_35', overallRound: 35, title: '전봉준의 대나무 숲', description: '죽창이 황금빛으로 빛나고 농민들의 모자가 별빛처럼 반짝이는 들판', ready: true, originalImage: '/assets/theme2_35_jeonbongjun_golden_bamboo.jpg' },
  { id: 'hr_36', overallRound: 36, title: '지석영의 백신 연구소', description: '귀여운 바이러스 몬스터들을 마법의 주사기로 치료해주는 요정 병원', ready: true, originalImage: '/assets/theme2_36_jiseokyeong_vaccine_lab.jpg' },
  { id: 'hr_37', overallRound: 37, title: '최치원의 구름 위 암자', description: '신선들과 함께 바둑을 두며 구름바다를 내려다보는 신비한 산봉우리', ready: true, originalImage: '/assets/theme2_37_choechiwon_cloud_hermitage.jpg' },
  { id: 'hr_38', overallRound: 38, title: '이성계의 황금 활', description: '신비한 흰 사슴을 겨누는 순간, 숲의 정령들이 길을 비켜주는 환상의 숲', ready: true, originalImage: '/assets/theme2_38_yiseonggye_golden_bow.jpg' },
  { id: 'hr_39', overallRound: 39, title: '정몽주의 선죽교', description: '붉은 대나무가 하늘 높이 솟아오르고 신비한 안개가 낀 마법의 다리', ready: true, originalImage: '/assets/theme2_39_jeongmongju_seonjukgyo.jpg' },
  { id: 'hr_40', overallRound: 40, title: '한석봉의 마법 붓', description: '불을 끄고 글씨를 쓰면 먹물이 형광빛으로 허공에 떠오르는 오두막', ready: true, originalImage: '/assets/theme2_40_hanseokbong_magic_brush.jpg' },
  { id: 'hr_41', overallRound: 41, title: '나혜석의 캔버스 여행', description: '파리의 에펠탑과 한국의 한옥이 하나의 마법 공간에 섞인 캔버스 속 세계', ready: true, originalImage: '/assets/theme2_41_nahyeseok_canvas_world.jpg' },
  { id: 'hr_42', overallRound: 42, title: '우륵의 가야금 소리', description: '소리가 눈에 보이는 오색 띠로 변해 하늘을 수놓는 신라의 호숫가', ready: true, originalImage: '/assets/theme2_42_ureuk_rainbow_gayageum.jpg' },
  { id: 'hr_43', overallRound: 43, title: '설총의 꽃들의 궁전', description: '화왕계 이야기처럼 장미, 할미꽃 들이 사람처럼 옷을 입고 회의하는 궁전', ready: true, originalImage: '/assets/theme2_43_seolchong_flower_palace.jpg' },
  { id: 'hr_44', overallRound: 44, title: '김유신의 갈라진 바위', description: '검으로 바위를 내리치자 바위 틈에서 찬란한 빛과 나비 떼가 쏟아져 나오는 숲', ready: true, originalImage: '/assets/theme2_44_kimyusin_split_boulder.jpg' },
  { id: 'hr_45', overallRound: 45, title: '궁예의 미륵 도량', description: '황금 안대를 한 궁예 뒤로 거대한 미륵불 환영이 빛을 발하는 신전', ready: true, originalImage: '/assets/theme2_45_gungye_maitreya_sanctuary.jpg' },
  { id: 'hr_46', overallRound: 46, title: '어우동의 나비 춤', description: '춤을 출 때마다 치맛자락에서 푸른색 홀로그램 나비들이 튀어나오는 연못가', ready: true, originalImage: '/assets/theme2_46_eoudong_butterfly_dance.jpg' },
  { id: 'hr_47', overallRound: 47, title: '을지문덕의 살수대첩', description: '거대한 물의 정령들이 일어나 강물을 다스리는 스펙터클한 전투 장면', ready: true, originalImage: '/assets/theme2_47_euljimundeok_salsu_river.jpg' },
  { id: 'hr_48', overallRound: 48, title: '권율의 행주산성 정령들', description: '앞치마를 두른 여인들이 마법의 돌을 던지면 돌이 불새로 변하는 성벽', ready: true, originalImage: '/assets/theme2_48_gwonyul_haengju_firebirds.jpg' },
  { id: 'hr_49', overallRound: 49, title: '허난설헌의 시가 된 연못', description: '연꽃잎 위마다 그녀가 쓴 시구가 황금빛으로 떠오르는 몽환적인 연못', ready: true, originalImage: '/assets/theme2_49_heonaenseolheon_poem_pond.jpg' },
  { id: 'hr_50', overallRound: 50, title: '박지원(열하일기)의 마법 수레', description: '스스로 바퀴가 굴러가며 조선과 청나라의 신비한 문물을 쏟아내는 수레', ready: true, originalImage: '/assets/theme2_50_parkjiwon_magic_wagon.jpg' },
];

export function getStageConcept(theme: 'teenieping' | 'heroes', stage: number, round: number): StageConcept {
  const overallRound = (stage - 1) * 5 + round;
  const list = theme === 'teenieping' ? TEENIEPING_50_STAGES : HEROES_50_STAGES;
  const item = list[overallRound - 1] || list[0];

  return {
    ...item,
    theme,
    stage,
    round,
  };
}
