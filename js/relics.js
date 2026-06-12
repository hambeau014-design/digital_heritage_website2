/* ==========================================================================
   삼국시대 문화유산 데이터베이스 및 3D 모델 생성기 (js/relics.js)
   ========================================================================== */

// 1. 유물 역사 데이터베이스
const RELICS_DATA = {
  goguryeo: {
    id: 'goguryeo',
    kingdom: '고구려',
    name: '고구려 금동관',
    era: '삼국시대 고구려 / 5세기 ~ 6세기',
    site: '평양시 청암동 토성 출토 (전해짐)',
    usage: '의례용 머리쓰개 (높이 약 22.5cm)',
    descriptionShort: '고구려 특유의 힘찬 기상과 세련된 금속 투조 공예 기술을 보여주는 대표적인 금동제 왕관입니다.',
    descriptionLong: '이 금동관은 평양 청암동 토성에서 출토된 것으로 전해집니다. 불꽃 무늬(화염문) 또는 잎사귀 무늬를 형상화한 세 개의 수직 장식이 앞면에 우뚝 솟아 있어 고구려 특유의 패기와 하늘을 향한 신앙을 상징합니다. 관 테두리에 정교한 구멍을 뚫는 투조 기법이 사용되었으며, 간결하면서도 역동적인 조형미는 백제나 신라의 화려한 왕관과 또 다른 시각적 매력을 줍니다.',
    hotspots: [
      {
        name: '중앙 불꽃무늬 장식',
        text: '하늘을 향해 뻗어나가는 기상을 상징하는 대표적 불꽃 장식판입니다. 테두리를 정교하게 깎아 내어 입체감과 화려함을 더했습니다.',
        position: '0.0 0.8 0.15',
        normal: '0 0 1'
      },
      {
        name: '관 테두리 (대대)',
        text: '머리에 쓰는 원형 띠 부분으로, 고구려 금동관 특유의 구멍 뚫린 기하학적 투조 무늬가 새겨져 머리띠 전반을 장식하고 있습니다.',
        position: '0.0 -0.1 0.25',
        normal: '0 -0.5 0.8'
      },
      {
        name: '좌우 측면 장식',
        text: '중앙 장식판을 호위하듯 좌우로 45도 각도로 배치된 불꽃 무늬 장식입니다. 전체적인 균형감과 입체감을 완성합니다.',
        position: '-0.3 0.6 0.1',
        normal: '-0.8 0.3 0.5'
      }
    ]
  },
  baekje: {
    id: 'baekje',
    kingdom: '백제',
    name: '백제 금동대향로',
    era: '삼국시대 백제 / 6세기 말 ~ 7세기 초',
    site: '충청남도 부여군 능산리 사지 출토 (국보 제287호)',
    usage: '왕실 의례용 향로 (높이 약 61.8cm, 무게 11.8kg)',
    descriptionShort: '백제 예술의 극치이자 도교와 불교 사상이 융합된 우주관을 완벽하게 표현한 금동 향로입니다.',
    descriptionLong: '백제 금동대향로는 부여 능산리 절터 공방지에서 온전한 상태로 발견되었습니다. 향로의 맨 아래에는 승천하는 용이 바닥을 받치고 있고, 몸체에는 피어나는 연꽃이, 뚜껑에는 신선들이 사는 첩첩산중 봉우리가 조각되어 있으며, 꼭대기에는 날개를 펼친 봉황이 앉아 있습니다. 백제인들의 고도의 주조 기술과 세련된 종교적 우주관이 하나로 녹아든 아시아 금속공예의 최고 걸작입니다.',
    hotspots: [
      {
        name: '천상의 새, 봉황',
        text: '향로의 꼭대기에 위치하여 날개를 활짝 편 봉황은 평화롭고 상서로운 백제 왕실을 상징하며, 턱밑에는 향 연기가 나오는 구멍이 뚫려 있습니다.',
        position: '0.0 0.95 0.0',
        normal: '0 1 0'
      },
      {
        name: '신선들의 산중 세계 (뚜껑)',
        text: '도교의 삼신산을 형상화한 봉우리들 사이사이에 거문고를 타는 악사, 동물, 폭포 등이 정교하게 음각되어 백제인들이 꿈꾼 유토피아를 보여줍니다.',
        position: '0.0 0.55 0.15',
        normal: '0 0.5 0.8'
      },
      {
        name: '연꽃 몸체 (연판)',
        text: '불교의 연꽃을 상징하며 몸체를 겹겹이 감싸고 있는 형상입니다. 연꽃 잎마다 물고기, 신비로운 짐승 등이 수놓아져 있습니다.',
        position: '0.0 0.2 0.2',
        normal: '0 -0.2 0.9'
      },
      {
        name: '받침대, 승천하는 용',
        text: '한 마리의 거대한 용이 발을 뻗어 향로 몸체를 입으로 떠받치고 있는 역동적인 조각으로, 생동감 넘치는 백제 조각술의 진수를 보여줍니다.',
        position: '0.0 -0.4 0.1',
        normal: '0 -1 0.5'
      }
    ]
  },
  silla: {
    id: 'silla',
    kingdom: '신라',
    name: '경주 신라 금관',
    era: '삼국시대 신라 / 5세기',
    site: '경상북도 경주시 황남대총 북분 출토 (국보 제191호)',
    usage: '왕실 의례 및 부장용 금관 (높이 약 27.5cm)',
    descriptionShort: '황금의 나라 신라의 화려함을 대표하는 유물로, 나뭇가지와 사슴뿔 모양 장식에 곡옥이 주렁주렁 매달린 금관입니다.',
    descriptionLong: '신라 왕실의 화려한 황금 문화를 상징하는 이 금관은 경주 황남대총 북분에서 발굴되었습니다. 앞면에는 한자 \'出\'자 모양의 나뭇가지 모양 장식 3개가 우뚝 솟아 있고, 뒷면에는 2개의 사슴뿔 모양 장식이 돋보입니다. 신성한 나무와 동물을 형상화하여 우주나무와 왕권의 신성함을 의미하며, 순금 판에 수많은 비취색 굽은 옥(곡옥)과 얇은 원형 금판을 묶어 매달아 움직일 때마다 찬란하게 빛을 반사하도록 설계되었습니다.',
    hotspots: [
      {
        name: '出자형 나뭇가지 장식',
        text: '세상과 하늘을 잇는 신성한 우주나무(세계수)를 상징하는 3개의 주 장식입니다. 신라 왕이 우주의 수호자임을 시각적으로 표방합니다.',
        position: '0.0 0.8 0.15',
        normal: '0 0 1'
      },
      {
        name: '비취색 굽은 옥 (곡옥)',
        text: '달린 푸른 옥들은 생명과 풍요, 태아의 형상을 상징하며 금빛 왕관 속에서 영롱한 청록색 보석 포인트를 줍니다.',
        position: '0.15 0.5 0.15',
        normal: '0.5 0.3 0.8'
      },
      {
        name: '사슴뿔 장식',
        text: '금관의 뒷면에 사선으로 솟은 사슴뿔 형상의 가지입니다. 사슴은 신라 문화에서 영험한 조력자이자 신성한 영물로 여겨졌습니다.',
        position: '-0.25 0.7 -0.15',
        normal: '-0.5 0.5 -0.5'
      }
    ]
  }
};

// 2. 3D 모델 절차적 생성기 (Procedural GLB Generator)
// Three.js의 형상(Geometry)들을 조합하여 고품질의 유물 3D Group을 생성하고, GLTFExporter를 사용해 GLB Blob을 리턴합니다.
window.RelicModelGenerator = {
  
  // 공통 금색 재질 정의
  getGoldMaterial(type = 'shiny') {
    if (type === 'matte') {
      return new THREE.MeshStandardMaterial({
        color: 0xc4a030,
        metalness: 0.8,
        roughness: 0.35,
        name: 'AntiqueGoldMatte'
      });
    } else if (type === 'bronze') {
      return new THREE.MeshStandardMaterial({
        color: 0xa88732,
        metalness: 0.85,
        roughness: 0.4,
        name: 'AntiqueBronze'
      });
    }
    // shiny (default)
    return new THREE.MeshStandardMaterial({
      color: 0xffd700,
      metalness: 0.95,
      roughness: 0.12,
      name: 'RoyalGold'
    });
  },

  // 비취색 곡옥 재질
  JadeMaterial: new THREE.MeshStandardMaterial({
    color: 0x33b87a,
    metalness: 0.1,
    roughness: 0.15,
    transparent: true,
    opacity: 0.85,
    name: 'JadeStone'
  }),

  // [1] 고구려 금동관 생성기
  createGoguryeoCrown() {
    const group = new THREE.Group();
    group.name = 'goguryeo_crown';
    const goldMat = this.getGoldMaterial('matte');

    // 1. 머리띠 (대대)
    // 원형 밴드 형태
    const bandGeo = new THREE.CylinderGeometry(1.2, 1.2, 0.3, 32, 1, true);
    const band = new THREE.Mesh(bandGeo, goldMat);
    band.name = 'piece_base_band';
    group.add(band);

    // 머리띠 테두리에 작은 링 장식 추가
    const ringGeo = new THREE.TorusGeometry(1.2, 0.02, 8, 48);
    const ringTop = new THREE.Mesh(ringGeo, goldMat);
    ringTop.rotation.x = Math.PI / 2;
    ringTop.position.y = 0.15;
    band.add(ringTop);

    const ringBottom = ringTop.clone();
    ringBottom.position.y = -0.15;
    band.add(ringBottom);

    // 2. 수직 불꽃무늬 장식판 (총 3개: 중앙, 좌우)
    // 2.1 불꽃 2D 모양 정의
    const flameShape = new THREE.Shape();
    flameShape.moveTo(0, 0);
    flameShape.quadraticCurveTo(0.2, 0.4, 0.1, 0.8);
    flameShape.quadraticCurveTo(0.35, 1.2, 0.2, 1.8);
    flameShape.quadraticCurveTo(0.4, 2.2, 0.0, 3.0); // tip
    flameShape.quadraticCurveTo(-0.4, 2.2, -0.2, 1.8);
    flameShape.quadraticCurveTo(-0.35, 1.2, -0.1, 0.8);
    flameShape.quadraticCurveTo(-0.2, 0.4, 0, 0);

    const extrudeSettings = { depth: 0.02, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: 0.01, bevelThickness: 0.01 };
    const flameGeo = new THREE.ExtrudeGeometry(flameShape, extrudeSettings);
    // 중심축 아래로 이동
    flameGeo.translate(0, 0, -0.01);

    // 중앙 불꽃
    const centerFlame = new THREE.Mesh(flameGeo, goldMat);
    centerFlame.name = 'piece_center_flame';
    centerFlame.position.set(0, 0.15, 1.2);
    group.add(centerFlame);

    // 좌측 불꽃 (회전 배치)
    const leftFlame = new THREE.Mesh(flameGeo, goldMat);
    leftFlame.name = 'piece_left_flame';
    const leftAngle = Math.PI / 4.5; // 약 40도
    leftFlame.position.set(1.2 * Math.sin(leftAngle), 0.15, 1.2 * Math.cos(leftAngle));
    leftFlame.rotation.y = leftAngle;
    group.add(leftFlame);

    // 우측 불꽃 (회전 배치)
    const rightFlame = new THREE.Mesh(flameGeo, goldMat);
    rightFlame.name = 'piece_right_flame';
    const rightAngle = -Math.PI / 4.5;
    rightFlame.position.set(1.2 * Math.sin(rightAngle), 0.15, 1.2 * Math.cos(rightAngle));
    rightFlame.rotation.y = rightAngle;
    group.add(rightFlame);

    // 불꽃 판 내부에 문양 구멍 효과 모사 (작은 검은 실린더들로 관통해서 지오메트리를 구멍낼 순 없으므로 작은 평판 부품을 덧대어 입체적인 느낌을 연출)
    const detailGeo = new THREE.BoxGeometry(0.06, 0.4, 0.04);
    for (let f of [centerFlame, leftFlame, rightFlame]) {
      const detail1 = new THREE.Mesh(detailGeo, this.getGoldMaterial('shiny'));
      detail1.position.set(0, 0.8, 0.02);
      f.add(detail1);
      
      const detail2 = detail1.clone();
      detail2.position.set(0, 1.5, 0.02);
      f.add(detail2);
    }

    // 전체 회전 및 높이 조절
    group.position.y = -0.5;
    group.scale.set(0.9, 0.9, 0.9);

    return group;
  },

  // [2] 백제 금동대향로 생성기
  createBaekjeBurner() {
    const group = new THREE.Group();
    group.name = 'baekje_burner';
    const bronzeMat = this.getGoldMaterial('bronze');
    const goldMat = this.getGoldMaterial('shiny');

    // 1. 용 모양 받침대 (Dragon Pedestal)
    const pedestalGroup = new THREE.Group();
    pedestalGroup.name = 'piece_pedestal';
    
    // 받침대 하부 링
    const baseRingGeo = new THREE.TorusGeometry(0.8, 0.12, 12, 32);
    const baseRing = new THREE.Mesh(baseRingGeo, bronzeMat);
    baseRing.rotation.x = Math.PI / 2;
    baseRing.position.y = -0.7;
    pedestalGroup.add(baseRing);

    // 용이 감싸 오르는 기둥 모양 (실린더 + 곡선 튜브 모사)
    const centerPillarGeo = new THREE.CylinderGeometry(0.15, 0.3, 0.6, 16);
    const centerPillar = new THREE.Mesh(centerPillarGeo, bronzeMat);
    centerPillar.position.y = -0.4;
    pedestalGroup.add(centerPillar);

    // 기어오르는 용의 형상을 모사한 3개의 링/다리 구조
    const legGeo = new THREE.TorusGeometry(0.4, 0.08, 8, 16, Math.PI * 1.2);
    for (let i = 0; i < 3; i++) {
      const leg = new THREE.Mesh(legGeo, bronzeMat);
      const angle = (i * Math.PI * 2) / 3;
      leg.position.set(0.4 * Math.cos(angle), -0.6, 0.4 * Math.sin(angle));
      leg.rotation.y = -angle;
      leg.rotation.z = 0.5;
      pedestalGroup.add(leg);
    }
    group.add(pedestalGroup);

    // 2. 몸체 (Lotus Petal Bowl)
    const bodyGroup = new THREE.Group();
    bodyGroup.name = 'piece_body';
    
    // 메인 그릇
    const bowlGeo = new THREE.SphereGeometry(0.7, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    const bowl = new THREE.Mesh(bowlGeo, bronzeMat);
    bowl.position.y = -0.15;
    bowl.rotation.x = Math.PI; // 아래로 볼록한 그릇
    bodyGroup.add(bowl);

    // 연꽃 잎사귀들 (두 바퀴 돌려 감쌈)
    const petalGeo = new THREE.SphereGeometry(0.2, 8, 8);
    petalGeo.scale(0.8, 1.6, 0.4); // 납작하고 긴 연꽃 잎
    
    // 첫 번째 하단 연꽃 레이어 (12개)
    for (let i = 0; i < 12; i++) {
      const petal = new THREE.Mesh(petalGeo, bronzeMat);
      const angle = (i * Math.PI * 2) / 12;
      const radius = 0.65;
      petal.position.set(radius * Math.cos(angle), -0.25, radius * Math.sin(angle));
      petal.rotation.y = -angle;
      petal.rotation.x = 0.4; // 밖으로 약간 벌어짐
      bodyGroup.add(petal);
    }
    
    // 두 번째 상단 연꽃 레이어 (10개, 어긋나게)
    for (let i = 0; i < 10; i++) {
      const petal = new THREE.Mesh(petalGeo, goldMat); // 포인트 황금 잎
      const angle = ((i + 0.5) * Math.PI * 2) / 10;
      const radius = 0.6;
      petal.position.set(radius * Math.cos(angle), -0.15, radius * Math.sin(angle));
      petal.rotation.y = -angle;
      petal.rotation.x = 0.2;
      bodyGroup.add(petal);
    }
    group.add(bodyGroup);

    // 3. 산 모양 뚜껑 (Mountain Lid)
    const lidGroup = new THREE.Group();
    lidGroup.name = 'piece_lid';

    // 돔 베이스
    const lidBaseGeo = new THREE.SphereGeometry(0.68, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    const lidBase = new THREE.Mesh(lidBaseGeo, bronzeMat);
    lidBase.position.y = -0.15;
    lidGroup.add(lidBase);

    // 첩첩산중 봉우리 봉우리를 꼬깔(Cone)과 콘으로 다수 중첩 배치
    const peakGeo = new THREE.ConeGeometry(0.2, 0.4, 4);
    peakGeo.scale(1, 1, 0.7); // 약간 평면적으로
    
    // 바깥 링 봉우리 (8개)
    for (let i = 0; i < 8; i++) {
      const peak = new THREE.Mesh(peakGeo, bronzeMat);
      const angle = (i * Math.PI * 2) / 8;
      const radius = 0.45;
      peak.position.set(radius * Math.cos(angle), 0.1, radius * Math.sin(angle));
      peak.rotation.y = -angle;
      peak.rotation.x = -0.2;
      lidGroup.add(peak);
    }
    
    // 중앙 링 높은 봉우리 (4개)
    for (let i = 0; i < 4; i++) {
      const peak = new THREE.Mesh(peakGeo, bronzeMat);
      const angle = ((i + 0.3) * Math.PI * 2) / 4;
      const radius = 0.25;
      peak.position.set(radius * Math.cos(angle), 0.3, radius * Math.sin(angle));
      peak.rotation.y = -angle;
      peak.scale.set(1.2, 1.4, 1.2);
      lidGroup.add(peak);
    }
    group.add(lidGroup);

    // 4. 꼭대기 봉황 (Phoenix Bird)
    const phoenixGroup = new THREE.Group();
    phoenixGroup.name = 'piece_phoenix';

    // 봉황 몸통
    const bodyGeo = new THREE.SphereGeometry(0.12, 12, 12);
    bodyGeo.scale(1.5, 0.8, 0.8);
    const phoenixBody = new THREE.Mesh(bodyGeo, goldMat);
    phoenixBody.position.y = 0.52;
    phoenixGroup.add(phoenixBody);

    // 목과 머리
    const headGeo = new THREE.SphereGeometry(0.06, 8, 8);
    const head = new THREE.Mesh(headGeo, goldMat);
    head.position.set(0.12, 0.65, 0.0);
    phoenixGroup.add(head);

    const neckGeo = new THREE.CylinderGeometry(0.02, 0.04, 0.14, 8);
    const neck = new THREE.Mesh(neckGeo, goldMat);
    neck.position.set(0.07, 0.59, 0.0);
    neck.rotation.z = -0.4;
    phoenixGroup.add(neck);

    // 활짝 편 날개 (좌/우)
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0);
    wingShape.quadraticCurveTo(0.2, 0.3, 0.4, 0.4);
    wingShape.quadraticCurveTo(0.3, 0.1, 0.1, -0.1);
    wingShape.closePath();
    const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.01, bevelEnabled: false });
    wingGeo.translate(0, 0, -0.005);

    const leftWing = new THREE.Mesh(wingGeo, goldMat);
    leftWing.position.set(-0.05, 0.55, 0.08);
    leftWing.rotation.set(0.5, 0.2, -0.5);
    phoenixGroup.add(leftWing);

    const rightWing = new THREE.Mesh(wingGeo, goldMat);
    rightWing.position.set(-0.05, 0.55, -0.08);
    rightWing.rotation.set(-0.5, -0.2, -0.5);
    phoenixGroup.add(rightWing);

    // 화려한 꼬리 깃털
    const tailGeo = new THREE.CylinderGeometry(0.01, 0.03, 0.3, 8);
    for (let i = 0; i < 3; i++) {
      const feather = new THREE.Mesh(tailGeo, goldMat);
      feather.position.set(-0.25, 0.45, (i - 1) * 0.05);
      feather.rotation.z = 1.1;
      feather.rotation.x = (i - 1) * 0.2;
      phoenixGroup.add(feather);
    }
    
    group.add(phoenixGroup);

    // 스케일 조절
    group.scale.set(1.4, 1.4, 1.4);
    group.position.y = -0.3;

    return group;
  },

  // [3] 신라 금관 생성기
  createSillaCrown() {
    const group = new THREE.Group();
    group.name = 'silla_crown';
    const goldMat = this.getGoldMaterial('shiny');
    const jadeMat = this.JadeMaterial;

    // 1. 금제 테두리 대대 (Base Band)
    const bandGroup = new THREE.Group();
    bandGroup.name = 'piece_base_band';

    const bandGeo = new THREE.CylinderGeometry(1.3, 1.3, 0.4, 32, 1, true);
    const band = new THREE.Mesh(bandGeo, goldMat);
    bandGroup.add(band);

    // 대대에 달린 수많은 원형 금판들
    const diskGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.005, 8);
    diskGeo.rotateX(Math.PI / 2);
    for (let i = 0; i < 16; i++) {
      const disk = new THREE.Mesh(diskGeo, goldMat);
      const angle = (i * Math.PI * 2) / 16;
      disk.position.set(1.31 * Math.cos(angle), -0.05, 1.31 * Math.sin(angle));
      disk.rotation.y = -angle;
      bandGroup.add(disk);
    }
    group.add(bandGroup);

    // 2. 出 (나뭇가지형) 수직 장식 (중앙 1, 좌우 2 = 총 3개)
    // 出 자 모양을 바(box)들로 조립하여 그룹으로 형성
    const createChulBranch = (name) => {
      const branch = new THREE.Group();
      branch.name = name;

      // 메인 중앙 기둥
      const pillarGeo = new THREE.BoxGeometry(0.12, 1.8, 0.02);
      const pillar = new THREE.Mesh(pillarGeo, goldMat);
      pillar.position.y = 0.9;
      branch.add(pillar);

      // 나뭇가지 단 구성 (3단)
      // 각 단마다 양옆으로 수평 가지가 튀어나오고 끝이 수직으로 꺾여 올라감
      const horGeo = new THREE.BoxGeometry(0.24, 0.08, 0.02);
      const verGeo = new THREE.BoxGeometry(0.06, 0.22, 0.02);
      
      const heights = [0.4, 0.9, 1.4];
      const widths = [0.35, 0.3, 0.25];

      for (let k = 0; k < 3; k++) {
        const h = heights[k];
        const w = widths[k];

        // 좌측 가지
        const leftH = new THREE.Mesh(horGeo, goldMat);
        leftH.scale.x = w * 2.5;
        leftH.position.set(-w / 2, h, 0);
        branch.add(leftH);

        const leftV = new THREE.Mesh(verGeo, goldMat);
        leftV.position.set(-w, h + 0.08, 0);
        branch.add(leftV);

        // 우측 가지
        const rightH = new THREE.Mesh(horGeo, goldMat);
        rightH.scale.x = w * 2.5;
        rightH.position.set(w / 2, h, 0);
        branch.add(rightH);

        const rightV = new THREE.Mesh(verGeo, goldMat);
        rightV.position.set(w, h + 0.08, 0);
        branch.add(rightV);
      }

      // 나뭇가지 장식에 곡옥 매달기 (Jade Gogok)
      // 곡옥 모사: 작은 sphere 구부려 배치
      const gogokGeo = new THREE.SphereGeometry(0.06, 8, 8);
      gogokGeo.scale(1, 1.5, 0.6); // 꼬투리가 위인 물방울 형태
      
      const wireGeo = new THREE.CylinderGeometry(0.005, 0.005, 0.15, 4);

      const hangGogok = (x, y) => {
        const jade = new THREE.Mesh(gogokGeo, jadeMat);
        jade.position.set(x, y - 0.1, 0.03);
        branch.add(jade);

        const wire = new THREE.Mesh(wireGeo, goldMat);
        wire.position.set(x, y - 0.02, 0.025);
        wire.rotation.x = 0.1;
        branch.add(wire);
      };

      // 각 꺾임 지점에 곡옥 배치
      hangGogok(-widths[0], heights[0] + 0.1);
      hangGogok(widths[0], heights[0] + 0.1);
      hangGogok(-widths[1], heights[1] + 0.1);
      hangGogok(widths[1], heights[1] + 0.1);
      hangGogok(0, 1.7); // 맨 꼭대기

      return branch;
    };

    // 중앙 出자 가지
    const centerChul = createChulBranch('piece_center_branch');
    centerChul.position.set(0, 0.2, 1.3);
    group.add(centerChul);

    // 좌측 出자 가지
    const leftChul = createChulBranch('piece_left_branch');
    const lAngle = Math.PI / 4.5;
    leftChul.position.set(1.3 * Math.sin(lAngle), 0.2, 1.3 * Math.cos(lAngle));
    leftChul.rotation.y = lAngle;
    group.add(leftChul);

    // 우측 出자 가지
    const rightChul = createChulBranch('piece_right_branch');
    const rAngle = -Math.PI / 4.5;
    rightChul.position.set(1.3 * Math.sin(rAngle), 0.2, 1.3 * Math.cos(rAngle));
    rightChul.rotation.y = rAngle;
    group.add(rightChul);

    // 3. 사슴뿔 모양 수직 장식 (뒷면 2개)
    const createAntlerBranch = (name, isLeft) => {
      const antler = new THREE.Group();
      antler.name = name;

      // 주 줄기
      const pathCurve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(isLeft ? -0.3 : 0.3, 0.8, 0),
        new THREE.Vector3(isLeft ? -0.4 : 0.4, 1.6, 0)
      );
      const tubeGeo = new THREE.TubeGeometry(pathCurve, 10, 0.05, 8, false);
      const mainTube = new THREE.Mesh(tubeGeo, goldMat);
      antler.add(mainTube);

      // 잔가지 1
      const pathCurve2 = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(isLeft ? -0.15 : 0.15, 0.5, 0),
        new THREE.Vector3(isLeft ? -0.35 : 0.35, 0.7, 0.1),
        new THREE.Vector3(isLeft ? -0.45 : 0.45, 0.9, 0.15)
      );
      const tubeGeo2 = new THREE.TubeGeometry(pathCurve2, 6, 0.035, 8, false);
      const subTube1 = new THREE.Mesh(tubeGeo2, goldMat);
      antler.add(subTube1);

      // 잔가지 2
      const pathCurve3 = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(isLeft ? -0.28 : 0.28, 1.1, 0),
        new THREE.Vector3(isLeft ? -0.55 : 0.55, 1.3, 0.1),
        new THREE.Vector3(isLeft ? -0.65 : 0.65, 1.5, 0.1)
      );
      const tubeGeo3 = new THREE.TubeGeometry(pathCurve3, 6, 0.03, 8, false);
      const subTube2 = new THREE.Mesh(tubeGeo3, goldMat);
      antler.add(subTube2);

      // 사슴뿔 끝에도 작은 금빛 디스크 매달기
      const diskGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.004, 8);
      diskGeo.rotateX(Math.PI / 2);
      
      const d1 = new THREE.Mesh(diskGeo, goldMat);
      d1.position.set(isLeft ? -0.45 : 0.45, 0.9, 0.18);
      antler.add(d1);

      const d2 = new THREE.Mesh(diskGeo, goldMat);
      d2.position.set(isLeft ? -0.65 : 0.65, 1.5, 0.12);
      antler.add(d2);

      return antler;
    };

    // 좌후방 사슴뿔
    const leftAntler = createAntlerBranch('piece_left_antler', true);
    const laAngle = Math.PI - Math.PI / 5;
    leftAntler.position.set(1.3 * Math.sin(laAngle), 0.2, 1.3 * Math.cos(laAngle));
    leftAntler.rotation.y = laAngle;
    group.add(leftAntler);

    // 우후방 사슴뿔
    const rightAntler = createAntlerBranch('piece_right_antler', false);
    const raAngle = Math.PI + Math.PI / 5;
    rightAntler.position.set(1.3 * Math.sin(raAngle), 0.2, 1.3 * Math.cos(raAngle));
    rightAntler.rotation.y = raAngle;
    group.add(rightAntler);

    // 전체 스케일 및 높이 밸런스 조정
    group.position.y = -0.5;
    group.scale.set(0.9, 0.9, 0.9);

    return group;
  },

  // 3. GLTF/GLB 생성 공통 로직
  // 주어진 ID의 유물 Mesh 그룹을 Three.js 씬에 세팅한 뒤, ArrayBuffer(GLB) 데이터 형태로 내보냅니다.
  exportToGLB(relicId) {
    return new Promise((resolve, reject) => {
      let relicMesh;
      
      if (relicId === 'goguryeo') {
        relicMesh = this.createGoguryeoCrown();
      } else if (relicId === 'baekje') {
        relicMesh = this.createBaekjeBurner();
      } else if (relicId === 'silla') {
        relicMesh = this.createSillaCrown();
      } else {
        reject(new Error('Invalid relic ID'));
        return;
      }

      // 임시 씬/조명 설정
      const scene = new THREE.Scene();
      scene.add(relicMesh);

      // 애니메이션이 없어도 재질 이름 등을 보존하기 위해 exporter 옵션 정의
      const exporter = new THREE.GLTFExporter();
      const options = {
        binary: true,  // GLB로 바이너리 내보내기
        animations: [],
        includeCustomExtensions: false
      };

      exporter.parse(scene, function(gltf) {
        // gltf는 ArrayBuffer 형식
        const blob = new Blob([gltf], { type: 'model/gltf-binary' });
        resolve(blob);
      }, function(error) {
        console.error('GLTF Export failed:', error);
        reject(error);
      }, options);
    });
  },

  // 브라우저 다운로드 헬퍼
  // 개발용 버튼 클릭 시 실제 파일을 물리적으로 PC에 다운로드 시켜주는 창구
  downloadRelicGLB(relicId) {
    this.exportToGLB(relicId).then(blob => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${relicId}_crown.glb`; // 부여 백제 금동대향로는 baekje_burner.glb로 다운되도 상관없음
      if (relicId === 'baekje') {
        a.download = 'baekje_burner.glb';
      } else if (relicId === 'goguryeo') {
        a.download = 'goguryeo_crown.glb';
      } else if (relicId === 'silla') {
        a.download = 'silla_crown.glb';
      }
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }).catch(err => {
      alert('GLB 생성 중 실패: ' + err.message);
    });
  }
};
