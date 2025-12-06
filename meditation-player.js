(function() {
  'use strict';

  var PARTICLE_COUNT = 400;
  
  var MESSAGES = [
    '深く息を吸って...ゆっくり吐いて...',
    '水晶のエネルギーがあなたを包む...',
    'あなたの夢が光となって広がっていく...',
    '宇宙のエネルギーと繋がって...',
    '心の中の願いを水晶に込めて...',
    'KINMANと共に引き寄せの力を高めて...',
    'あなたは愛され、守られています...',
    '夢との約束を思い出して...'
  ];

  var scene, camera, renderer;
  var crystal, crystalGroup;
  var particles, pMaterial;
  var audio;
  var hls;
  var isPlaying = false;
  var startTime = 0;
  var msgIdx = 0;
  var msgInterval;

  function init() {
    if (typeof THREE === 'undefined') {
      setTimeout(init, 100);
      return;
    }
    
    initThree();
    initAudio();
    initEvents();
    initVisualizer();
    animate();
  }

  function initThree() {
    var container = document.getElementById('meditation-canvas');
    if (!container) return;
    
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.set(0, 0, 12);
    
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);
    
    var ambient = new THREE.AmbientLight(0x404060, 0.5);
    scene.add(ambient);
    
    var mainLight = new THREE.DirectionalLight(0xffffff, 1);
    mainLight.position.set(0, 10, 5);
    scene.add(mainLight);
    
    var purpleLight = new THREE.PointLight(0x8b5cf6, 2, 20);
    purpleLight.position.set(-5, 3, 5);
    scene.add(purpleLight);
    
    var pinkLight = new THREE.PointLight(0xec4899, 1.5, 20);
    pinkLight.position.set(5, -2, 5);
    scene.add(pinkLight);
    
    var goldLight = new THREE.PointLight(0xfbbf24, 1, 15);
    goldLight.position.set(0, -5, -5);
    scene.add(goldLight);
    
    createCrystal();
    createParticles();
    
    window.addEventListener('resize', onResize);
  }

  function createCrystal() {
    crystalGroup = new THREE.Group();
    
    var crystalGeo = createCrystalGeometry(2.5, 5);
    var crystalMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0,
      roughness: 0.05,
      transmission: 0.95,
      ior: 2.4,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.5,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide
    });
    
    crystal = new THREE.Mesh(crystalGeo, crystalMat);
    crystalGroup.add(crystal);
    
    var coreGeo = new THREE.IcosahedronGeometry(0.8, 2);
    var coreMat = new THREE.MeshBasicMaterial({ color: 0xc4b5fd, transparent: true, opacity: 0.6 });
    var core = new THREE.Mesh(coreGeo, coreMat);
    core.name = 'core';
    crystalGroup.add(core);
    
    var innerGlowGeo = new THREE.SphereGeometry(0.3, 16, 16);
    var innerGlowMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 });
    var innerGlow = new THREE.Mesh(innerGlowGeo, innerGlowMat);
    innerGlow.name = 'innerGlow';
    crystalGroup.add(innerGlow);
    
    var smallCrystals = [
      { scale: 0.4, pos: [-1.5, -1.8, 0.5], rot: [0.3, 0.5, 0.2] },
      { scale: 0.35, pos: [1.3, -2, 0.3], rot: [-0.2, 0.3, -0.1] },
      { scale: 0.3, pos: [0.8, -1.9, -0.8], rot: [0.1, -0.4, 0.3] },
      { scale: 0.25, pos: [-0.9, -2.1, -0.5], rot: [-0.3, 0.2, 0.1] },
      { scale: 0.45, pos: [0, -1.7, 1], rot: [0.2, 0, -0.2] }
    ];
    
    var smallMat = new THREE.MeshPhysicalMaterial({
      color: 0xe9d5ff,
      metalness: 0,
      roughness: 0.1,
      transmission: 0.9,
      ior: 2.2,
      transparent: true,
      opacity: 0.85
    });
    
    smallCrystals.forEach(function(cfg) {
      var geo = createCrystalGeometry(1, 2.5);
      var mesh = new THREE.Mesh(geo, smallMat);
      mesh.scale.setScalar(cfg.scale);
      mesh.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      mesh.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);
      crystalGroup.add(mesh);
    });
    
    var baseGeo = new THREE.CylinderGeometry(2, 2.5, 0.3, 32);
    var baseMat = new THREE.MeshPhysicalMaterial({ color: 0x1e1b4b, metalness: 0.8, roughness: 0.2, clearcoat: 0.5 });
    var base = new THREE.Mesh(baseGeo, baseMat);
    base.position.y = -2.8;
    crystalGroup.add(base);
    
    var ringGeo = new THREE.TorusGeometry(2.8, 0.05, 16, 64);
    var ringMat = new THREE.MeshBasicMaterial({ color: 0xc4b5fd, transparent: true, opacity: 0.5 });
    var ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -2.6;
    ring.name = 'ring';
    crystalGroup.add(ring);
    
    var ring2Geo = new THREE.TorusGeometry(3.5, 0.03, 16, 64);
    var ring2Mat = new THREE.MeshBasicMaterial({ color: 0xf9a8d4, transparent: true, opacity: 0.3 });
    var ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.x = Math.PI / 2;
    ring2.position.y = -2.6;
    ring2.name = 'ring2';
    crystalGroup.add(ring2);
    
    scene.add(crystalGroup);
  }

  function createCrystalGeometry(radius, height) {
    var geo = new THREE.BufferGeometry();
    var vertices = [];
    var indices = [];
    var sides = 6;
    var bodyHeight = height * 0.65;
    var pointHeight = height * 0.35;
    
    for (var i = 0; i < sides; i++) {
      var angle = (i / sides) * Math.PI * 2;
      vertices.push(Math.cos(angle) * radius, -bodyHeight / 2, Math.sin(angle) * radius);
    }
    
    var topRadius = radius * 0.85;
    for (var i = 0; i < sides; i++) {
      var angle = (i / sides) * Math.PI * 2;
      vertices.push(Math.cos(angle) * topRadius, bodyHeight / 2, Math.sin(angle) * topRadius);
    }
    
    vertices.push(0, bodyHeight / 2 + pointHeight, 0);
    vertices.push(0, -bodyHeight / 2, 0);
    
    var topPointIdx = sides * 2;
    var bottomCenterIdx = sides * 2 + 1;
    
    for (var i = 0; i < sides; i++) {
      var next = (i + 1) % sides;
      indices.push(i, next, i + sides);
      indices.push(next, next + sides, i + sides);
    }
    
    for (var i = 0; i < sides; i++) {
      var next = (i + 1) % sides;
      indices.push(i + sides, next + sides, topPointIdx);
    }
    
    for (var i = 0; i < sides; i++) {
      var next = (i + 1) % sides;
      indices.push(bottomCenterIdx, next, i);
    }
    
    geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    return geo;
  }

  function createParticles() {
    var geo = new THREE.BufferGeometry();
    var pos = new Float32Array(PARTICLE_COUNT * 3);
    var col = new Float32Array(PARTICLE_COUNT * 3);
    var vel = new Float32Array(PARTICLE_COUNT * 3);
    
    var palette = [
      new THREE.Color(0xc4b5fd),
      new THREE.Color(0xf9a8d4),
      new THREE.Color(0xfde68a),
      new THREE.Color(0xe0e7ff),
      new THREE.Color(0xffffff)
    ];
    
    for (var i = 0; i < PARTICLE_COUNT; i++) {
      var i3 = i * 3;
      var r = 5 + Math.random() * 10;
      var theta = Math.random() * Math.PI * 2;
      var phi = Math.acos(2 * Math.random() - 1);
      
      pos[i3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i3 + 2] = r * Math.cos(phi);
      
      var c = palette[Math.floor(Math.random() * palette.length)];
      col[i3] = c.r; col[i3 + 1] = c.g; col[i3 + 2] = c.b;
      
      vel[i3] = (Math.random() - 0.5) * 0.008;
      vel[i3 + 1] = (Math.random() - 0.5) * 0.008;
      vel[i3 + 2] = (Math.random() - 0.5) * 0.008;
    }
    
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.userData.velocities = vel;
    
    var canvas = document.createElement('canvas');
    canvas.width = 64; canvas.height = 64;
    var ctx = canvas.getContext('2d');
    var grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.15, 'rgba(255,255,255,0.9)');
    grad.addColorStop(0.4, 'rgba(255,230,255,0.4)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    var tex = new THREE.CanvasTexture(canvas);
    
    pMaterial = new THREE.PointsMaterial({
      size: 1.8,
      map: tex,
      vertexColors: true,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    
    particles = new THREE.Points(geo, pMaterial);
    scene.add(particles);
  }

  function initAudio() {
    audio = document.createElement('audio');
    audio.loop = true;
    var vol = document.getElementById('med-volume');
    if (vol) audio.volume = vol.value / 100;
  }

  function initEvents() {
    var track = document.getElementById('med-track');
    if (track) track.addEventListener('change', function() { if (this.value) loadTrack(this.value); });
    
    var play = document.getElementById('med-play');
    if (play) play.addEventListener('click', togglePlay);
    
    var vol = document.getElementById('med-volume');
    if (vol) {
      // 通常のinputイベント
      vol.addEventListener('input', function() { if (audio) audio.volume = this.value / 100; });
      
      // スマホ用タッチイベント対応
      var isDragging = false;
      
      vol.addEventListener('touchstart', function(e) {
        isDragging = true;
        e.stopPropagation();
      }, { passive: true });
      
      vol.addEventListener('touchmove', function(e) {
        if (!isDragging) return;
        e.stopPropagation();
        
        var rect = vol.getBoundingClientRect();
        var touch = e.touches[0];
        var percent = (touch.clientX - rect.left) / rect.width;
        percent = Math.max(0, Math.min(1, percent));
        vol.value = Math.round(percent * 100);
        if (audio) audio.volume = percent;
      }, { passive: true });
      
      vol.addEventListener('touchend', function() {
        isDragging = false;
      }, { passive: true });
    }
    
    var container = document.querySelector('.meditation-container');
    if (container) container.addEventListener('click', createRipple);
  }

  function loadTrack(url) {
    if (isPlaying) stopMeditation();
    
    if (typeof Hls !== 'undefined' && Hls.isSupported()) {
      if (hls) {
        hls.destroy();
      }
      hls = new Hls();
      hls.loadSource(url);
      hls.attachMedia(audio);
      hls.on(Hls.Events.MANIFEST_PARSED, function() {
        console.log('HLS: 音楽読み込み完了');
      });
      hls.on(Hls.Events.ERROR, function(event, data) {
        console.log('HLS Error:', data);
      });
    } else if (audio.canPlayType('application/vnd.apple.mpegurl')) {
      audio.src = url;
    }
    
    var breathing = document.getElementById('med-breathing');
    if (breathing) breathing.textContent = '▶ボタンをタップして瞑想開始';
  }

  function togglePlay() {
    var ts = document.getElementById('med-track');
    if (!ts || !ts.value) {
      alert('🎵 まず瞑想音楽を選択してください');
      return;
    }
    isPlaying ? stopMeditation() : startMeditation();
  }

  function startMeditation() {
    audio.play().then(function() {
      isPlaying = true;
      startTime = Date.now();
      updateUI(true);
      startMessages();
    }).catch(function(err) {
      console.log('Audio play error:', err);
      isPlaying = true;
      startTime = Date.now();
      updateUI(true);
      startMessages();
    });
  }

  function stopMeditation() {
    audio.pause();
    isPlaying = false;
    updateUI(false);
    stopMessages();
  }

  function updateUI(playing) {
    var icon = document.getElementById('med-icon');
    var text = document.getElementById('med-text');
    var btn = document.getElementById('med-play');
    var breathing = document.getElementById('med-breathing');
    var message = document.getElementById('med-message');
    var viz = document.getElementById('med-visualizer');
    
    if (icon) icon.textContent = playing ? '⏸' : '▶';
    if (text) text.textContent = playing ? '瞑想を止める' : '瞑想を始める';
    if (btn) btn.classList.toggle('playing', playing);
    if (breathing) breathing.textContent = playing ? '水晶のエネルギーを感じて...' : '▶ボタンをタップして瞑想開始';
    if (message) message.classList.toggle('visible', playing);
    if (viz) viz.classList.toggle('visible', playing);
  }

  function startMessages() {
    updateMessage();
    msgInterval = setInterval(updateMessage, 10000);
  }

  function stopMessages() {
    if (msgInterval) clearInterval(msgInterval);
  }

  function updateMessage() {
    var mt = document.getElementById('med-msg-text');
    if (mt) {
      msgIdx = (msgIdx + 1) % MESSAGES.length;
      mt.style.opacity = 0;
      setTimeout(function() {
        mt.textContent = MESSAGES[msgIdx];
        mt.style.opacity = 1;
      }, 500);
    }
  }

  function initVisualizer() {
    var viz = document.getElementById('med-visualizer');
    if (!viz) return;
    for (var i = 0; i < 36; i++) {
      var bar = document.createElement('div');
      bar.className = 'meditation-viz-bar';
      bar.style.height = '4px';
      viz.appendChild(bar);
    }
  }

  function updateVisualizer() {
    if (!isPlaying) return;
    var bars = document.querySelectorAll('.meditation-viz-bar');
    var time = Date.now() * 0.003;
    bars.forEach(function(bar, i) {
      var h = 4 + Math.abs(Math.sin(time + i * 0.3)) * 30 + Math.random() * 10;
      bar.style.height = h + 'px';
    });
  }

  function createRipple(e) {
    if (e.target.closest('.meditation-controls')) return;
    var container = document.querySelector('.meditation-container');
    var ripple = document.createElement('div');
    ripple.className = 'meditation-ripple';
    var rect = container.getBoundingClientRect();
    ripple.style.left = (e.clientX - rect.left) + 'px';
    ripple.style.top = (e.clientY - rect.top) + 'px';
    container.appendChild(ripple);
    setTimeout(function() { ripple.remove(); }, 2000);
    pulseEffect();
  }

  function pulseEffect() {
    if (!particles) return;
    var pos = particles.geometry.attributes.position.array;
    var vel = particles.geometry.userData.velocities;
    for (var i = 0; i < PARTICLE_COUNT; i++) {
      var i3 = i * 3;
      var x = pos[i3], y = pos[i3 + 1], z = pos[i3 + 2];
      var d = Math.sqrt(x*x + y*y + z*z) || 1;
      vel[i3] += (x / d) * 0.08;
      vel[i3 + 1] += (y / d) * 0.08;
      vel[i3 + 2] += (z / d) * 0.08;
    }
  }

  function animate() {
    requestAnimationFrame(animate);
    
    var intensity = 0;
    var bass = 0;
    
    if (isPlaying) {
      var t = Date.now() * 0.001;
      intensity = 0.3 + Math.sin(t) * 0.2 + Math.sin(t * 2.5) * 0.1;
      bass = 0.3 + Math.sin(t * 0.5) * 0.25 + Math.sin(t * 1.2) * 0.1;
      updateVisualizer();
    }
    
    updateCrystal(intensity, bass);
    updateParticles(intensity, bass);
    updateKinman(intensity);
    updateTimer();
    
    var t = Date.now() * 0.00008;
    camera.position.x = Math.sin(t) * 4;
    camera.position.z = Math.cos(t) * 4 + 10;
    camera.lookAt(0, 0, 0);
    
    renderer.render(scene, camera);
  }

  function updateCrystal(intensity, bass) {
    if (!crystalGroup) return;
    
    var time = Date.now() * 0.001;
    crystal.rotation.y += 0.003 + intensity * 0.008;
    crystalGroup.position.y = Math.sin(time * 0.5) * 0.3 * (1 + intensity);
    
    var core = crystalGroup.getObjectByName('core');
    if (core) {
      core.rotation.x += 0.01;
      core.rotation.y += 0.015;
      core.scale.setScalar(1 + intensity * 0.5);
      core.material.opacity = 0.4 + intensity * 0.4;
    }
    
    var innerGlow = crystalGroup.getObjectByName('innerGlow');
    if (innerGlow) {
      innerGlow.material.opacity = 0.5 + intensity * 0.5;
      innerGlow.scale.setScalar(0.3 + bass * 0.3);
    }
    
    var ring = crystalGroup.getObjectByName('ring');
    if (ring) {
      ring.rotation.z += 0.005 + intensity * 0.01;
      ring.material.opacity = 0.3 + intensity * 0.4;
    }
    
    var ring2 = crystalGroup.getObjectByName('ring2');
    if (ring2) {
      ring2.rotation.z -= 0.003 + intensity * 0.008;
      ring2.material.opacity = 0.2 + intensity * 0.3;
    }
    
    if (bass > 0.5) {
      crystalGroup.scale.setScalar(1 + bass * 0.05);
    } else {
      crystalGroup.scale.lerp(new THREE.Vector3(1, 1, 1), 0.05);
    }
  }

  function updateParticles(intensity, bass) {
    if (!particles) return;
    
    var pos = particles.geometry.attributes.position.array;
    var vel = particles.geometry.userData.velocities;
    var time = Date.now() * 0.001;
    
    for (var i = 0; i < PARTICLE_COUNT; i++) {
      var i3 = i * 3;
      var x = pos[i3], y = pos[i3 + 1], z = pos[i3 + 2];
      
      var boost = isPlaying ? (1 + intensity * 1.2) : 1;
      
      vel[i3] += (Math.sin(time + i * 0.1) * 0.002 + (Math.random() - 0.5) * 0.002) * boost;
      vel[i3 + 1] += (Math.cos(time + i * 0.1) * 0.002 + (Math.random() - 0.5) * 0.002) * boost;
      vel[i3 + 2] += Math.sin(time * 0.5 + i * 0.05) * 0.002 * boost;
      
      if (bass > 0.5) {
        var d = Math.sqrt(x*x + y*y + z*z) || 1;
        vel[i3] += (x / d) * bass * 0.008;
        vel[i3 + 1] += (y / d) * bass * 0.008;
        vel[i3 + 2] += (z / d) * bass * 0.008;
      }
      
      vel[i3] *= 0.985;
      vel[i3 + 1] *= 0.985;
      vel[i3 + 2] *= 0.985;
      
      x += vel[i3];
      y += vel[i3 + 1];
      z += vel[i3 + 2];
      
      var maxDist = 12 * (1 + intensity * 0.3);
      var d = Math.sqrt(x*x + y*y + z*z);
      if (d > maxDist) {
        var s = maxDist / d;
        x *= s; y *= s; z *= s;
        vel[i3] *= -0.3;
        vel[i3 + 1] *= -0.3;
        vel[i3 + 2] *= -0.3;
      }
      
      var minDist = 4;
      if (d < minDist) {
        var push = (minDist - d) * 0.02;
        vel[i3] += (x / d) * push;
        vel[i3 + 1] += (y / d) * push;
        vel[i3 + 2] += (z / d) * push;
      }
      
      pos[i3] = x;
      pos[i3 + 1] = y;
      pos[i3 + 2] = z;
    }
    
    particles.geometry.attributes.position.needsUpdate = true;
    particles.rotation.y += 0.0005 + intensity * 0.001;
    pMaterial.opacity = 0.6 + intensity * 0.3;
  }

  function updateKinman(intensity) {
    var kinman = document.querySelector('.meditation-kinman img');
    if (kinman) {
      var glow = 25 + intensity * 30;
      kinman.style.filter = 'drop-shadow(0 0 ' + glow + 'px rgba(255, 215, 0, ' + (0.4 + intensity * 0.3) + '))';
    }
  }

  function updateTimer() {
    if (!isPlaying) return;
    var elapsed = Math.floor((Date.now() - startTime) / 1000);
    var min = Math.floor(elapsed / 60).toString().padStart(2, '0');
    var sec = (elapsed % 60).toString().padStart(2, '0');
    var timer = document.getElementById('med-timer');
    if (timer) timer.textContent = min + ':' + sec;
  }

  function onResize() {
    var container = document.getElementById('meditation-canvas');
    if (!container || !camera || !renderer) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

