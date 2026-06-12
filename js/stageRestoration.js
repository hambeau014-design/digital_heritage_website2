/* ==========================================================================
   삼국시대 문화유산 복원 단계 로직 (js/stageRestoration.js)
   ========================================================================== */

window.StageRestoration = {
  container: null,
  holder: null,
  scene: null,
  camera: null,
  renderer: null,
  controls: null,
  animationFrameId: null,

  // 복원 데이터
  relicId: '',
  pieces: [],       // 조립해야 하는 조각들 (Mesh)
  guideGroup: null, // 반투명 중앙 가이드라인
  
  // 드래그 조작용 변수
  selectedPiece: null,
  dragPlane: new THREE.Plane(),
  dragOffset: new THREE.Vector3(),
  raycaster: new THREE.Raycaster(),
  mouse: new THREE.Vector2(),
  intersectionPoint: new THREE.Vector3(),
  
  snappedCount: 0,
  isFinished: false,
  audioCtx: null,

  init(relicId) {
    this.relicId = relicId;
    this.pieces = [];
    this.snappedCount = 0;
    this.isFinished = false;
    this.selectedPiece = null;

    this.container = document.getElementById('container-restoration');
    this.holder = document.getElementById('canvas-restoration-holder');
    this.holder.innerHTML = '';

    // 1. Three.js 기본 씬 설정
    const width = this.holder.clientWidth;
    const height = this.holder.clientHeight || 400;

    this.scene = new THREE.Scene();
    this.scene.background = null;

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.set(0, 0, 5);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.holder.appendChild(this.renderer.domElement);

    // 2. 조명 설정
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    this.scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(5, 5, 5);
    this.scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight(0xffd700, 0.3);
    fillLight.position.set(-5, -2, 2);
    this.scene.add(fillLight);

    // 3. 중앙 가이드라인 생성 (연한 와이어프레임 가이드)
    this.createGuideModel();

    // 4. 개별 복원용 조각들 분리 추출 및 흩뿌리기
    this.createInteractivePieces();

    // 5. 궤도 컨트롤러 (가이드를 관찰할 수 있되, 드래그 작업과 분리되도록 조율)
    // 조각을 클릭하지 않았을 때만 화면을 회전할 수 있도록 제어
    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.enableZoom = true;
    this.controls.minDistance = 3.0;
    this.controls.maxDistance = 6.0;

    // 6. 포인터(마우스/터치) 이벤트 바인딩
    this.renderer.domElement.addEventListener('pointerdown', (e) => this.onPointerDown(e));
    this.renderer.domElement.addEventListener('pointermove', (e) => this.onPointerMove(e));
    this.renderer.domElement.addEventListener('pointerup', (e) => this.onPointerUp(e));
    
    window.addEventListener('resize', this.onWindowResize.bind(this));

    this.updateProgressUI();
    this.animate();
  },

  // 중앙 가이드 모델 (와이어프레임 또는 유리 느낌)
  createGuideModel() {
    let rawMesh;
    if (this.relicId === 'goguryeo') {
      rawMesh = window.RelicModelGenerator.createGoguryeoCrown();
    } else if (this.relicId === 'baekje') {
      rawMesh = window.RelicModelGenerator.createBaekjeBurner();
    } else if (this.relicId === 'silla') {
      rawMesh = window.RelicModelGenerator.createSillaCrown();
    }

    // 모든 자식 메쉬들의 재질을 연한 청회색 반투명 와이어프레임으로 교체
    const guideMat = new THREE.MeshStandardMaterial({
      color: 0x5dade2,
      wireframe: true,
      transparent: true,
      opacity: 0.1,
      name: 'GuideWireframe'
    });

    rawMesh.traverse(child => {
      if (child.isMesh) {
        child.material = guideMat;
      }
    });

    this.guideGroup = rawMesh;
    this.scene.add(this.guideGroup);
  },

  // 복원할 메쉬 조각들을 따로 떼어내서 양옆 허공에 흩뿌리기
  createInteractivePieces() {
    let rawMesh;
    if (this.relicId === 'goguryeo') {
      rawMesh = window.RelicModelGenerator.createGoguryeoCrown();
    } else if (this.relicId === 'baekje') {
      rawMesh = window.RelicModelGenerator.createBaekjeBurner();
    } else if (this.relicId === 'silla') {
      rawMesh = window.RelicModelGenerator.createSillaCrown();
    }

    // 그룹 내에서 이름이 "piece_"로 시작하는 직속/간접 자식들을 리스트화
    const pieceList = [];
    rawMesh.traverse(child => {
      // 용도에 맞는 메인 조립 단위 수집
      if (child.name && child.name.startsWith('piece_')) {
        pieceList.push(child);
      }
    });

    // 수집된 조각들을 분리하여 배치
    pieceList.forEach((mesh, index) => {
      // 메쉬를 원본 그룹에서 해제하여 씬에 독립 배치하기 위해 월드 트랜스폼 계산
      // 부모 그룹의 스케일과 좌표가 적용된 상태의 메쉬를 새롭게 독립 복제
      const worldPos = new THREE.Vector3();
      const worldScale = new THREE.Vector3();
      const worldQuaternion = new THREE.Quaternion();
      
      mesh.getWorldPosition(worldPos);
      mesh.getWorldScale(worldScale);
      mesh.getWorldQuaternion(worldQuaternion);

      // 독립 메쉬 복제
      const clone = mesh.clone();
      
      // 원본의 타겟 월드 좌표 기록
      clone.userData = {
        targetPosition: worldPos.clone(),
        targetRotation: worldQuaternion.clone(),
        targetScale: worldScale.clone(),
        isSnapped: false
      };

      // 흩뿌리기 (양측 공중에 무작위 배치)
      // 왼쪽 또는 오른쪽에 균등하게 배분
      const isLeft = index % 2 === 0;
      const x = isLeft ? -1.8 - Math.random() * 0.4 : 1.8 + Math.random() * 0.4;
      const y = -0.5 + Math.random() * 1.2;
      const z = -0.5 + Math.random() * 1.0;
      
      clone.position.set(x, y, z);
      // 약간 삐딱하게 회전시켜 놓기
      clone.rotation.set(
        Math.random() * Math.PI * 0.5,
        Math.random() * Math.PI * 0.5,
        0
      );

      this.scene.add(clone);
      this.pieces.push(clone);
    });

    // 원본 메시 그룹(가이드 제외)은 사용하지 않으므로 삭제
    // (createGuideModel에서 다른 인스턴스로 guideGroup을 이미 생성했음)
  },

  // 포인터 클릭 시 레이캐스팅으로 조각 선택
  onPointerDown(event) {
    if (this.isFinished) return;

    const rect = this.renderer.domElement.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);
    
    // 조립 전 상태인 조각들 중에서 충돌 판정
    const activePieces = this.pieces.filter(p => !p.userData.isSnapped);
    const intersects = this.raycaster.intersectObjects(activePieces, true);

    if (intersects.length > 0) {
      // 복잡한 트리 구조의 최상단 조각(group.add한 메쉬 노드) 찾기
      let clickedObj = intersects[0].object;
      while (clickedObj.parent && clickedObj.parent !== this.scene) {
        clickedObj = clickedObj.parent;
      }

      this.selectedPiece = clickedObj;
      this.controls.enabled = false; // 드래그 중에는 OrbitControls 정지
      
      // 드래그할 기준 평면(Plane)을 카메라 시선에 수직이 되도록 정렬
      const normal = new THREE.Vector3();
      this.camera.getWorldDirection(normal);
      normal.negate(); // 카메라를 정면 응시
      this.dragPlane.setFromNormalAndCoplanarPoint(normal, intersects[0].point);
      
      // 드래그 중심점 보정값(오프셋) 계산
      this.dragOffset.copy(intersects[0].point).sub(this.selectedPiece.position);

      this.playDragSound('down');
    }
  },

  // 드래그 진행 중
  onPointerMove(event) {
    if (!this.selectedPiece || this.isFinished) return;

    const rect = this.renderer.domElement.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);
    
    if (this.raycaster.ray.intersectPlane(this.dragPlane, this.intersectionPoint)) {
      // 3D 드래그 좌표 업데이트
      const targetPos = this.intersectionPoint.clone().sub(this.dragOffset);
      
      // 스냅 감도 증폭을 위해, 드래그 중에 목표 지점 근처에 도달하면 슬며시 끌어당기는 자력 연출
      const dist = targetPos.distanceTo(this.selectedPiece.userData.targetPosition);
      if (dist < 0.6) {
        // 자석 효과: 목표점에 가까워질수록 이동을 목표점 쪽으로 보정
        const snapFactor = (0.6 - dist) / 0.6; // 0 (멀때) ~ 1 (일치할때)
        targetPos.lerp(this.selectedPiece.userData.targetPosition, snapFactor * 0.4);
      }

      this.selectedPiece.position.copy(targetPos);
    }
  },

  // 마우스/터치 해제 시 스냅 여부 판정
  onPointerUp() {
    if (!this.selectedPiece) return;

    const piece = this.selectedPiece;
    this.selectedPiece = null;
    this.controls.enabled = true; // OrbitControls 복구

    // 타겟 지점과의 거리 판정
    const dist = piece.position.distanceTo(piece.userData.targetPosition);

    if (dist < 0.6) {
      // 1. 스냅 성공 (결합 완료)
      this.snapPieceIntoPlace(piece);
    } else {
      // 2. 스냅 실패 (드래그 해제 효과음)
      this.playDragSound('up');
    }
  },

  // 조각 정위치 합체
  snapPieceIntoPlace(piece) {
    piece.userData.isSnapped = true;
    this.snappedCount++;

    this.playSnapSound();

    // GSAP을 통해 정위치 및 정각도로 스무스하게 안착시킴
    gsap.to(piece.position, {
      x: piece.userData.targetPosition.x,
      y: piece.userData.targetPosition.y,
      z: piece.userData.targetPosition.z,
      duration: 0.3,
      ease: 'power2.out'
    });

    gsap.to(piece.quaternion, {
      x: piece.userData.targetRotation.x,
      y: piece.userData.targetRotation.y,
      z: piece.userData.targetRotation.z,
      w: piece.userData.targetRotation.w,
      duration: 0.3,
      ease: 'power2.out'
    });

    // 크기도 정확한 원본 스케일로 정비
    gsap.to(piece.scale, {
      x: piece.userData.targetScale.x,
      y: piece.userData.targetScale.y,
      z: piece.userData.targetScale.z,
      duration: 0.3
    });

    // 반짝이는 골드 메탈 재질로 업데이트하여 가이드와 차별화
    const shinyGold = this.getGoldMaterial('shiny');
    piece.traverse(child => {
      if (child.isMesh) {
        child.material = shinyGold;
      }
    });

    // UI 게이지 갱신
    this.updateProgressUI();

    // 전체 조각 맞춰졌는지 확인
    if (this.snappedCount >= this.pieces.length) {
      this.finishRestoration();
    }
  },

  // 효과음 합성기 (드래그 클릭/릴리즈)
  playDragSound(type) {
    try {
      if (!this.audioCtx) this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const ctx = this.audioCtx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      if (type === 'down') {
        // 클릭: 낮은 음에서 살짝 올림
        osc.frequency.setValueAtTime(220, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.08);
      } else {
        // 릴리즈: 음을 살짝 떨어뜨림
        osc.frequency.setValueAtTime(300, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + 0.08);
      }
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } catch(e){}
  },

  // 찰칵 달라붙는 기계식 스냅음 합성
  playSnapSound() {
    try {
      if (!this.audioCtx) this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const ctx = this.audioCtx;
      
      // 1. 하이 피치 금속 링
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(880, ctx.currentTime);
      gain1.gain.setValueAtTime(0.15, ctx.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start();
      osc1.stop(ctx.currentTime + 0.1);

      // 2. 가벼운 클릭 노이즈 (찰칵)
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(1200, ctx.currentTime);
      gain2.gain.setValueAtTime(0.1, ctx.currentTime);
      gain2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.03);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start();
      osc2.stop(ctx.currentTime + 0.03);
    } catch(e){}
  },

  // 최종 복원 성공 사운드
  playSuccessSound() {
    try {
      if (!this.audioCtx) this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const ctx = this.audioCtx;
      
      // 하프 아르페지오 느낌의 신비로운 톤
      const playTone = (freq, delay, duration) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
        gain.gain.setValueAtTime(0.1, ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + duration);
      };
      
      playTone(523.25, 0.0, 0.4); // C5
      playTone(587.33, 0.08, 0.4); // D5
      playTone(659.25, 0.16, 0.4); // E5
      playTone(783.99, 0.24, 0.4); // G5
      playTone(880.00, 0.32, 0.4); // A5
      playTone(1046.50, 0.45, 0.8); // C6
    } catch(e){}
  },

  getGoldMaterial(type) {
    return window.RelicModelGenerator.getGoldMaterial(type);
  },

  updateProgressUI() {
    const total = this.pieces.length;
    const percent = total > 0 ? Math.round((this.snappedCount / total) * 100) : 0;
    
    document.getElementById('restoration-percent').innerText = `${percent}%`;
    document.getElementById('restoration-progress').style.width = `${percent}%`;
  },

  finishRestoration() {
    this.isFinished = true;
    this.playSuccessSound();

    // 1. 가이드라인 와이어프레임 제거 및 완전 통합
    if (this.guideGroup) {
      this.scene.remove(this.guideGroup);
    }

    // 2. 전체 복원 완료 시 눈부시게 폭발적으로 도는 애니메이션 연출
    const combinedGroup = new THREE.Group();
    // 조각들을 하나의 새로운 그룹으로 재결합
    this.pieces.forEach(p => {
      combinedGroup.add(p);
      // 위치 원상복구 고정
      p.position.copy(p.userData.targetPosition);
      p.rotation.setFromQuaternion(p.userData.targetRotation);
    });
    this.scene.add(combinedGroup);

    // 완료 플래시 라이트 생성
    const flashLight = new THREE.PointLight(0xffffff, 5, 10);
    flashLight.position.set(0, 0, 1);
    this.scene.add(flashLight);
    gsap.to(flashLight, {
      intensity: 0,
      duration: 1.2,
      onComplete: () => this.scene.remove(flashLight)
    });

    // 3D 회전 애니메이션
    gsap.to(combinedGroup.rotation, {
      y: Math.PI * 4,
      duration: 2.0,
      ease: 'power2.inOut'
    });

    // 3. UI 처리 및 다음 세션 유도
    setTimeout(() => {
      const nextBtn = document.getElementById('btn-next-action');
      nextBtn.classList.remove('disabled');
      nextBtn.removeAttribute('disabled');
      nextBtn.querySelector('span').innerText = '3단계: 3D 관람관 입장';

      document.getElementById('info-status-badge').innerText = '복원 완료';
      document.getElementById('info-status-badge').className = 'status-badge restored';
      document.getElementById('info-desc-short').innerHTML = `축하합니다! <b>${RELICS_DATA[this.relicId].name}</b>의 원형을 완벽히 복원하였습니다. <br>이제 아래 버튼을 통해 3D 전시실로 입장하여 상세한 유물 구조와 역사적 의의를 살펴보세요.`;
      
      // 도감 해제 활성화 (Locked 제거)
      document.getElementById('info-specs-container').classList.remove('locked');
      
      // 도감 세부 스펙 주입
      const relic = RELICS_DATA[this.relicId];
      document.getElementById('spec-name').innerText = relic.name;
      document.getElementById('spec-era').innerText = relic.era;
      document.getElementById('spec-site').innerText = relic.site;
      document.getElementById('spec-usage').innerText = relic.usage;
      document.getElementById('spec-desc-long').innerText = relic.descriptionLong;

      // 로컬 스토리지에 복원 완료 기록 (목록 페이지 상태 갱신을 위함)
      localStorage.setItem(`relic_status_${this.relicId}`, 'completed');
    }, 1200);
  },

  onWindowResize() {
    if (!this.holder || !this.renderer) return;
    const width = this.holder.clientWidth;
    const height = this.holder.clientHeight || 400;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  },

  animate() {
    if (this.isFinished) {
      // 완성 후 정적 렌더링
      this.renderer.render(this.scene, this.camera);
      return;
    }
    
    this.animationFrameId = requestAnimationFrame(() => this.animate());
    
    if (this.controls) this.controls.update();

    // 조립되지 않은 떠다니는 조각들의 가벼운 부유 효과
    this.pieces.forEach((p, idx) => {
      if (!p.userData.isSnapped && p !== this.selectedPiece) {
        p.position.y += Math.sin(Date.now() * 0.001 + idx) * 0.002;
        p.rotation.y += 0.005;
      }
    });

    // 가이드 프레임 회전
    if (this.guideGroup) {
      this.guideGroup.rotation.y += 0.001;
    }

    this.renderer.render(this.scene, this.camera);
  },

  destroy() {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
    window.removeEventListener('resize', this.onWindowResize);
    if (this.controls) this.controls.dispose();
    if (this.renderer) {
      this.renderer.dispose();
    }
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
  }
};
