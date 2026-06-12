/* ==========================================================================
   삼국시대 문화유산 발굴 단계 로직 (js/stageExcavation.js)
   ========================================================================== */

window.StageExcavation = {
  container: null,
  holder: null,
  scene: null,
  camera: null,
  renderer: null,
  controls: null,
  animationFrameId: null,

  // 발굴 데이터
  relicId: '',
  progress: 0,
  isFinished: false,
  
  // 3D 오브젝트
  rockGroup: null,
  innerRelic: null,
  particles: [],

  // 오디오 컨텍스트 (효과음 합성용)
  audioCtx: null,

  init(relicId) {
    this.relicId = relicId;
    this.progress = 0;
    this.isFinished = false;
    this.particles = [];

    this.container = document.getElementById('container-excavation');
    this.holder = document.getElementById('canvas-excavation-holder');
    
    // 기존 캔버스 제거
    this.holder.innerHTML = '';

    // 1. Three.js 기본 씬 설정
    const width = this.holder.clientWidth;
    const height = this.holder.clientHeight || 400;

    this.scene = new THREE.Scene();
    this.scene.background = null; // 투명 배경으로 CSS 그라데이션 노출

    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.set(0, 0, 5);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.holder.appendChild(this.renderer.domElement);

    // 2. 조명 설정 (어두운 지하실 핀조명 느낌)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
    this.scene.add(ambientLight);

    const spotLight = new THREE.SpotLight(0xffdf7a, 2.5); // 골드빛 핀조명
    spotLight.position.set(2, 4, 3);
    spotLight.angle = Math.PI / 4;
    spotLight.penumbra = 0.8;
    spotLight.castShadow = true;
    this.scene.add(spotLight);

    const fillLight = new THREE.DirectionalLight(0xffffff, 0.4);
    fillLight.position.set(-2, -2, 2);
    this.scene.add(fillLight);

    // 3. 내부에 묻힌 유물의 황금빛 실루엣 배치
    this.createBuriedRelic();

    // 4. 발굴할 암석 클러스터 생성 (6개의 분할 암석)
    this.createRockCluster();

    // 5. OrbitControls 세팅 (유물 관찰용)
    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.enableZoom = true;
    this.controls.minDistance = 2.5;
    this.controls.maxDistance = 8;
    this.controls.enablePan = false; // 발굴 시 좌우 이동 제한

    // 6. 이벤트 바인딩
    this.holder.addEventListener('click', (e) => this.handleHit(e));
    window.addEventListener('resize', this.onWindowResize.bind(this));

    // 7. 렌더 루프 작동
    this.animate();
  },

  // 내부 매장 유물 생성
  createBuriedRelic() {
    // relics.js에 선언된 모델 메쉬 복제생성
    let relicMesh;
    if (this.relicId === 'goguryeo') {
      relicMesh = window.RelicModelGenerator.createGoguryeoCrown();
    } else if (this.relicId === 'baekje') {
      relicMesh = window.RelicModelGenerator.createBaekjeBurner();
    } else if (this.relicId === 'silla') {
      relicMesh = window.RelicModelGenerator.createSillaCrown();
    }

    // 발굴 단계이므로 완전히 눈부시게 빛나는 반투명 골드 재질 일괄 적용
    const glowMat = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      emissive: 0xd4af37,
      emissiveIntensity: 0.6,
      metalness: 0.9,
      roughness: 0.1,
      transparent: true,
      opacity: 0.35 // 처음엔 희미하게 보임
    });

    relicMesh.traverse(child => {
      if (child.isMesh) {
        child.material = glowMat;
      }
    });

    relicMesh.scale.set(0.9, 0.9, 0.9);
    this.innerRelic = relicMesh;
    this.scene.add(this.innerRelic);
  },

  // 암석을 다수의 개별 조각으로 나눠 배치
  createRockCluster() {
    this.rockGroup = new THREE.Group();
    this.rockGroup.name = 'rock_cluster';

    const rockMat = new THREE.MeshStandardMaterial({
      color: 0x42454f,
      roughness: 0.9,
      metalness: 0.1,
      flatShading: true,
      name: 'RockMaterial'
    });

    // 6개의 서로 다른 오프셋을 가진 암석 조각 생성
    const rockPositions = [
      new THREE.Vector3(0.5, 0.4, 0.5),
      new THREE.Vector3(-0.6, 0.3, 0.4),
      new THREE.Vector3(0.4, -0.4, 0.5),
      new THREE.Vector3(-0.5, -0.4, 0.4),
      new THREE.Vector3(0.0, 0.6, -0.3),
      new THREE.Vector3(0.0, -0.6, -0.3)
    ];

    rockPositions.forEach((pos, idx) => {
      // Dodecahedron 기반 노이즈 적용하여 불규칙 암석 생성
      const size = 0.8 + Math.random() * 0.3;
      const rockGeo = new THREE.DodecahedronGeometry(size, 1);
      
      const posAttr = rockGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        let x = posAttr.getX(i);
        let y = posAttr.getY(i);
        let z = posAttr.getZ(i);
        const noise = (Math.sin(x * 3) + Math.cos(y * 3) + Math.sin(z * 3)) * 0.1;
        posAttr.setX(i, x + x * noise);
        posAttr.setY(i, y + y * noise);
        posAttr.setZ(i, z + z * noise);
      }
      rockGeo.computeVertexNormals();

      const rockPiece = new THREE.Mesh(rockGeo, rockMat.clone());
      rockPiece.position.copy(pos);
      rockPiece.name = `rock_piece_${idx}`;
      this.rockGroup.add(rockPiece);
    });

    this.scene.add(this.rockGroup);
  },

  // 망치 타격 핸들러
  handleHit(event) {
    if (this.isFinished) return;

    // 마우스 클릭 위치에 파티클 분출 및 타격 로직 실행
    this.playHitSound();

    // 1. 발굴도 상승 (클릭당 10%)
    this.progress = Math.min(this.progress + 10, 100);
    this.updateProgressUI();

    // 2. 카메라 흔들림 (Camera Shake)
    gsap.fromTo(this.camera.position, 
      { x: Math.random() * 0.08 - 0.04, y: Math.random() * 0.08 - 0.04, z: 5 },
      { x: 0, y: 0, z: 5, duration: 0.15, ease: 'power2.out' }
    );

    // 3. 타격 지점에 스파크 파티클 소환
    // 마우스 포인터 3D 변환을 위한 레이캐스팅
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    
    const rect = this.renderer.domElement.getBoundingClientRect();
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    
    raycaster.setFromCamera(mouse, this.camera);
    const intersects = raycaster.intersectObjects(this.rockGroup.children);
    
    let hitPoint = new THREE.Vector3(0, 0, 1);
    if (intersects.length > 0) {
      hitPoint.copy(intersects[0].point);
    }
    
    this.spawnParticles(hitPoint, 15);

    // 4. 진척도에 따라 내부 유물 서서히 가시화
    if (this.innerRelic) {
      const targetOpacity = 0.35 + (this.progress / 100) * 0.55;
      this.innerRelic.traverse(child => {
        if (child.isMesh) {
          child.material.opacity = targetOpacity;
        }
      });
    }

    // 5. 진척도별 암석 날려버리기
    // 20%, 40%, 60%, 80%, 90%, 100% 임계점 도달할 때마다 조각 1개씩 폭파
    const activePieces = this.rockGroup.children.filter(p => p.visible);
    const pieceCountToHide = Math.floor((this.progress / 100) * 6);
    const currentHiddenCount = 6 - activePieces.length;

    if (pieceCountToHide > currentHiddenCount && activePieces.length > 0) {
      const explodeTarget = activePieces[0];
      this.explodeRockPiece(explodeTarget);
    }

    // 6. 100% 발굴 완료 판정
    if (this.progress >= 100) {
      this.finishExcavation();
    }
  },

  // 암석 파편 폭파 애니메이션
  explodeRockPiece(mesh) {
    mesh.visible = false; // 타겟 충돌 비활성화
    
    // 폭발 이펙트용 조각 카피 생성
    const tempPiece = mesh.clone();
    tempPiece.visible = true;
    this.scene.add(tempPiece);
    
    // 입자 소환
    this.spawnParticles(tempPiece.position, 25);

    // 날아가는 모션
    const dir = tempPiece.position.clone().normalize().multiplyScalar(2.5);
    gsap.to(tempPiece.position, {
      x: tempPiece.position.x + dir.x + (Math.random() * 0.6 - 0.3),
      y: tempPiece.position.y + dir.y + 0.8, // 포물선
      z: tempPiece.position.z + dir.z + (Math.random() * 0.6 - 0.3),
      duration: 0.6,
      ease: 'power1.out'
    });

    gsap.to(tempPiece.scale, {
      x: 0,
      y: 0,
      z: 0,
      duration: 0.6,
      onComplete: () => {
        this.scene.remove(tempPiece);
      }
    });
  },

  // 스파크/먼지 파티클 생성
  spawnParticles(position, count) {
    const pGeo = new THREE.SphereGeometry(0.03, 4, 4);
    const pMat = new THREE.MeshBasicMaterial({ color: 0xd4af37 }); // 황금빛 먼지 파편
    const stoneMat = new THREE.MeshBasicMaterial({ color: 0x5a5d64 }); // 회색 돌 파편

    for (let i = 0; i < count; i++) {
      const isGold = Math.random() > 0.4;
      const p = new THREE.Mesh(pGeo, isGold ? pMat : stoneMat);
      p.position.copy(position);
      
      const velocity = new THREE.Vector3(
        (Math.random() - 0.5) * 2,
        (Math.random() - 0.2) * 2, // 위로 튕기기
        (Math.random() - 0.5) * 2
      ).normalize().multiplyScalar(0.08 + Math.random() * 0.08);

      p.userData = {
        velocity: velocity,
        gravity: -0.003,
        life: 1.0,
        decay: 0.02 + Math.random() * 0.03
      };

      this.scene.add(p);
      this.particles.push(p);
    }
  },

  // Web Audio API를 활용한 효과음 자체 생성 (망치 타격음)
  playHitSound() {
    try {
      if (!this.audioCtx) {
        this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      
      const ctx = this.audioCtx;
      
      // 1. 타격 순간 높은 금속성 Clink
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(600, ctx.currentTime);
      osc1.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + 0.15);
      
      gain1.gain.setValueAtTime(0.4, ctx.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start();
      osc1.stop(ctx.currentTime + 0.15);

      // 2. 바위의 두꺼운 Thud 노이즈
      const bufferSize = ctx.sampleRate * 0.2; // 0.2초짜리 노이즈 버퍼 생성
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      
      // 저역 통과 필터를 사용하여 둔탁한 소리로 변환
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(150, ctx.currentTime);
      filter.Q.setValueAtTime(1, ctx.currentTime);
      
      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.6, ctx.currentTime);
      noiseGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
      
      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noise.start();
    } catch (e) {
      console.warn('Audio Synthesis failed:', e);
    }
  },

  // 성공 완료 사운드 합성
  playSuccessSound() {
    try {
      if (!this.audioCtx) this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const ctx = this.audioCtx;
      
      // 맑고 경쾌한 골드 차임 소리 합성 (솔 -> 도 아르페지오)
      const playTone = (freq, delay, duration) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
        gain.gain.setValueAtTime(0.15, ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + delay);
        osc.stop(ctx.currentTime + delay + duration);
      };
      
      playTone(523.25, 0.0, 0.5); // C5 (도)
      playTone(659.25, 0.1, 0.5); // E5 (미)
      playTone(783.99, 0.2, 0.5); // G5 (솔)
      playTone(1046.50, 0.35, 0.8); // C6 (도 - 높은)
    } catch(e){}
  },

  updateProgressUI() {
    document.getElementById('excavation-percent').innerText = `${this.progress}%`;
    document.getElementById('excavation-progress').style.width = `${this.progress}%`;
  },

  finishExcavation() {
    this.isFinished = true;
    this.playSuccessSound();

    // 황금빛 전체 폭발 이펙트
    this.spawnParticles(new THREE.Vector3(0,0,0), 60);

    // 남아있는 바위 완전히 숨기기 및 폭파 모션
    gsap.to(this.rockGroup.scale, {
      x: 0,
      y: 0,
      z: 0,
      duration: 0.5,
      ease: 'back.in',
      onComplete: () => {
        this.rockGroup.visible = false;
      }
    });

    // 유물 투명도 100% 원복 및 살짝 커지는 효과
    this.innerRelic.traverse(child => {
      if (child.isMesh) {
        gsap.to(child.material, {
          opacity: 1.0,
          duration: 0.8
        });
      }
    });

    gsap.to(this.innerRelic.scale, {
      x: 1.1,
      y: 1.1,
      z: 1.1,
      duration: 0.8,
      ease: 'back.out'
    });

    // 다음 단계 진행 버튼 활성화 및 명칭 표시
    setTimeout(() => {
      const nextBtn = document.getElementById('btn-next-action');
      nextBtn.classList.remove('disabled');
      nextBtn.removeAttribute('disabled');
      nextBtn.querySelector('span').innerText = '2단계: 3D 관람 시작';
      
      document.getElementById('info-status-badge').innerText = '발굴 완료';
      document.getElementById('info-status-badge').className = 'status-badge restored';
      document.getElementById('info-desc-short').innerHTML = `<b>${RELICS_DATA[this.relicId].name}</b>의 발굴을 성공적으로 마쳤습니다! <br>이제 아래 버튼을 통해 3D 전시실로 입장하여 유물의 상세한 역사적 의의를 살펴보세요.`;

      // 도감 세부 스펙 즉시 공개
      document.getElementById('info-specs-container').classList.remove('locked');
      const relic = RELICS_DATA[this.relicId];
      document.getElementById('spec-name').innerText = relic.name;
      document.getElementById('spec-era').innerText = relic.era;
      document.getElementById('spec-site').innerText = relic.site;
      document.getElementById('spec-usage').innerText = relic.usage;
      document.getElementById('spec-desc-long').innerText = relic.descriptionLong;

      // 로컬 스토리지에 발굴 완료 기록
      localStorage.setItem(`relic_status_${this.relicId}`, 'completed');
    }, 1000);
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
    if (this.isFinished && this.particles.length === 0) {
      // 발굴 끝났고 이펙트 종료되면 루프 정지
      this.renderer.render(this.scene, this.camera);
      return;
    }

    this.animationFrameId = requestAnimationFrame(() => this.animate());

    // 1. OrbitControls 업데이트
    if (this.controls) this.controls.update();

    // 2. 파티클 물리 업데이트 (중력 하강 및 소멸)
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.position.add(p.userData.velocity);
      p.userData.velocity.y += p.userData.gravity;
      p.userData.life -= p.userData.decay;

      // 크기 점차 축소
      p.scale.multiplyScalar(0.92);

      if (p.userData.life <= 0) {
        this.scene.remove(p);
        this.particles.splice(i, 1);
      }
    }

    // 3. 바위 공중 부유 미세 회전 효과
    if (this.rockGroup && !this.isFinished) {
      this.rockGroup.rotation.y += 0.002;
    }
    if (this.innerRelic) {
      this.innerRelic.rotation.y += 0.004;
    }

    this.renderer.render(this.scene, this.camera);
  },

  destroy() {
    // 캔버스 및 리소스 수거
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
