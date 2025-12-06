/* ========================================
   スピリチュアル瞑想3D体験 - UTAGE カスタムJS
   ========================================
   このJSをUTAGEのカスタムJS欄にコピペしてください
*/

(function() {
  'use strict';

  // ========================================
  // 設定（カスタマイズ可能）
  // ========================================
  
  // 🎵 音楽ファイルURL（ここを変更してください）
  const AUDIO_URL = 'https://example.com/your-meditation-music.mp3';
  
  // パーティクル設定
  const PARTICLE_COUNT = 500;        // パーティクル数（軽量化するなら減らす）
  const PARTICLE_SIZE = 3;           // パーティクル基本サイズ
  const PARTICLE_SPREAD = 50;        // パーティクル拡散範囲
  
  // 色設定（スピリチュアルカラー）
  const PARTICLE_COLORS = [
    0xBA55D3,  // ミディアムオーキッド
    0x8A2BE2,  // ブルーバイオレット
    0xFF69B4,  // ホットピンク
    0xDDA0DD,  // プラム
    0x9370DB,  // ミディアムパープル
    0xE6E6FA,  // ラベンダー
    0xFFD700   // ゴールド
  ];
  
  // 瞑想メッセージ
  const MEDITATION_MESSAGES = [
    '深く息を吸って...ゆっくり吐いて...',
    '今この瞬間に意識を向けて...',
    'あなたの夢が光となって広がっていく...',
    '宇宙のエネルギーがあなたを包んでいます...',
    '心の中の願いを感じてください...',
    '全ての不安が光に変わっていく...',
    'あなたは愛され、守られています...',
    '夢との約束を思い出して...'
  ];

  // ========================================
  // グローバル変数
  // ========================================
  
  let scene, camera, renderer, particles;
  let audioContext, analyser, audioSource, audioData;
  let audioElement;
  let isPlaying = false;
  let animationId;
  let startTime = 0;
  let messageIndex = 0;
  
  // ========================================
  // 初期化
  // ========================================
  
  function init() {
    // Three.jsが読み込まれるまで待機
    if (typeof THREE === 'undefined') {
      setTimeout(init, 100);
      return;
    }
    
    initThreeJS();
    initAudio();
    initEventListeners();
    animate();
  }
  
  // ========================================
  // Three.js 初期化
  // ========================================
  
  function initThreeJS() {
    const container = document.getElementById('canvas-container');
    if (!container) return;
    
    // シーン作成
    scene = new THREE.Scene();
    
    // カメラ作成
    camera = new THREE.PerspectiveCamera(
      75,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    camera.position.z = 50;
    
    // レンダラー作成
    renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true 
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);
    
    // パーティクルシステム作成
    createParticles();
    
    // リサイズ対応
    window.addEventListener('resize', onWindowResize);
  }
  
  // ========================================
  // パーティクル作成
  // ========================================
  
  function createParticles() {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const colors = new Float32Array(PARTICLE_COUNT * 3);
    const sizes = new Float32Array(PARTICLE_COUNT);
    const velocities = new Float32Array(PARTICLE_COUNT * 3);
    
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      
      // ランダム位置（球状分布）
      const radius = Math.random() * PARTICLE_SPREAD;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      
      positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i3 + 2] = radius * Math.cos(phi);
      
      // ランダム色
      const color = new THREE.Color(
        PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)]
      );
      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;
      
      // ランダムサイズ
      sizes[i] = PARTICLE_SIZE * (0.5 + Math.random());
      
      // 速度（初期値）
      velocities[i3] = (Math.random() - 0.5) * 0.02;
      velocities[i3 + 1] = (Math.random() - 0.5) * 0.02;
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.02;
    }
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
    geometry.userData.velocities = velocities;
    
    // シェーダーマテリアル（パフォーマンス向上）
    const material = new THREE.PointsMaterial({
      size: PARTICLE_SIZE,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true
    });
    
    particles = new THREE.Points(geometry, material);
    scene.add(particles);
  }
  
  // ========================================
  // オーディオ初期化
  // ========================================
  
  function initAudio() {
    audioElement = new Audio();
    audioElement.crossOrigin = 'anonymous';
    audioElement.src = AUDIO_URL;
    audioElement.loop = true;
    
    // ボリューム初期値
    const volumeSlider = document.getElementById('volume-slider');
    if (volumeSlider) {
      audioElement.volume = volumeSlider.value / 100;
    }
  }
  
  function setupAudioContext() {
    if (audioContext) return;
    
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
    analyser = audioContext.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.8;
    
    audioSource = audioContext.createMediaElementSource(audioElement);
    audioSource.connect(analyser);
    analyser.connect(audioContext.destination);
    
    audioData = new Uint8Array(analyser.frequencyBinCount);
  }
  
  // ========================================
  // イベントリスナー
  // ========================================
  
  function initEventListeners() {
    // 再生ボタン
    const playBtn = document.getElementById('play-btn');
    if (playBtn) {
      playBtn.addEventListener('click', togglePlay);
    }
    
    // 呼吸サークル
    const breathingCircle = document.getElementById('breathing-circle');
    if (breathingCircle) {
      breathingCircle.addEventListener('click', togglePlay);
    }
    
    // ボリュームスライダー
    const volumeSlider = document.getElementById('volume-slider');
    if (volumeSlider) {
      volumeSlider.addEventListener('input', function() {
        if (audioElement) {
          audioElement.volume = this.value / 100;
        }
      });
    }
    
    // キャンバスクリックで波紋エフェクト
    const container = document.getElementById('meditation-container');
    if (container) {
      container.addEventListener('click', createRippleEffect);
    }
  }
  
  // ========================================
  // 再生/停止トグル
  // ========================================
  
  function togglePlay() {
    if (isPlaying) {
      stopMeditation();
    } else {
      startMeditation();
    }
  }
  
  function startMeditation() {
    setupAudioContext();
    
    if (audioContext.state === 'suspended') {
      audioContext.resume();
    }
    
    audioElement.play().then(() => {
      isPlaying = true;
      startTime = Date.now();
      updateUI(true);
      startMessageRotation();
    }).catch(err => {
      console.log('Audio play failed:', err);
      // デモモード（音声なしでビジュアルのみ）
      isPlaying = true;
      startTime = Date.now();
      updateUI(true);
      startMessageRotation();
    });
  }
  
  function stopMeditation() {
    audioElement.pause();
    isPlaying = false;
    updateUI(false);
    stopMessageRotation();
  }
  
  // ========================================
  // UI更新
  // ========================================
  
  function updateUI(playing) {
    const playIcon = document.getElementById('play-icon');
    const playText = document.getElementById('play-text');
    const playBtn = document.getElementById('play-btn');
    const breathingCircle = document.getElementById('breathing-circle');
    const breathingText = document.getElementById('breathing-text');
    const messageEl = document.getElementById('meditation-message');
    
    if (playIcon) playIcon.textContent = playing ? '⏸' : '▶';
    if (playText) playText.textContent = playing ? '瞑想を止める' : '瞑想を始める';
    if (playBtn) playBtn.classList.toggle('playing', playing);
    if (breathingCircle) breathingCircle.classList.toggle('playing', playing);
    if (breathingText) breathingText.textContent = playing ? '息を感じて...' : 'タップして開始';
    if (messageEl) messageEl.classList.toggle('visible', playing);
  }
  
  // ========================================
  // メッセージローテーション
  // ========================================
  
  let messageInterval;
  
  function startMessageRotation() {
    updateMessage();
    messageInterval = setInterval(updateMessage, 10000);
  }
  
  function stopMessageRotation() {
    if (messageInterval) {
      clearInterval(messageInterval);
    }
  }
  
  function updateMessage() {
    const messageEl = document.getElementById('meditation-message');
    if (messageEl) {
      const p = messageEl.querySelector('p');
      if (p) {
        messageIndex = (messageIndex + 1) % MEDITATION_MESSAGES.length;
        p.style.opacity = 0;
        setTimeout(() => {
          p.textContent = MEDITATION_MESSAGES[messageIndex];
          p.style.opacity = 1;
        }, 500);
      }
    }
  }
  
  // ========================================
  // タイマー更新
  // ========================================
  
  function updateTimer() {
    if (!isPlaying) return;
    
    const elapsed = Math.floor((Date.now() - startTime) / 1000);
    const minutes = Math.floor(elapsed / 60).toString().padStart(2, '0');
    const seconds = (elapsed % 60).toString().padStart(2, '0');
    
    const timerEl = document.getElementById('timer-text');
    if (timerEl) {
      timerEl.textContent = `${minutes}:${seconds}`;
    }
  }
  
  // ========================================
  // 波紋エフェクト
  // ========================================
  
  function createRippleEffect(e) {
    const container = document.getElementById('meditation-container');
    if (!container) return;
    
    const ripple = document.createElement('div');
    ripple.className = 'ripple';
    ripple.style.left = e.clientX + 'px';
    ripple.style.top = e.clientY + 'px';
    container.appendChild(ripple);
    
    setTimeout(() => ripple.remove(), 1500);
    
    // 3Dパーティクルにも影響
    if (particles) {
      pulseParticles();
    }
  }
  
  function pulseParticles() {
    const positions = particles.geometry.attributes.position.array;
    const velocities = particles.geometry.userData.velocities;
    
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      // 外側へ軽くプッシュ
      const x = positions[i3];
      const y = positions[i3 + 1];
      const z = positions[i3 + 2];
      const dist = Math.sqrt(x*x + y*y + z*z) || 1;
      
      velocities[i3] += (x / dist) * 0.1;
      velocities[i3 + 1] += (y / dist) * 0.1;
      velocities[i3 + 2] += (z / dist) * 0.1;
    }
  }
  
  // ========================================
  // アニメーションループ
  // ========================================
  
  function animate() {
    animationId = requestAnimationFrame(animate);
    
    // 音声データ取得
    let audioIntensity = 0;
    let bassIntensity = 0;
    let highIntensity = 0;
    
    if (isPlaying && analyser && audioData) {
      analyser.getByteFrequencyData(audioData);
      
      // 平均音量
      audioIntensity = audioData.reduce((a, b) => a + b, 0) / audioData.length / 255;
      
      // 低音（ベース）
      const bassRange = audioData.slice(0, 10);
      bassIntensity = bassRange.reduce((a, b) => a + b, 0) / bassRange.length / 255;
      
      // 高音
      const highRange = audioData.slice(50, 100);
      highIntensity = highRange.reduce((a, b) => a + b, 0) / highRange.length / 255;
    } else if (isPlaying) {
      // デモモード（音声なしの場合）
      const t = Date.now() * 0.001;
      audioIntensity = 0.3 + Math.sin(t) * 0.2;
      bassIntensity = 0.3 + Math.sin(t * 0.5) * 0.2;
      highIntensity = 0.3 + Math.sin(t * 2) * 0.2;
    }
    
    // パーティクル更新
    updateParticles(audioIntensity, bassIntensity, highIntensity);
    
    // カメラ回転（ゆっくり）
    if (camera) {
      const time = Date.now() * 0.0001;
      camera.position.x = Math.sin(time) * 10;
      camera.position.y = Math.cos(time * 0.5) * 5;
      camera.lookAt(0, 0, 0);
    }
    
    // タイマー更新
    updateTimer();
    
    // レンダリング
    if (renderer && scene && camera) {
      renderer.render(scene, camera);
    }
  }
  
  // ========================================
  // パーティクル更新
  // ========================================
  
  function updateParticles(intensity, bass, high) {
    if (!particles) return;
    
    const positions = particles.geometry.attributes.position.array;
    const velocities = particles.geometry.userData.velocities;
    const time = Date.now() * 0.001;
    
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      
      // 現在位置
      let x = positions[i3];
      let y = positions[i3 + 1];
      let z = positions[i3 + 2];
      
      // 速度に音声を反映
      const audioBoost = isPlaying ? (1 + intensity * 2) : 1;
      
      // ノイズベースの動き
      velocities[i3] += (Math.sin(time + i * 0.1) * 0.005 + (Math.random() - 0.5) * 0.01) * audioBoost;
      velocities[i3 + 1] += (Math.cos(time + i * 0.1) * 0.005 + (Math.random() - 0.5) * 0.01) * audioBoost;
      velocities[i3 + 2] += (Math.sin(time * 0.5 + i * 0.05) * 0.005) * audioBoost;
      
      // 低音で外側へ膨張
      if (bass > 0.5) {
        const dist = Math.sqrt(x*x + y*y + z*z) || 1;
        velocities[i3] += (x / dist) * bass * 0.02;
        velocities[i3 + 1] += (y / dist) * bass * 0.02;
        velocities[i3 + 2] += (z / dist) * bass * 0.02;
      }
      
      // 速度減衰（慣性）
      velocities[i3] *= 0.98;
      velocities[i3 + 1] *= 0.98;
      velocities[i3 + 2] *= 0.98;
      
      // 位置更新
      x += velocities[i3];
      y += velocities[i3 + 1];
      z += velocities[i3 + 2];
      
      // 範囲制限（境界で跳ね返り）
      const maxDist = PARTICLE_SPREAD * (1 + intensity);
      const dist = Math.sqrt(x*x + y*y + z*z);
      if (dist > maxDist) {
        const scale = maxDist / dist;
        x *= scale;
        y *= scale;
        z *= scale;
        velocities[i3] *= -0.5;
        velocities[i3 + 1] *= -0.5;
        velocities[i3 + 2] *= -0.5;
      }
      
      positions[i3] = x;
      positions[i3 + 1] = y;
      positions[i3 + 2] = z;
    }
    
    particles.geometry.attributes.position.needsUpdate = true;
    
    // 全体回転
    particles.rotation.y += 0.001 + (intensity * 0.003);
    particles.rotation.x += 0.0005;
    
    // サイズ変更（音に反応）
    particles.material.size = PARTICLE_SIZE * (1 + intensity * 0.5);
    particles.material.opacity = 0.6 + intensity * 0.4;
  }
  
  // ========================================
  // リサイズ対応
  // ========================================
  
  function onWindowResize() {
    const container = document.getElementById('canvas-container');
    if (!container || !camera || !renderer) return;
    
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  }
  
  // ========================================
  // DOM読み込み完了時に初期化
  // ========================================
  
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  
})();



