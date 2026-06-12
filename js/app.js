/* ==========================================================================
   삼국시대 문화유산 발굴 체험 웹사이트 오케스트레이터 및 상태 관리 (js/app.js)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  App.init();
});

const App = {
  activePage: 'main',       // 'main', 'list', 'detail'
  activeDetailStep: 'excavation', // 'excavation', 'viewer'
  selectedRelicId: '',
  
  // Ambient Canvas
  ambientCanvas: null,
  ambientCtx: null,
  particles: [],
  ambientAnimationFrameId: null,

  init() {
    this.ambientCanvas = document.getElementById('ambient-canvas');
    this.initAmbientParticles();

    // 개발자 패널 토글 설정
    const devHeader = document.querySelector('.dev-panel-header');
    const devPanel = document.getElementById('dev-panel');
    devHeader.onclick = () => {
      devPanel.classList.toggle('open');
      const icon = devHeader.querySelector('i:last-child');
      if (devPanel.classList.contains('open')) {
        icon.className = 'fa-solid fa-chevron-up';
      } else {
        icon.className = 'fa-solid fa-chevron-down';
      }
    };

    // 1. 이벤트 바인딩
    this.bindNavigationEvents();

    // 2. 초기 리스트 카드 렌더링
    this.renderRelicCards();

    // 3. 메인 페이지 노출
    this.showPage('main');
  },

  // 1. 네비게이션 및 라우팅 제어
  bindNavigationEvents() {
    // [메인 -> 목록] 이동
    document.getElementById('btn-start-experience').onclick = () => {
      this.showPage('list');
    };

    // [목록 -> 메인] 이동
    document.querySelectorAll('.btn-to-main').forEach(btn => {
      btn.onclick = () => {
        this.showPage('main');
      };
    });

    // [상세 -> 목록] 이동
    document.getElementById('btn-back-to-list').onclick = () => {
      this.exitDetailPage();
    };

    // [상세 페이지 하단 액션 버튼] 단계 이동 처리
    const nextBtn = document.getElementById('btn-next-action');
    nextBtn.onclick = () => {
      if (this.activeDetailStep === 'excavation') {
        this.setDetailStep('viewer');
      } else if (this.activeDetailStep === 'viewer') {
        // 완료 후 다시 목록으로
        this.exitDetailPage();
      }
    };

    // 스텝 노드 직접 클릭 이동 바인딩
    document.querySelectorAll('.step-node').forEach(node => {
      node.onclick = () => {
        const step = node.getAttribute('data-step');
        
        // 발굴 완료 전에는 관람 불가
        if (step === 'viewer' && StageExcavation.progress < 100) {
          const status = localStorage.getItem(`relic_status_${this.selectedRelicId}`);
          if (status !== 'completed') return;
        }

        this.setDetailStep(step);
      };
    });
  },

  // 2. 화면 전환 함수 (Main/List/Detail)
  showPage(pageId) {
    this.activePage = pageId;
    
    document.querySelectorAll('.page-section').forEach(section => {
      section.classList.remove('active');
    });
    
    const targetSection = document.getElementById(`${pageId}-page`);
    targetSection.classList.add('active');

    // 페이지별 추가 처리
    if (pageId === 'list') {
      this.renderRelicCards(); // 진척도 갱신 대응
    }
  },

  // 3. 목록 카드 렌더링 및 썸네일 미니 Three.js 구동
  renderRelicCards() {
    const container = document.getElementById('relics-list-container');
    container.innerHTML = '';

    // 썸네일에 Three.js 연동할 캔버스 리스트 보관
    const thumbnailTasks = [];

    Object.values(RELICS_DATA).forEach(relic => {
      const status = localStorage.getItem(`relic_status_${relic.id}`) || 'locked'; // 'locked', 'completed'
      const isCompleted = status === 'completed';

      const card = document.createElement('div');
      card.className = `relic-card glass-panel`;
      
      const tagClass = `tag-${relic.id}`;
      const statusLabel = isCompleted ? '발굴 완료' : '미발굴';
      const statusClass = isCompleted ? 'completed' : 'locked';
      const btnText = isCompleted ? '3D 관람실 입장' : '발굴 시작하기';

      card.innerHTML = `
        <div class="card-thumbnail-container">
          <span class="card-tag ${tagClass}">${relic.kingdom}</span>
          <div class="card-status">
            <span class="status-dot ${statusClass}"></span>
            <span>${statusLabel}</span>
          </div>
          <!-- 미니 Three.js 썸네일 탑재 캔버스 -->
          <canvas id="thumb-canvas-${relic.id}"></canvas>
        </div>
        <div class="card-body">
          <div>
            <h4 class="card-title">${relic.name}</h4>
            <p class="card-desc">${relic.descriptionShort}</p>
          </div>
          <div class="card-footer">
            <span class="card-era">${relic.era.split('/')[1]?.trim() || ''}</span>
            <button class="btn-card-action">${btnText}</button>
          </div>
        </div>
      `;

      // 카드 클릭 이벤트 바인딩
      card.onclick = () => {
        this.enterDetailPage(relic.id, isCompleted);
      };

      container.appendChild(card);
      thumbnailTasks.push({ canvasId: `thumb-canvas-${relic.id}`, relicId: relic.id });
    });

    // 지연 실행하여 캔버스가 DOM에 안착한 뒤 미니 3D 모델 구동
    setTimeout(() => {
      thumbnailTasks.forEach(task => {
        this.initMiniThumbnail3D(task.canvasId, task.relicId);
      });
    }, 50);
  },

  // 4. 상세 페이지 진입 처리
  enterDetailPage(relicId, isCompleted = false) {
    this.selectedRelicId = relicId;
    const relic = RELICS_DATA[relicId];

    // 헤더 타이틀 및 태그 교체
    document.getElementById('detail-kingdom-tag').innerText = relic.kingdom;
    document.getElementById('detail-kingdom-tag').className = `kingdom-tag tag-${relicId}`;
    document.getElementById('detail-relic-title').innerText = relic.name;

    // 도감 초기 정보 세팅 (잠금 상태 모사)
    document.getElementById('info-status-badge').innerText = isCompleted ? '발굴 완료' : '미발굴';
    document.getElementById('info-status-badge').className = `status-badge ${isCompleted ? 'restored' : ''}`;
    
    if (isCompleted) {
      document.getElementById('info-desc-short').innerHTML = `완성된 <b>${relic.name}</b>의 3D 형상입니다. <br>우측 상세 도감 스펙을 참고하고, 3D 뷰어 화면 속 <b>핫스팟(노란 원형 포인트)</b>을 눌러 세부 명칭과 역사적 의의를 깊이 관람해 보세요.`;
      document.getElementById('info-specs-container').classList.remove('locked');
      
      document.getElementById('spec-name').innerText = relic.name;
      document.getElementById('spec-era').innerText = relic.era;
      document.getElementById('spec-site').innerText = relic.site;
      document.getElementById('spec-usage').innerText = relic.usage;
      document.getElementById('spec-desc-long').innerText = relic.descriptionLong;
    } else {
      document.getElementById('info-desc-short').innerHTML = `오랜 역사 속에 묻혀진 <b>${relic.name}</b>입니다. <br>좌측 암석 화면을 타격하여 발굴 조사를 수행해 주세요.`;
      document.getElementById('info-specs-container').classList.add('locked');
      
      document.getElementById('spec-name').innerText = '-';
      document.getElementById('spec-era').innerText = '-';
      document.getElementById('spec-site').innerText = '-';
      document.getElementById('spec-usage').innerText = '-';
      document.getElementById('spec-desc-long').innerText = '-';
    }

    this.showPage('detail');

    // 이미 복원 완료된 유물이면 발굴/복원 스킵하고 바로 3D 관람실(viewer)로 워프!
    if (isCompleted) {
      this.setDetailStep('viewer');
    } else {
      this.setDetailStep('excavation');
    }
  },

  // 상세 페이지 탈출 시 Three.js 인스턴스 소거
  exitDetailPage() {
    StageExcavation.destroy();
    StageViewer.destroy();
    this.showPage('list');
  },

  // 5. 상세 스텝 전환 제어 (발굴 -> 관람)
  setDetailStep(step) {
    this.activeDetailStep = step;

    // 1) 3D 컨테이너 가시성 변경
    document.querySelectorAll('.interaction-container').forEach(c => {
      c.classList.remove('active');
    });
    document.getElementById(`container-${step}`).classList.add('active');

    // 2) Stepper UI 업데이트
    document.querySelectorAll('.step-node').forEach(node => {
      node.classList.remove('active', 'completed');
    });
    document.querySelectorAll('.step-connector').forEach(c => {
      c.classList.remove('completed');
    });

    const nodeEx = document.getElementById('step-node-excavation');
    const nodeVi = document.getElementById('step-node-viewer');
    const conn1 = document.getElementById('connector-1');

    if (step === 'excavation') {
      nodeEx.classList.add('active');
    } else if (step === 'viewer') {
      nodeEx.classList.add('completed');
      conn1.classList.add('completed');
      nodeVi.classList.add('active');
    }

    // 3) 각 세션별 Three.js 초기화
    StageExcavation.destroy();

    const nextBtn = document.getElementById('btn-next-action');

    if (step === 'excavation') {
      StageExcavation.init(this.selectedRelicId);
      
      nextBtn.classList.add('disabled');
      nextBtn.setAttribute('disabled', 'true');
      nextBtn.querySelector('span').innerText = '발굴 완료 대기 중';
      document.getElementById('info-status-badge').innerText = '발굴 중';
    } 
    else if (step === 'viewer') {
      StageViewer.init(this.selectedRelicId);
      
      nextBtn.classList.remove('disabled');
      nextBtn.removeAttribute('disabled');
      nextBtn.querySelector('span').innerText = '체험 완료 (목록으로)';
      document.getElementById('info-status-badge').innerText = '발굴 완료';
      document.getElementById('info-status-badge').className = 'status-badge restored';
    }
  },

  // 6. 목록 카드 내 미니 Three.js 구동 (앤티크 골드 회전 와이어프레임)
  initMiniThumbnail3D(canvasId, relicId) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const width = canvas.parentElement.clientWidth;
    const height = canvas.parentElement.clientHeight;
    
    // 부모 컨테이너 크기에 맞춰 강제 지정
    canvas.width = width;
    canvas.height = height;

    const scene = new THREE.Scene();
    scene.background = null;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 10);
    camera.position.set(0, 0, 3.2);

    const renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

    // 유물 와이어프레임 메쉬 생성
    let model;
    if (relicId === 'goguryeo') {
      model = window.RelicModelGenerator.createGoguryeoCrown();
    } else if (relicId === 'baekje') {
      model = window.RelicModelGenerator.createBaekjeBurner();
    } else if (relicId === 'silla') {
      model = window.RelicModelGenerator.createSillaCrown();
    }

    // 연한 황금빛 골드 와이어프레임 연출
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xd4af37,
      wireframe: true,
      transparent: true,
      opacity: 0.22
    });

    model.traverse(child => {
      if (child.isMesh) {
        child.material = wireMat;
      }
    });

    // 썸네일용 위치 정렬 및 스케일 하향 조정
    model.scale.set(0.65, 0.65, 0.65);
    model.position.y = -0.3;
    scene.add(model);

    // 가벼운 애니메이션
    let frameId;
    const tick = () => {
      model.rotation.y += 0.006;
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(tick);
    };
    tick();

    // 마우스 호버 시 회전 속도 가속화 피드백 바인딩
    canvas.parentElement.addEventListener('mouseenter', () => {
      gsap.to(model.rotation, {
        y: model.rotation.y + Math.PI,
        duration: 0.8,
        ease: 'power2.out'
      });
      gsap.to(wireMat, {
        opacity: 0.55,
        duration: 0.3
      });
    });

    canvas.parentElement.addEventListener('mouseleave', () => {
      gsap.to(wireMat, {
        opacity: 0.22,
        duration: 0.3
      });
    });

    // 목록 페이지 이탈 시 메모리 해제 연동을 위해 임시 저장
    canvas._cleanup = () => {
      cancelAnimationFrame(frameId);
      renderer.dispose();
    };
  },

  // 7. 메인 배경 파티클 애니메이션
  initAmbientParticles() {
    const canvas = this.ambientCanvas;
    const ctx = canvas.getContext('2d');
    this.ambientCtx = ctx;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // 파티클 생성
    this.particles = [];
    const pCount = Math.min(Math.floor(window.innerWidth / 12), 100);
    
    for (let i = 0; i < pCount; i++) {
      this.particles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        radius: 0.5 + Math.random() * 1.5,
        speedX: (Math.random() - 0.5) * 0.25,
        speedY: -0.15 - Math.random() * 0.35,
        opacity: 0.1 + Math.random() * 0.5,
        color: Math.random() > 0.6 ? '#d4af37' : '#8e9bb0' // 금빛 또는 흑은빛 입자
      });
    }

    const animateParticles = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      this.particles.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.opacity;
        ctx.fill();

        // 이동 업데이트
        p.x += p.speedX;
        p.y += p.speedY;

        // 상단 소멸 시 하단 재생성
        if (p.y < -10) {
          p.y = canvas.height + 10;
          p.x = Math.random() * canvas.width;
          p.opacity = 0.1 + Math.random() * 0.5;
        }
        if (p.x < -10 || p.x > canvas.width + 10) {
          p.speedX *= -1;
        }
      });
      
      ctx.globalAlpha = 1.0;
      this.ambientAnimationFrameId = requestAnimationFrame(animateParticles);
    };

    animateParticles();
  }
};
