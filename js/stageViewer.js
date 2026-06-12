/* ==========================================================================
   삼국시대 문화유산 3D 쇼케이스 단계 로직 (js/stageViewer.js)
   ========================================================================== */

window.StageViewer = {
  modelViewer: null,
  relicId: '',
  blobUrl: null,
  hotspotCard: null,

  init(relicId) {
    this.relicId = relicId;
    this.modelViewer = document.getElementById('relic-model-viewer');
    this.hotspotCard = document.getElementById('hotspot-desc-card');

    // 핫스팟 설명창 숨김 초기화
    this.hideHotspotCard();

    // 1. model-viewer 속성 초기화
    this.modelViewer.removeAttribute('src');
    this.modelViewer.autoRotate = true;
    
    // 컨트롤 버튼 활성화 세팅
    const rotateBtn = document.getElementById('btn-viewer-rotate');
    rotateBtn.classList.add('active');
    
    // 기존에 주입된 모든 핫스팟 제거 (동적 생성용)
    const existingHotspots = this.modelViewer.querySelectorAll('.hotspot-point');
    existingHotspots.forEach(el => el.remove());

    // 2. 모델 소스 로딩 (로컬 파일 체크 후 실패 시 동적 생성 폴백 작동)
    this.loadModelSource(relicId);

    // 3. 핫스팟 바인딩
    this.setupHotspots(relicId);

    // 4. 이벤트 바인딩
    this.bindControls();
  },

  // GLB 모델 소스 설정 (물리 파일 로딩 시도 -> 실패 시 브라우저 내 메모리 생성 폴백)
  async loadModelSource(relicId) {
    let filename = `${relicId}_crown.glb`;
    if (relicId === 'baekje') filename = 'baekje_burner.glb';

    const localPath = `assets/${filename}`;

    try {
      // 로컬 assets/ 폴더에 실제로 해당 파일이 있는지 네트워크 헤더 체크
      const response = await fetch(localPath, { method: 'HEAD' });
      
      if (response.ok) {
        // 1. 물리적 파일이 존재하는 경우 직접 설정
        console.log(`[Viewer] Using physical asset GLB: ${localPath}`);
        this.modelViewer.src = localPath;
      } else {
        // 2. 404 등 파일이 없으면 인메모리 생성 실행 (Fallback)
        console.log(`[Viewer] Physical asset not found (404). Generating dynamic GLB Blob...`);
        this.generateAndSetBlobModel(relicId);
      }
    } catch (e) {
      // 오프라인 상태나 기타 에러 시 폴백
      console.warn(`[Viewer] Check physical file failed. Falling back to dynamic GLB generator:`, e);
      this.generateAndSetBlobModel(relicId);
    }
  },

  // 실시간 생성한 GLB 데이터를 Blob URL 형태로 model-viewer에 주입
  async generateAndSetBlobModel(relicId) {
    if (this.blobUrl) {
      URL.revokeObjectURL(this.blobUrl);
      this.blobUrl = null;
    }

    try {
      const blob = await window.RelicModelGenerator.exportToGLB(relicId);
      this.blobUrl = URL.createObjectURL(blob);
      this.modelViewer.src = this.blobUrl;
      console.log(`[Viewer] Dynamic GLB loaded successfully via Blob URL.`);
    } catch (err) {
      console.error('[Viewer] Failed to generate procedural GLB:', err);
    }
  },

  // 유물별 커스텀 핫스팟 동적 삽입
  setupHotspots(relicId) {
    const relic = RELICS_DATA[relicId];
    if (!relic || !relic.hotspots) return;

    relic.hotspots.forEach((hs, idx) => {
      const btn = document.createElement('button');
      btn.className = 'hotspot-point';
      btn.slot = `hotspot-point-${idx}`;
      btn.setAttribute('data-position', hs.position);
      btn.setAttribute('data-normal', hs.normal);
      btn.setAttribute('data-visibility-attribute', 'visible');
      
      // 툴팁 구조 삽입
      btn.addEventListener('click', () => {
        this.onHotspotClick(hs, btn);
      });

      this.modelViewer.appendChild(btn);
    });
  },

  // 핫스팟 클릭 시 처리
  onHotspotClick(hotspot, buttonElement) {
    // 1. 상세 패널 띄우기
    this.hotspotCard.style.display = 'block';
    document.getElementById('hotspot-title').innerText = hotspot.name;
    document.getElementById('hotspot-content').innerText = hotspot.text;

    // 2. model-viewer 카메라를 해당 부위로 스무스 이동 (Zoom-in 초점)
    // 핫스팟 좌표는 "x y z" 형태의 문자열
    const coords = hotspot.position.split(' ').map(Number);
    
    // 카메라 타겟 좌표 보정 설정
    this.modelViewer.cameraTarget = `${coords[0]}m ${coords[1]}m ${coords[2]}m`;
    
    // 더 확대해서 관찰하기 위해 반경 축소 (기본 반경에서 줌인)
    const currentOrbit = this.modelViewer.getCameraOrbit();
    this.modelViewer.cameraOrbit = `${currentOrbit.theta}rad ${currentOrbit.phi}rad 2.2m`;
    
    // 자동 회전 일시 정지
    this.modelViewer.autoRotate = false;
    document.getElementById('btn-viewer-rotate').classList.remove('active');
  },

  hideHotspotCard() {
    if (this.hotspotCard) {
      this.hotspotCard.style.display = 'none';
    }
  },

  bindControls() {
    // 자동 회전 토글 버튼
    const rotateBtn = document.getElementById('btn-viewer-rotate');
    rotateBtn.onclick = () => {
      this.modelViewer.autoRotate = !this.modelViewer.autoRotate;
      if (this.modelViewer.autoRotate) {
        rotateBtn.classList.add('active');
      } else {
        rotateBtn.classList.remove('active');
      }
    };

    // 카메라 리셋 버튼
    const resetBtn = document.getElementById('btn-viewer-reset');
    resetBtn.onclick = () => {
      // 카메라 초기 중심값으로 복구
      this.modelViewer.cameraTarget = '0m 0m 0m';
      this.modelViewer.cameraOrbit = 'auto auto auto';
      this.hideHotspotCard();
    };

    // 핫스팟 카드 닫기 버튼
    const closeHotspotBtn = document.getElementById('btn-close-hotspot');
    if (closeHotspotBtn) {
      closeHotspotBtn.onclick = () => {
        this.hideHotspotCard();
      };
    }
  },

  destroy() {
    if (this.blobUrl) {
      URL.revokeObjectURL(this.blobUrl);
      this.blobUrl = null;
    }
    // 이벤트 바인딩 해제
    document.getElementById('btn-viewer-rotate').onclick = null;
    document.getElementById('btn-viewer-reset').onclick = null;
    const closeHotspotBtn = document.getElementById('btn-close-hotspot');
    if (closeHotspotBtn) closeHotspotBtn.onclick = null;
  }
};
