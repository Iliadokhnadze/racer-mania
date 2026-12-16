    (() => {
      'use strict';

      // =========================================================================
      // 1. CAREER DATA, CARS, PAINTS & UPGRADES
      // =========================================================================
      const CARS = [
        {
          id: '370z',
          name: 'Nissan 370Z',
          tagline: 'Balanced V6 Sports Coupe',
          price: 0,
          baseTopSpeed: 235,
          baseAccel: 46,
          baseHandling: 1.0,
          colors: [
            { name: 'Solar Flare Gold', hex: '#f59e0b' },
            { name: 'Crimson Undercover', hex: '#ef4444' },
            { name: 'Bay Cobalt Blue', hex: '#3b82f6' },
            { name: 'Emerald Drift', hex: '#10b981' },
            { name: 'Pearl Titanium', hex: '#e2e8f0' }
          ]
        },
        {
          id: 'elise',
          name: 'Lotus Elise',
          tagline: 'Featherweight Razor Cornerer',
          price: 38000,
          baseTopSpeed: 252,
          baseAccel: 54,
          baseHandling: 1.16,
          colors: [
            { name: 'Chrome Orange', hex: '#fb923c' },
            { name: 'Toxic Lime', hex: '#84cc16' },
            { name: 'Midnight Violet', hex: '#a855f7' },
            { name: 'Arctic Cyan', hex: '#06b6d4' },
            { name: 'Ruby Metallic', hex: '#e11d48' }
          ]
        },
        {
          id: 'gt2',
          name: 'Porsche 911 GT2',
          tagline: 'Twin-Turbo Highway Apex Predator',
          price: 75000,
          baseTopSpeed: 278,
          baseAccel: 63,
          baseHandling: 1.12,
          colors: [
            { name: 'Guards Red', hex: '#dc2626' },
            { name: 'Sunset Amber', hex: '#f59e0b' },
            { name: 'Stealth Gunmetal', hex: '#64748b' },
            { name: 'Electric Sapphire', hex: '#2563eb' },
            { name: 'Champagne Gold', hex: '#eab308' }
          ]
        }
      ];

      const EVENTS = [
        {
          id: 'highway_battle',
          title: 'Highway Battle',
          mode: 'battle',
          distance: 7000,
          reward: 14000,
          repReward: 250,
          heatLevel: 1,
          racerSpeeds: [214],
          summary: 'Outrun the rival street racer down the sunset coastal expressway while weaving through traffic.'
        },
        {
          id: 'cost_to_state',
          title: 'Cost to State',
          mode: 'pursuit',
          distance: 11000,
          reward: 22000,
          repReward: 420,
          heatLevel: 3,
          racerSpeedOffsets: [18, 15, 12, 9, 6, 3, 0],
          summary: 'RACE: You vs. 7 rivals. Avoid 3 pursuing police, 15 traffic cars, and two-car roadblocks cycling center, left, and right. Finish in the top 3 over 11 km.'
        },
        {
          id: 'sunset_sprint',
          title: 'Sunset Sprint',
          mode: 'sprint',
          distance: 15000,
          reward: 32000,
          repReward: 650,
          heatLevel: 2,
          racerSpeedOffsets: [18, 15, 12, 9, 6, 3, 0],
          summary: 'RACE: You vs. 7 rivals. Avoid 3 pursuing police, 15 traffic cars, and two-car roadblocks cycling center, left, and right. Finish in the top 3 over 15 km.'
        }
      ];
      const PODIUM_EVENT_IDS = new Set(['cost_to_state', 'sunset_sprint']);
      const MAX_RACER_SPEED_KMH = 300;
      const TRAFFIC_LOOKAHEAD_METERS = 1000;
      const TRAFFIC_SPAWN_DISTANCE = TRAFFIC_LOOKAHEAD_METERS - 100;

      const UPGRADE_COSTS = [0, 8500, 16500, 28000];
      const ENGINE_BUILDS = {
        '370z': [
          { id: 'factory', label: 'Factory V6', topSpeed: 0, accel: 0, rpmLimit: 7200 },
          { id: 'boost', label: 'Twin-Turbo V6', topSpeed: 22, accel: 14, rpmLimit: 7700 },
          { id: 'highrev', label: 'High-Rev V6', topSpeed: 9, accel: 21, rpmLimit: 8500 }
        ],
        elise: [
          { id: 'factory', label: 'Factory Inline-4', topSpeed: 0, accel: 0, rpmLimit: 7400 },
          { id: 'boost', label: 'Supercharged Inline-4', topSpeed: 18, accel: 16, rpmLimit: 7900 },
          { id: 'highrev', label: 'Track Inline-4', topSpeed: 8, accel: 22, rpmLimit: 8600 }
        ],
        gt2: [
          { id: 'factory', label: 'Twin-Turbo Flat-6', topSpeed: 0, accel: 0, rpmLimit: 7000 },
          { id: 'boost', label: 'High-Boost Flat-6', topSpeed: 24, accel: 16, rpmLimit: 7600 },
          { id: 'highrev', label: 'Endurance Flat-6', topSpeed: 12, accel: 20, rpmLimit: 8200 }
        ]
      };
      const TRANSMISSION_BUILDS = [
        { id: 'manual', label: '6-Speed Manual', topSpeed: 0, accel: 0, gears: 6 },
        { id: 'close', label: 'Close-Ratio 6-Speed', topSpeed: -5, accel: 13, gears: 6 },
        { id: 'dual', label: '7-Speed Dual-Clutch', topSpeed: 12, accel: 8, gears: 7 }
      ];
      const WHEEL_STYLES = [
        { id: 'factory', label: 'Factory 5-Spoke' },
        { id: 'split', label: 'Split-Spoke' },
        { id: 'turbofan', label: 'Turbofan' }
      ];
      const AERO_STYLES = [
        { id: 'stock', label: 'Factory Aero' },
        { id: 'street', label: 'Street Aero' },
        { id: 'track', label: 'Track Aero' }
      ];
      const BODY_KITS = [
        { id: 'stock', label: 'Factory Body' },
        { id: 'widebody', label: 'Widebody' },
        { id: 'track', label: 'Track Package' }
      ];
      const DECAL_STYLES = [
        { id: 'none', label: 'No Decals' },
        { id: 'stripes', label: 'Twin Racing Stripes' },
        { id: 'number', label: 'Competition Number' }
      ];

      const DEFAULT_SAVE = {
        cash: 25000,
        rep: 0,
        selectedCarIndex: 0,
        selectedColorIndex: 0,
        unlockedCars: [true, false, false],
        upgrades: {
          engine: 1,
          nitro: 1,
          armor: 1
        },
        vehicleBuilds: {},
        completedEvents: {}
      };

      let saveState = loadSave();
      let audioEnabled = true;
      let gameState = 'TITLE'; // TITLE | CAREER | GARAGE | RACING | PAUSED | RESULT

      function loadSave() {
        try {
          const raw = localStorage.getItem('nfs_undercover_hd_save_v1');
          if (!raw) return structuredClone(DEFAULT_SAVE);
          const parsed = JSON.parse(raw);
          return {
            cash: Number.isFinite(parsed.cash) ? parsed.cash : DEFAULT_SAVE.cash,
            rep: Number.isFinite(parsed.rep) ? parsed.rep : DEFAULT_SAVE.rep,
            selectedCarIndex: Number.isInteger(parsed.selectedCarIndex) ? parsed.selectedCarIndex : 0,
            selectedColorIndex: Number.isInteger(parsed.selectedColorIndex) ? parsed.selectedColorIndex : 0,
            unlockedCars: Array.isArray(parsed.unlockedCars) && parsed.unlockedCars.length === 3
              ? parsed.unlockedCars.map(Boolean)
              : [...DEFAULT_SAVE.unlockedCars],
            upgrades: {
              engine: Math.min(4, Math.max(1, parsed.upgrades?.engine || 1)),
              nitro: Math.min(4, Math.max(1, parsed.upgrades?.nitro || 1)),
              armor: Math.min(4, Math.max(1, parsed.upgrades?.armor || 1))
            },
            vehicleBuilds: parsed.vehicleBuilds && typeof parsed.vehicleBuilds === 'object' && !Array.isArray(parsed.vehicleBuilds)
              ? parsed.vehicleBuilds
              : {},
            completedEvents: parsed.completedEvents && typeof parsed.completedEvents === 'object'
              ? parsed.completedEvents
              : {}
          };
        } catch (err) {
          return structuredClone(DEFAULT_SAVE);
        }
      }

      function persistSave() {
        try {
          localStorage.setItem('nfs_undercover_hd_save_v1', JSON.stringify(saveState));
        } catch (err) {
          // Ignore storage quota errors
        }
      }

      function getVehicleBuild(carIdx = saveState.selectedCarIndex) {
        const car = CARS[carIdx];
        const stored = saveState.vehicleBuilds[car.id] || {};
        const engines = ENGINE_BUILDS[car.id];
        return {
          engine: engines.some(option => option.id === stored.engine) ? stored.engine : 'factory',
          transmission: TRANSMISSION_BUILDS.some(option => option.id === stored.transmission) ? stored.transmission : 'manual',
          wheelStyle: WHEEL_STYLES.some(option => option.id === stored.wheelStyle) ? stored.wheelStyle : 'factory',
          aero: AERO_STYLES.some(option => option.id === stored.aero) ? stored.aero : 'street',
          bodyKit: BODY_KITS.some(option => option.id === stored.bodyKit) ? stored.bodyKit : 'stock',
          decals: DECAL_STYLES.some(option => option.id === stored.decals) ? stored.decals : 'none',
          rideHeight: [-1, 0, 1].includes(Number(stored.rideHeight)) ? Number(stored.rideHeight) : 0
        };
      }

      function getCarStats(carIdx = saveState.selectedCarIndex) {
        const base = CARS[carIdx];
        const build = getVehicleBuild(carIdx);
        const engine = ENGINE_BUILDS[base.id].find(option => option.id === build.engine);
        const transmission = TRANSMISSION_BUILDS.find(option => option.id === build.transmission);
        const engLv = saveState.upgrades.engine;
        const nosLv = saveState.upgrades.nitro;
        const armLv = saveState.upgrades.armor;
        return {
          topSpeed: base.baseTopSpeed + (engLv - 1) * 16 + engine.topSpeed + transmission.topSpeed,
          accel: base.baseAccel + (engLv - 1) * 8 + engine.accel + transmission.accel,
          handling: base.baseHandling + (engLv - 1) * 0.03 + (build.rideHeight < 0 ? 0.05 : build.rideHeight > 0 ? -0.05 : 0),
          rpmLimit: engine.rpmLimit,
          gears: transmission.gears,
          nitroCapacity: 100 + (nosLv - 1) * 25,
          nitroBoost: 52 + (nosLv - 1) * 12,
          nitroRecharge: 9 + (nosLv - 1) * 3.2,
          maxHull: 100 + (armLv - 1) * 30
        };
      }

      // =========================================================================
      // 2. PROCEDURAL WEB AUDIO SYNTHESIZER (ENGINE, NITRO, COLLISION, SIREN)
      // =========================================================================
      const synthAudio = (() => {
        let ctx = null;
        let engineOsc = null;
        let engineGain = null;
        let subOsc = null;
        let subGain = null;
        let windFilter = null;
        let windGain = null;
        let tireFilter = null;
        let tireGain = null;
        let sirenTimer = 0;

        function ensureContext() {
          if (!audioEnabled) return null;
          if (!ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (!AudioCtx) return null;
            ctx = new AudioCtx();
            engineOsc = ctx.createOscillator();
            engineGain = ctx.createGain();
            engineOsc.type = 'sawtooth';
            engineOsc.frequency.value = 55;
            engineGain.gain.value = 0.0001;
            engineOsc.connect(engineGain);
            engineGain.connect(ctx.destination);
            engineOsc.start();

            subOsc = ctx.createOscillator();
            subGain = ctx.createGain();
            subOsc.type = 'sine';
            subOsc.frequency.value = 34;
            subGain.gain.value = 0.0001;
            subOsc.connect(subGain);
            subGain.connect(ctx.destination);
            subOsc.start();

            const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
            const noiseData = noiseBuffer.getChannelData(0);
            for (let i = 0; i < noiseData.length; i++) {
              noiseData[i] = Math.random() * 2 - 1;
            }
            const noiseSource = ctx.createBufferSource();
            noiseSource.buffer = noiseBuffer;
            noiseSource.loop = true;

            windFilter = ctx.createBiquadFilter();
            windFilter.type = 'lowpass';
            windFilter.frequency.value = 500;
            windGain = ctx.createGain();
            windGain.gain.value = 0.0001;
            noiseSource.connect(windFilter);
            windFilter.connect(windGain);
            windGain.connect(ctx.destination);

            tireFilter = ctx.createBiquadFilter();
            tireFilter.type = 'bandpass';
            tireFilter.frequency.value = 1800;
            tireFilter.Q.value = 0.7;
            tireGain = ctx.createGain();
            tireGain.gain.value = 0.0001;
            noiseSource.connect(tireFilter);
            tireFilter.connect(tireGain);
            tireGain.connect(ctx.destination);
            noiseSource.start();
          }
          if (ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
          }
          return ctx;
        }

        function updateEngine(active, speedRatio, nitroActive, dt, steeringIntensity = 0, rpmRatio = 0.1) {
          const audioCtx = ctx || ensureContext();
          if (!audioCtx || !engineOsc || !engineGain || !subOsc || !subGain || !windFilter || !windGain || !tireFilter || !tireGain) return;
          const now = audioCtx.currentTime;
          if (!active || !audioEnabled) {
            engineGain.gain.setTargetAtTime(0.0001, now, 0.08);
            subGain.gain.setTargetAtTime(0.0001, now, 0.08);
            windGain.gain.setTargetAtTime(0.0001, now, 0.08);
            tireGain.gain.setTargetAtTime(0.0001, now, 0.08);
            return;
          }
          const baseFreq = 48 + rpmRatio * 154 + (nitroActive ? 28 : 0);
          engineOsc.frequency.setTargetAtTime(baseFreq, now, 0.05);
          const targetGain = nitroActive ? 0.055 : 0.02 + rpmRatio * 0.025;
          engineGain.gain.setTargetAtTime(targetGain, now, 0.06);
          subOsc.frequency.setTargetAtTime(34 + speedRatio * 38 + (nitroActive ? 8 : 0), now, 0.08);
          subGain.gain.setTargetAtTime(0.008 + speedRatio * 0.016, now, 0.1);
          windFilter.frequency.setTargetAtTime(350 + speedRatio * 2000, now, 0.12);
          windGain.gain.setTargetAtTime(0.001 + speedRatio * 0.019, now, 0.12);
          tireFilter.frequency.setTargetAtTime(1300 + speedRatio * 1000, now, 0.08);
          tireGain.gain.setTargetAtTime(Math.min(0.035, steeringIntensity * speedRatio * 0.04), now, 0.06);

          sirenTimer += dt;
          if (sirenTimer > 0.65) {
            sirenTimer = 0;
          }
        }

        function playTone(freq, endFreq, duration, type = 'triangle', gainVal = 0.08) {
          const audioCtx = ensureContext();
          if (!audioCtx) return;
          const now = audioCtx.currentTime;
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = type;
          osc.frequency.setValueAtTime(freq, now);
          if (endFreq !== freq) {
            osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
          }
          gain.gain.setValueAtTime(gainVal, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now);
          osc.stop(now + duration + 0.02);
        }

        return {
          updateEngine,
          crash() {
            playTone(135, 34, 0.24, 'sawtooth', 0.14);
          },
          takedown() {
            playTone(220, 660, 0.28, 'square', 0.1);
          },
          nearMiss() {
            playTone(520, 840, 0.12, 'sine', 0.07);
          },
          shift(upshift) {
            playTone(upshift ? 390 : 190, upshift ? 135 : 360, 0.11, 'sawtooth', 0.055);
          },
          buy() {
            playTone(440, 880, 0.18, 'triangle', 0.09);
          }
        };
      })();

      // =========================================================================
      // 3. THREE.JS WIDESCREEN 3D WORLD & ANGULAR CAR BUILDER
      // =========================================================================
      const webglContainer = document.getElementById('webglContainer');
      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x1b1124, 0.001);

      const camera = new THREE.PerspectiveCamera(
        60,
        window.innerWidth / Math.max(1, window.innerHeight),
        0.1,
        1500
      );
      camera.position.set(0, 2.9, 6.6);
      camera.lookAt(0, 1.0, -16);

      const lowPowerDevice = window.matchMedia('(pointer: coarse)').matches ||
        (navigator.hardwareConcurrency || 8) <= 4;
      const maxPixelRatio = lowPowerDevice ? 1 : 1.5;
      const renderer = new THREE.WebGLRenderer({
        antialias: !lowPowerDevice,
        powerPreference: 'high-performance'
      });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
      renderer.shadowMap.enabled = !lowPowerDevice;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.24;
      webglContainer.appendChild(renderer.domElement);

      // Procedural Sunset Environment Map so clearcoat metallic curves reflect sky & horizon
      function createSunsetEnvMap() {
        try {
          const pmrem = new THREE.PMREMGenerator(renderer);
          pmrem.compileEquirectangularShader();
          const envScene = new THREE.Scene();
          const envCanvas = document.createElement('canvas');
          envCanvas.width = 256;
          envCanvas.height = 128;
          const ctx = envCanvas.getContext('2d');
          const grad = ctx.createLinearGradient(0, 0, 0, 128);
          grad.addColorStop(0.0, '#0f172a');
          grad.addColorStop(0.35, '#7c2d12');
          grad.addColorStop(0.50, '#fb923c');
          grad.addColorStop(0.56, '#fef08a');
          grad.addColorStop(0.62, '#1e293b');
          grad.addColorStop(1.0, '#090d16');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 256, 128);
          const tex = new THREE.CanvasTexture(envCanvas);
          const dome = new THREE.Mesh(
            new THREE.SphereGeometry(40, 24, 16),
            new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide })
          );
          envScene.add(dome);
          const rt = pmrem.fromScene(envScene, 0.03);
          pmrem.dispose();
          return rt.texture;
        } catch (err) {
          return null;
        }
      }

      const sunsetEnvMap = createSunsetEnvMap();
      if (sunsetEnvMap) {
        scene.environment = sunsetEnvMap;
      }

      // Sunset Sky Dome
      const skyCanvas = document.createElement('canvas');
      skyCanvas.width = 512;
      skyCanvas.height = 512;
      const skyCtx = skyCanvas.getContext('2d');
      const skyGrad = skyCtx.createLinearGradient(0, 0, 0, 512);
      skyGrad.addColorStop(0.0, '#090d1a');
      skyGrad.addColorStop(0.28, '#1e1b4b');
      skyGrad.addColorStop(0.48, '#9a3412');
      skyGrad.addColorStop(0.60, '#f97316');
      skyGrad.addColorStop(0.68, '#fde047');
      skyGrad.addColorStop(0.75, '#1e1b4b');
      skyGrad.addColorStop(1.0, '#090d1a');
      skyCtx.fillStyle = skyGrad;
      skyCtx.fillRect(0, 0, 512, 512);

      // Glowing sunset sun disc
      const sunDiscGrad = skyCtx.createRadialGradient(256, 325, 4, 256, 325, 78);
      sunDiscGrad.addColorStop(0.0, 'rgba(255, 251, 235, 1)');
      sunDiscGrad.addColorStop(0.35, 'rgba(253, 224, 71, 0.85)');
      sunDiscGrad.addColorStop(0.7, 'rgba(249, 115, 22, 0.3)');
      sunDiscGrad.addColorStop(1.0, 'rgba(249, 115, 22, 0)');
      skyCtx.fillStyle = sunDiscGrad;
      skyCtx.fillRect(140, 220, 232, 210);

      const skyDome = new THREE.Mesh(
        new THREE.SphereGeometry(720, 32, 24),
        new THREE.MeshBasicMaterial({
          map: new THREE.CanvasTexture(skyCanvas),
          side: THREE.BackSide,
          depthWrite: false
        })
      );
      skyDome.frustumCulled = false;
      scene.add(skyDome);

      // Balanced Multi-Angle Lighting
      scene.add(new THREE.AmbientLight(0xffedd5, 0.82));
      scene.add(new THREE.HemisphereLight(0xfb923c, 0x1e1b4b, 1.05));

      const sunLight = new THREE.DirectionalLight(0xffb703, 2.05);
      sunLight.position.set(18, 28, -65);
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.width = 1024;
      sunLight.shadow.mapSize.height = 1024;
      sunLight.shadow.camera.near = 5;
      sunLight.shadow.camera.far = 170;
      const sBound = 28;
      sunLight.shadow.camera.left = -sBound;
      sunLight.shadow.camera.right = sBound;
      sunLight.shadow.camera.top = sBound;
      sunLight.shadow.camera.bottom = -sBound;
      scene.add(sunLight);

      const chaseFillLight = new THREE.DirectionalLight(0xfde68a, 0.85);
      chaseFillLight.position.set(-10, 12, 24);
      scene.add(chaseFillLight);

      // Procedural Asphalt Road Texture with 4 Lanes, Shoulders & Tire Wear
      function createRoadTexture() {
        const c = document.createElement('canvas');
        c.width = 512;
        c.height = 512;
        const g = c.getContext('2d');

        // Base asphalt
        g.fillStyle = '#181c26';
        g.fillRect(0, 0, 512, 512);

        // Subtle asphalt grain
        for (let i = 0; i < 4200; i++) {
          const x = (i * 73) % 512;
          const y = (i * 137) % 512;
          g.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.08)';
          g.fillRect(x, y, 2, 2);
        }

        // Tire wear streaks along 4 lanes (x centers at 112, 208, 304, 400)
        const laneCenters = [112, 208, 304, 400];
        laneCenters.forEach(cx => {
          const wearGrad = g.createLinearGradient(cx - 32, 0, cx + 32, 0);
          wearGrad.addColorStop(0, 'rgba(5, 7, 12, 0)');
          wearGrad.addColorStop(0.5, 'rgba(5, 7, 12, 0.28)');
          wearGrad.addColorStop(1, 'rgba(5, 7, 12, 0)');
          g.fillStyle = wearGrad;
          g.fillRect(cx - 32, 0, 64, 512);
        });

        // Outer solid edge lines
        g.fillStyle = '#f8fafc';
        g.fillRect(54, 0, 7, 512);
        g.fillRect(451, 0, 7, 512);

        // Dashed lane dividers
        const dividers = [160, 256, 352];
        dividers.forEach(dx => {
          g.fillStyle = 'rgba(251, 191, 36, 0.78)';
          for (let y = 16; y < 512; y += 64) {
            g.fillRect(dx - 3, y, 6, 34);
          }
        });

        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(1, 18);
        tex.anisotropy = 4;
        return tex;
      }

      const roadTex = createRoadTexture();
      const ROAD_WIDTH = 16.4;
      let roadTravel = 0;
      function getRoadCurveX(z) {
        const progress = z - roadTravel;
        return Math.sin(progress * 0.007 + 0.35) * 20 +
          Math.sin(progress * 0.01 - 0.8) * 5.5;
      }

      function getRoadCurveSlope(z) {
        const sampleDistance = 3;
        return (getRoadCurveX(z + sampleDistance) - getRoadCurveX(z - sampleDistance)) /
          (sampleDistance * 2);
      }

      function getRoadCurveHeading(z) {
        return Math.atan(getRoadCurveSlope(z));
      }

      function getRoadElevation(z) {
        const phase = (z - roadTravel) * 0.024;
        return Math.sin(phase) * 0.58 + Math.sin(phase * 2 + 0.7) * 0.12;
      }

      const roadGeometry = new THREE.PlaneGeometry(ROAD_WIDTH, 320, 1, 80);
      const roadBaseX = Float32Array.from(
        roadGeometry.attributes.position.array.filter((_, index) => index % 3 === 0)
      );
      const roadMesh = new THREE.Mesh(
        roadGeometry,
        new THREE.MeshStandardMaterial({
          map: roadTex,
          roughness: 0.65,
          metalness: 0.14
        })
      );
      roadMesh.rotation.x = -Math.PI / 2;
      roadMesh.position.set(0, 0, -135);
      roadMesh.receiveShadow = true;
      roadMesh.frustumCulled = false;
      scene.add(roadMesh);

      function updateRoadElevation() {
        const vertices = roadGeometry.attributes.position;
        for (let i = 0; i < vertices.count; i++) {
          const worldZ = roadMesh.position.z - vertices.getY(i);
          vertices.setX(i, roadBaseX[i] + getRoadCurveX(worldZ));
          vertices.setZ(i, getRoadElevation(worldZ));
        }
        vertices.needsUpdate = true;
        roadGeometry.computeVertexNormals();
      }
      updateRoadElevation();

      // Coastal Bay Water beside Highway
      const bayWater = new THREE.Mesh(
        new THREE.PlaneGeometry(600, 420),
        new THREE.MeshStandardMaterial({
          color: 0x0c2438,
          roughness: 0.22,
          metalness: 0.78
        })
      );
      bayWater.rotation.x = -Math.PI / 2;
      bayWater.position.set(185, -1.8, -160);
      bayWater.frustumCulled = false;
      scene.add(bayWater);

      // Hillside / Cliff Ground on Left Side
      const leftTerrain = new THREE.Mesh(
        new THREE.PlaneGeometry(360, 420),
        new THREE.MeshStandardMaterial({
          color: 0x161924,
          roughness: 0.92,
          metalness: 0.05
        })
      );
      leftTerrain.rotation.x = -Math.PI / 2;
      leftTerrain.position.set(-188, -0.6, -160);
      leftTerrain.frustumCulled = false;
      scene.add(leftTerrain);

      function updateRoadsideEnvironment() {
        const roadCenterX = getRoadCurveX(0);
        bayWater.position.x = roadCenterX + 185;
        leftTerrain.position.x = roadCenterX - 188;
      }

      updateRoadsideEnvironment();

      // Repeating Scenery Segments (Barriers, Streetlights, Overpasses, Tri-City Skyline)
      const sceneryGroup = new THREE.Group();
      sceneryGroup.frustumCulled = false;
      scene.add(sceneryGroup);

      const scenerySegments = [];
      const SEGMENT_SPACING = 24;
      const SEGMENT_COUNT = 13;

      const barrierGeo = new THREE.BoxGeometry(0.42, 0.92, SEGMENT_SPACING - 0.3);
      const barrierMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.65, metalness: 0.2 });
      const poleGeo = new THREE.CylinderGeometry(0.08, 0.11, 7.2, 8);
      const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.35 });
      const lampBulbGeo = new THREE.SphereGeometry(0.22, 8, 8);
      const lampBulbMat = new THREE.MeshBasicMaterial({ color: 0xfdba74 });

      for (let i = 0; i < SEGMENT_COUNT; i++) {
        const seg = new THREE.Group();
        seg.frustumCulled = false;

        // Left & right highway guardrails
        const leftBar = new THREE.Mesh(barrierGeo, barrierMat);
        leftBar.position.set(-ROAD_WIDTH * 0.5 - 0.25, 0.46, 0);
        leftBar.castShadow = true;

        const rightBar = new THREE.Mesh(barrierGeo, barrierMat);
        rightBar.position.set(ROAD_WIDTH * 0.5 + 0.25, 0.46, 0);
        rightBar.castShadow = true;

        seg.add(leftBar, rightBar);

        // Streetlight poles every 2 segments
        if (i % 2 === 0) {
          const poleL = new THREE.Mesh(poleGeo, poleMat);
          poleL.position.set(-ROAD_WIDTH * 0.5 - 0.75, 3.6, 0);
          const bulbL = new THREE.Mesh(lampBulbGeo, lampBulbMat);
          bulbL.position.set(-ROAD_WIDTH * 0.5 + 0.35, 7.1, 0);

          const poleR = new THREE.Mesh(poleGeo, poleMat);
          poleR.position.set(ROAD_WIDTH * 0.5 + 0.75, 3.6, 0);
          const bulbR = new THREE.Mesh(lampBulbGeo, lampBulbMat);
          bulbR.position.set(ROAD_WIDTH * 0.5 - 0.35, 7.1, 0);

          seg.add(poleL, bulbL, poleR, bulbR);
        }

        // Overhead Highway Truss Arch every 4 segments
        if (i % 4 === 1) {
          const spanBeam = new THREE.Mesh(
            new THREE.BoxGeometry(ROAD_WIDTH + 3.2, 0.75, 1.3),
            new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.75, roughness: 0.35 })
          );
          spanBeam.position.set(0, 7.8, 0);
          seg.add(spanBeam);
        }

        // Tri-City Bay Skyline Towers on Right Horizon
        if (i % 2 === 1) {
          const bHeight = 22 + ((i * 19) % 42);
          const bWidth = 11 + ((i * 7) % 10);
          const bDepth = 11 + ((i * 11) % 9);
          const tower = new THREE.Mesh(
            new THREE.BoxGeometry(bWidth, bHeight, bDepth),
            new THREE.MeshStandardMaterial({
              color: i % 4 === 1 ? 0x172033 : 0x1f192e,
              roughness: 0.5,
              metalness: 0.45
            })
          );
          tower.position.set(36 + ((i * 13) % 24), bHeight * 0.5 - 2, 0);
          seg.add(tower);
        }

        seg.position.z = -i * SEGMENT_SPACING;
        seg.traverse(obj => { obj.frustumCulled = false; });
        sceneryGroup.add(seg);
        scenerySegments.push(seg);
      }

      // =========================================================================
      // ANGULAR 3D CAR FACTORY (NEVER INVISIBLE, DISTINCT SILHOUETTES)
      // =========================================================================
      function createCar3D(options = {}) {
        const {
          color = '#f59e0b',
          carModel = '370z',
          isCop = false,
          isTruck = false,
          hasSpoiler = true,
          wheelStyle = 'factory',
          bodyKit = 'stock',
          aeroStyle = hasSpoiler ? 'street' : 'stock',
          decals = 'none',
          rideHeight = 0,
          highDetail = false
        } = options;

        const root = new THREE.Group();
        root.visible = true;
        root.frustumCulled = false;
        root.userData.rideHeight = rideHeight * 0.1;
        const wheelOutset = bodyKit === 'track' ? 0.13 : bodyKit === 'widebody' ? 0.08 : 0;
        root.userData.halfWidth = isTruck ? 1.15 : 0.92 + wheelOutset + 0.12;
        root.userData.halfLength = isTruck ? 2.55 : 2.4;

        const bodyMat = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(color),
          metalness: highDetail ? 0.72 : 0.65,
          roughness: highDetail ? 0.18 : 0.22,
          clearcoat: 1.0,
          clearcoatRoughness: highDetail ? 0.05 : 0.08,
          envMap: sunsetEnvMap || null,
          envMapIntensity: highDetail ? 1.45 : 1.25,
          transparent: false,
          depthWrite: true,
          side: THREE.FrontSide
        });

        const darkTrimMat = new THREE.MeshStandardMaterial({
          color: 0x111827,
          metalness: 0.45,
          roughness: 0.55,
          transparent: false,
          depthWrite: true
        });

        const glassMat = new THREE.MeshPhysicalMaterial({
          color: 0x090d16,
          metalness: highDetail ? 0.1 : 0.85,
          roughness: highDetail ? 0.04 : 0.08,
          clearcoat: 1.0,
          clearcoatRoughness: highDetail ? 0.03 : 0.08,
          transmission: highDetail ? 0.42 : 0,
          transparent: highDetail,
          opacity: highDetail ? 0.86 : 1,
          ior: highDetail ? 1.52 : 1.5,
          envMap: sunsetEnvMap || null,
          envMapIntensity: 1.4,
          depthWrite: !highDetail
        });

        function buildExtrudedProfile(points, width, bevelSize = 0.08, bevelThick = 0.07, smooth = false) {
          const shape = new THREE.Shape();
          if (smooth) {
            const curve = new THREE.SplineCurve(
              points.map(([x, y]) => new THREE.Vector2(x, y))
            );
            curve.getPoints(40).forEach((point, index) => {
              if (index === 0) shape.moveTo(point.x, point.y);
              else shape.lineTo(point.x, point.y);
            });
          } else {
            shape.moveTo(points[0][0], points[0][1]);
            for (let i = 1; i < points.length; i++) {
              const curr = points[i];
              shape.lineTo(curr[0], curr[1]);
            }
          }
          shape.closePath();

          const geo = new THREE.ExtrudeGeometry(shape, {
            depth: width,
            bevelEnabled: true,
            bevelSegments: smooth ? 6 : 3,
            steps: 2,
            bevelSize,
            bevelThickness: bevelThick,
            curveSegments: smooth ? 18 : 8
          });
          geo.translate(0, 0, -width * 0.5);
          geo.rotateY(Math.PI * 0.5);
          geo.computeVertexNormals();
          return geo;
        }

        if (isTruck) {
          const cabProfile = [
            [2.35, 0.24], [2.42, 0.62], [2.05, 1.02], [1.45, 1.78],
            [0.45, 1.84], [0.45, 0.24]
          ];
          const cab = new THREE.Mesh(buildExtrudedProfile(cabProfile, 1.85, 0.10, 0.08), bodyMat);
          cab.castShadow = true;
          cab.receiveShadow = true;

          const cargoProfile = [
            [0.45, 0.34], [0.45, 2.25], [-2.35, 2.25], [-2.40, 0.34]
          ];
          const cargoMat = new THREE.MeshStandardMaterial({
            color: 0xe2e8f0,
            roughness: 0.42,
            metalness: 0.25,
            transparent: false,
            depthWrite: true
          });
          const cargo = new THREE.Mesh(buildExtrudedProfile(cargoProfile, 1.96, 0.10, 0.08), cargoMat);
          cargo.castShadow = true;
          cargo.receiveShadow = true;
          root.add(cab, cargo);
        } else {
          let bodyProfile;
          let cabinProfile;
          let bodyWidth = 1.66;
          let cabinWidth = 1.24;

          if (carModel === 'elise') {
            bodyProfile = [
              [2.10, 0.20], [2.18, 0.42], [1.70, 0.62], [0.88, 0.68],
              [-0.42, 0.70], [-1.55, 0.80], [-2.06, 0.68], [-2.12, 0.24]
            ];
            cabinProfile = [
              [0.86, 0.66], [0.26, 0.94], [-0.52, 0.94], [-1.22, 0.70]
            ];
            bodyWidth = 1.58;
            cabinWidth = 1.04;
          } else if (carModel === 'gt2') {
            bodyProfile = [
              [2.18, 0.20], [2.24, 0.46], [1.76, 0.72], [1.00, 0.80],
              [-0.76, 0.84], [-1.82, 0.90], [-2.18, 0.72], [-2.16, 0.24]
            ];
            cabinProfile = [
              [1.02, 0.73], [0.30, 1.18], [-0.62, 1.16], [-1.68, 0.82]
            ];
            bodyWidth = 1.84;
            cabinWidth = 1.28;
          } else {
            bodyProfile = [
              [2.22, 0.20], [2.28, 0.44], [1.82, 0.70], [1.08, 0.78],
              [0.22, 0.76], [-0.82, 0.82], [-1.78, 0.88], [-2.18, 0.72], [-2.16, 0.24]
            ];
            cabinProfile = [
              [1.18, 0.72], [0.44, 1.14], [-0.50, 1.12], [-1.56, 0.80]
            ];
            bodyWidth = 1.76;
            cabinWidth = 1.24;
          }

          if (highDetail) {
            const realisticProfiles = carModel === 'elise'
              ? {
                  body: [
                    [2.08, 0.23], [2.15, 0.43], [1.74, 0.59], [1.02, 0.66],
                    [0.08, 0.68], [-1.02, 0.73], [-1.80, 0.76], [-2.06, 0.58],
                    [-2.06, 0.25], [-1.32, 0.19], [0.88, 0.19]
                  ],
                  cabin: [[0.88, 0.63], [0.34, 0.92], [-0.42, 0.92], [-1.08, 0.68]],
                  bodyWidth: 1.56,
                  cabinWidth: 1.02
                }
              : carModel === 'gt2'
                ? {
                    body: [
                      [2.16, 0.23], [2.23, 0.46], [1.78, 0.68], [1.06, 0.76],
                      [-0.18, 0.79], [-1.25, 0.86], [-1.96, 0.78], [-2.14, 0.52],
                      [-2.10, 0.23], [-1.20, 0.19], [1.05, 0.19]
                    ],
                    cabin: [[1.04, 0.71], [0.32, 1.16], [-0.58, 1.13], [-1.62, 0.79]],
                    bodyWidth: 1.84,
                    cabinWidth: 1.24
                  }
                : {
                    body: [
                      [2.22, 0.23], [2.29, 0.45], [1.84, 0.69], [1.12, 0.77],
                      [0.18, 0.77], [-0.86, 0.83], [-1.84, 0.87], [-2.16, 0.64],
                      [-2.12, 0.23], [-1.15, 0.19], [1.10, 0.19]
                    ],
                    cabin: [[1.12, 0.71], [0.38, 1.13], [-0.46, 1.10], [-1.52, 0.79]],
                    bodyWidth: 1.76,
                    cabinWidth: 1.20
                  };
            bodyProfile = realisticProfiles.body;
            cabinProfile = realisticProfiles.cabin;
            bodyWidth = realisticProfiles.bodyWidth;
            cabinWidth = realisticProfiles.cabinWidth;
          }

          bodyWidth += bodyKit === 'widebody' ? 0.20 : bodyKit === 'track' ? 0.32 : 0;
          const lowerBody = new THREE.Mesh(
            buildExtrudedProfile(bodyProfile, bodyWidth, 0.09, 0.08, highDetail),
            bodyMat
          );
          lowerBody.castShadow = true;
          lowerBody.receiveShadow = true;
          root.add(lowerBody);

          if (highDetail) {
            const interiorGroup = new THREE.Group();
            const tub = new THREE.Mesh(
              new THREE.BoxGeometry(cabinWidth * 0.86, 0.26, 1.45),
              darkTrimMat
            );
            tub.position.set(0, 0.68, -0.05);
            interiorGroup.add(tub);
            [-0.28, 0.28].forEach(x => {
              const seatBack = new THREE.Mesh(
                new THREE.BoxGeometry(0.32, 0.38, 0.09),
                darkTrimMat
              );
              seatBack.position.set(x, 0.86, 0.22);
              seatBack.rotation.x = -0.22;
              const headrest = new THREE.Mesh(
                new THREE.BoxGeometry(0.20, 0.13, 0.08),
                new THREE.MeshStandardMaterial({ color: 0x080b12, roughness: 0.72 })
              );
              headrest.position.set(x, 1.04, 0.28);
              interiorGroup.add(seatBack, headrest);
            });
            const dash = new THREE.Mesh(
              new THREE.BoxGeometry(cabinWidth * 0.84, 0.16, 0.32),
              darkTrimMat
            );
            dash.position.set(0, 0.78, -0.58);
            const steeringWheel = new THREE.Mesh(
              new THREE.TorusGeometry(0.11, 0.018, 10, 20),
              darkTrimMat
            );
            steeringWheel.position.set(-0.28, 0.84, -0.40);
            steeringWheel.rotation.x = -0.35;
            interiorGroup.add(dash, steeringWheel);
            root.add(interiorGroup);
          }

          const glassCanopy = new THREE.Mesh(
            buildExtrudedProfile(cabinProfile, cabinWidth, 0.06, 0.05, highDetail),
            glassMat
          );
          glassCanopy.castShadow = true;
          root.add(glassCanopy);

          const roofCapProfile = [
            [cabinProfile[0][0] - 0.12, cabinProfile[0][1] + 0.04],
            [cabinProfile[1][0], cabinProfile[1][1] + 0.03],
            [cabinProfile[2][0], cabinProfile[2][1] + 0.03],
            [cabinProfile[3][0] + 0.05, cabinProfile[3][1] + 0.02]
          ];
          const roofMat = isCop
            ? new THREE.MeshPhysicalMaterial({
                color: 0xf8fafc,
                metalness: 0.4,
                roughness: 0.2,
                clearcoat: 1.0,
                transparent: false,
                depthWrite: true
              })
            : bodyMat;
          const roofCap = new THREE.Mesh(
            buildExtrudedProfile(roofCapProfile, cabinWidth - 0.04, 0.045, 0.04, highDetail),
            roofMat
          );
          roofCap.position.y = 0.015;
          root.add(roofCap);

          // Angular fender edges follow the wheel arches without rounding the body silhouette.
          const archRadius = bodyKit === 'track' ? 0.48 : bodyKit === 'widebody' ? 0.45 : 0.42;
          const archGeo = new THREE.TorusGeometry(archRadius, bodyKit === 'stock' ? 0.065 : 0.095, 8, 18, Math.PI);
          archGeo.rotateY(Math.PI / 2);
          const archOutset = bodyKit === 'track' ? 0.13 : bodyKit === 'widebody' ? 0.08 : 0;
          const archPositions = [
            [-0.94 - archOutset, 0.36, -1.32],
            [0.94 + archOutset, 0.36, -1.32],
            [-0.95 - archOutset, 0.36, 1.32],
            [0.95 + archOutset, 0.36, 1.32]
          ];
          archPositions.forEach(([ax, ay, az]) => {
            const arch = new THREE.Mesh(archGeo, bodyMat);
            arch.position.set(ax, ay, az);
            root.add(arch);
          });
          if (bodyKit !== 'stock') {
            const flareMat = new THREE.MeshStandardMaterial({ color: 0x171b22, metalness: 0.35, roughness: 0.62 });
            const flareGeo = new THREE.BoxGeometry(0.10, 0.16, 0.72);
            [-1, 1].forEach(side => {
              [-1.32, 1.32].forEach(z => {
                const flare = new THREE.Mesh(flareGeo, flareMat);
                flare.position.set(side * (bodyWidth * 0.5 + 0.01), 0.58, z);
                root.add(flare);
              });
            });
          }

          if (highDetail) {
            const rivetGeo = new THREE.SphereGeometry(0.014, 8, 8);
            const rivetMat = new THREE.MeshStandardMaterial({
              color: 0xcbd5e1,
              metalness: 0.92,
              roughness: 0.16
            });
            archPositions.forEach(([ax, ay, az]) => {
              const side = ax < 0 ? -1 : 1;
              [0.35, 0.95, 1.57, 2.19, 2.79].forEach(angle => {
                const rivet = new THREE.Mesh(rivetGeo, rivetMat);
                rivet.position.set(
                  ax + side * 0.07,
                  ay + Math.sin(angle) * (archRadius + 0.06),
                  az - Math.cos(angle) * (archRadius + 0.06)
                );
                root.add(rivet);
              });
            });

            const seamMat = new THREE.MeshBasicMaterial({ color: 0x05070b });
            const chromeMat = new THREE.MeshStandardMaterial({
              color: 0xf1f5f9,
              metalness: 0.96,
              roughness: 0.1
            });
            const doorSeamGeo = new THREE.BoxGeometry(0.014, 0.36, 0.012);
            const handleGeo = new THREE.BoxGeometry(0.024, 0.032, 0.15);
            [-1, 1].forEach(side => {
              const sideX = side * (bodyWidth * 0.5 + 0.092);
              const frontSeam = new THREE.Mesh(doorSeamGeo, seamMat);
              frontSeam.position.set(sideX, 0.52, -0.62);
              const rearSeam = new THREE.Mesh(doorSeamGeo, seamMat);
              rearSeam.position.set(sideX, 0.52, 0.48);
              const handle = new THREE.Mesh(handleGeo, chromeMat);
              handle.position.set(sideX + side * 0.004, 0.69, 0.32);
              root.add(frontSeam, rearSeam, handle);
            });
            const hoodSeam = new THREE.Mesh(
              new THREE.BoxGeometry(bodyWidth * 0.68, 0.012, 0.014),
              seamMat
            );
            hoodSeam.position.set(0, carModel === 'elise' ? 0.66 : 0.77, -1.86);
            root.add(hoodSeam);
          }

          // Side Mirrors
          const mirrorGeo = new THREE.SphereGeometry(0.11, 12, 10);
          mirrorGeo.scale(1.35, 0.75, 0.9);
          const mirrorL = new THREE.Mesh(mirrorGeo, bodyMat);
          mirrorL.position.set(-0.96, 0.82, -0.58);
          const mirrorR = mirrorL.clone();
          mirrorR.position.x = 0.96;
          root.add(mirrorL, mirrorR);

          // Front Splitter
          const splitter = new THREE.Mesh(
            new THREE.CylinderGeometry(0.95, 1.02, 0.08, 12, 1, false, -Math.PI * 0.5, Math.PI),
            darkTrimMat
          );
          splitter.rotation.y = Math.PI;
          splitter.scale.set(bodyKit === 'track' ? 1.2 : 1.0, 1.0, 0.45);
          splitter.position.set(0, 0.18, -1.96);
          root.add(splitter);

          if (bodyKit === 'track' || aeroStyle === 'track') {
            const canardGeo = new THREE.BoxGeometry(0.48, 0.05, 0.22);
            [-1, 1].forEach(side => {
              const canard = new THREE.Mesh(canardGeo, darkTrimMat);
              canard.position.set(side * 0.82, 0.27, -2.02);
              canard.rotation.y = side * 0.12;
              root.add(canard);
            });
          }

          const grilleShape = new THREE.Shape();
          if (carModel === 'elise') {
            grilleShape.moveTo(-0.34, -0.08);
            grilleShape.lineTo(0.34, -0.08);
            grilleShape.lineTo(0.27, 0.10);
            grilleShape.lineTo(-0.27, 0.10);
          } else {
            grilleShape.moveTo(-0.64, -0.12);
            grilleShape.lineTo(0.64, -0.12);
            grilleShape.lineTo(0.48, 0.12);
            grilleShape.lineTo(-0.48, 0.12);
          }
          grilleShape.closePath();
          const grille = new THREE.Mesh(
            new THREE.ShapeGeometry(grilleShape),
            new THREE.MeshBasicMaterial({ color: 0x080b12, side: THREE.DoubleSide })
          );
          grille.rotation.y = Math.PI;
          grille.position.set(0, 0.37, -2.245);
          root.add(grille);

          const headShape = new THREE.Shape();
          if (carModel === '370z') {
            headShape.moveTo(-0.21, -0.06);
            headShape.lineTo(-0.12, 0.10);
            headShape.lineTo(0.10, 0.13);
            headShape.lineTo(0.24, 0.07);
            headShape.lineTo(0.17, 0.00);
            headShape.lineTo(-0.02, 0.03);
            headShape.lineTo(-0.16, -0.11);
          } else if (carModel === 'elise') {
            headShape.absellipse(0, 0, 0.14, 0.105, 0, Math.PI * 2);
          } else {
            headShape.absellipse(0, 0, 0.15, 0.13, 0, Math.PI * 2);
          }
          headShape.closePath();
          const headMat = new THREE.MeshBasicMaterial({ color: 0xfef9c3, side: THREE.DoubleSide });
          const headGeo = new THREE.ShapeGeometry(headShape);
          const headL = new THREE.Mesh(headGeo, headMat);
          headL.rotation.y = Math.PI;
          headL.position.set(-0.66, 0.57, -2.25);
          const headR = headL.clone();
          headR.position.x = 0.66;
          headR.scale.x = -1;
          root.add(headL, headR);

          if (carModel !== 'elise') {
            const ventMat = new THREE.MeshStandardMaterial({ color: 0x10151d, roughness: 0.7, metalness: 0.25 });
            const ventGeo = new THREE.BoxGeometry(0.07, 0.18, carModel === 'gt2' ? 0.48 : 0.34);
            [-1, 1].forEach(side => {
              const vent = new THREE.Mesh(ventGeo, ventMat);
              vent.position.set(side * (carModel === 'gt2' ? 0.91 : 0.85), 0.62, carModel === 'gt2' ? 0.68 : 0.34);
              root.add(vent);
            });
          } else {
            const sillGeo = new THREE.BoxGeometry(0.08, 0.10, 1.85);
            [-0.81, 0.81].forEach(x => {
              const sill = new THREE.Mesh(sillGeo, darkTrimMat);
              sill.position.set(x, 0.24, 0.12);
              root.add(sill);
            });
          }

          if (bodyKit !== 'stock') {
            const skirt = new THREE.Mesh(
              new THREE.BoxGeometry(0.11, 0.11, 2.45),
              darkTrimMat
            );
            const leftSkirt = skirt.clone();
            leftSkirt.position.set(-bodyWidth * 0.5 - 0.02, 0.26, 0.05);
            const rightSkirt = skirt.clone();
            rightSkirt.position.set(bodyWidth * 0.5 + 0.02, 0.26, 0.05);
            root.add(leftSkirt, rightSkirt);
          }

          if (decals !== 'none') {
            const decalMat = new THREE.MeshBasicMaterial({
              color: color.toLowerCase() === '#e2e8f0' ? 0x0f172a : 0xf8fafc,
              side: THREE.DoubleSide
            });
            if (decals === 'stripes') {
              const stripeGeo = new THREE.BoxGeometry(0.075, 0.018, 1.3);
              [-0.16, 0.16].forEach(x => {
                const stripe = new THREE.Mesh(stripeGeo, decalMat);
                stripe.position.set(x, carModel === 'elise' ? 0.81 : 0.84, -1.18);
                root.add(stripe);
              });
            } else if (decals === 'number') {
              const numberPlate = new THREE.Mesh(
                new THREE.PlaneGeometry(0.42, 0.3),
                decalMat
              );
              numberPlate.rotation.y = Math.PI / 2;
              numberPlate.position.set(bodyWidth * 0.5 + 0.015, 0.59, 0.1);
              root.add(numberPlate);
            }
          }

          // Rear Diffuser & Twin Exhaust Tips
          const diffuser = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.20, 0.24), darkTrimMat);
          diffuser.position.set(0, 0.25, 2.16);
          root.add(diffuser);

          const exhaustGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.22, 14);
          exhaustGeo.rotateX(Math.PI / 2);
          const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.95, roughness: 0.12 });
          const exL = new THREE.Mesh(exhaustGeo, chromeMat);
          exL.position.set(-0.48, 0.24, 2.24);
          const exR = exL.clone();
          exR.position.x = 0.48;
          root.add(exL, exR);

          // Curved GT Rear Spoiler
          if (aeroStyle !== 'stock' && !isCop) {
            const wingHeight = aeroStyle === 'track' ? (carModel === 'gt2' ? 1.26 : 1.16) : (carModel === 'gt2' ? 1.05 : 0.92);
            const wingSpan = aeroStyle === 'track' ? 1.12 : 0.92;
            const wingCurve = new THREE.CatmullRomCurve3([
              new THREE.Vector3(-wingSpan, wingHeight, 2.02),
              new THREE.Vector3(-0.45, wingHeight + 0.05, 1.96),
              new THREE.Vector3(0, wingHeight + 0.06, 1.94),
              new THREE.Vector3(0.45, wingHeight + 0.05, 1.96),
              new THREE.Vector3(wingSpan, wingHeight, 2.02)
            ]);
            const wingGeo = new THREE.TubeGeometry(wingCurve, 18, 0.055, 8, false);
            wingGeo.scale(1, 1, 2.2);
            const wing = new THREE.Mesh(wingGeo, darkTrimMat);
            wing.position.z = -2.25;

            const strutGeo = new THREE.BoxGeometry(0.06, aeroStyle === 'track' ? 0.38 : 0.26, 0.22);
            const strutL = new THREE.Mesh(strutGeo, darkTrimMat);
            strutL.position.set(-0.56, wingHeight - 0.16, 1.96);
            strutL.rotation.x = -0.22;
            const strutR = strutL.clone();
            strutR.position.x = 0.56;
            root.add(wing, strutL, strutR);
            if (aeroStyle === 'track') {
              const endplateGeo = new THREE.BoxGeometry(0.05, 0.28, 0.34);
              [-1, 1].forEach(side => {
                const endplate = new THREE.Mesh(endplateGeo, darkTrimMat);
                endplate.position.set(side * wingSpan, wingHeight - 0.02, 2.1);
                root.add(endplate);
              });
            }
          }

          // Police Lightbar
          if (isCop) {
            const barBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.10, 1.05, 12), darkTrimMat);
            barBase.rotation.z = Math.PI / 2;
            barBase.position.set(0, 1.24, 0.12);
            const redBeacon = new THREE.Mesh(
              new THREE.CylinderGeometry(0.085, 0.085, 0.44, 12),
              new THREE.MeshBasicMaterial({ color: 0xef4444 })
            );
            redBeacon.rotation.z = Math.PI / 2;
            redBeacon.position.set(-0.28, 1.26, 0.12);
            const blueBeacon = new THREE.Mesh(
              new THREE.CylinderGeometry(0.085, 0.085, 0.44, 12),
              new THREE.MeshBasicMaterial({ color: 0x3b82f6 })
            );
            blueBeacon.rotation.z = Math.PI / 2;
            blueBeacon.position.set(0.28, 1.26, 0.12);
            root.add(barBase, redBeacon, blueBeacon);
            root.userData.redBeacon = redBeacon;
            root.userData.blueBeacon = blueBeacon;
          }
        }

        // 4 Tires & Alloy Rims
        const wheels = [];
        const wheelOffset = bodyKit === 'track' ? 0.13 : bodyKit === 'widebody' ? 0.08 : 0;
        const wheelRideOffset = rideHeight * 0.1;
        const wheelPositions = [
          [-0.92 - wheelOffset, 0.36 - wheelRideOffset, -1.32],
          [0.92 + wheelOffset, 0.36 - wheelRideOffset, -1.32],
          [-0.93 - wheelOffset, 0.36 - wheelRideOffset, 1.32],
          [0.93 + wheelOffset, 0.36 - wheelRideOffset, 1.32]
        ];
        const tireGeo = new THREE.TorusGeometry(0.27, 0.105, 12, 24);
        tireGeo.rotateY(Math.PI / 2);
        const rimGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.24, 16);
        rimGeo.rotateZ(Math.PI / 2);
        const hubGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.26, 12);
        hubGeo.rotateZ(Math.PI / 2);

        const tireMat = new THREE.MeshStandardMaterial({ color: 0x0b0d11, roughness: 0.85, transparent: false, depthWrite: true });
        const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.16, transparent: false, depthWrite: true });
        const hubMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.8, roughness: 0.25, transparent: false, depthWrite: true });
        const brakeGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.035, 16);
        brakeGeo.rotateZ(Math.PI / 2);
        const brakeMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.8, roughness: 0.35 });
        const caliperGeo = highDetail ? new THREE.BoxGeometry(0.055, 0.145, 0.085) : null;
        const caliperMat = highDetail
          ? new THREE.MeshPhysicalMaterial({
              color: carModel === 'gt2' ? 0xeab308 : 0xdc2626,
              metalness: 0.5,
              roughness: 0.22,
              clearcoat: 1
            })
          : null;
        const lugGeo = highDetail ? new THREE.CylinderGeometry(0.009, 0.009, 0.03, 8) : null;
        if (lugGeo) lugGeo.rotateZ(Math.PI / 2);
        const lugMat = highDetail
          ? new THREE.MeshStandardMaterial({ color: 0xf1f5f9, metalness: 0.96, roughness: 0.1 })
          : null;
        const spokeGeo = new THREE.BoxGeometry(
          wheelStyle === 'turbofan' ? 0.055 : 0.045,
          wheelStyle === 'turbofan' ? 0.31 : 0.29,
          0.045
        );
        const spokeCount = wheelStyle === 'split' ? 10 : wheelStyle === 'turbofan' ? 8 : 5;

        wheelPositions.forEach(([wx, wy, wz]) => {
          const wGroup = new THREE.Group();
          wGroup.add(
            new THREE.Mesh(tireGeo, tireMat),
            new THREE.Mesh(rimGeo, rimMat),
            new THREE.Mesh(hubGeo, hubMat)
          );
          const outside = wx < 0 ? -1 : 1;
          const brakeDisk = new THREE.Mesh(brakeGeo, brakeMat);
          brakeDisk.position.x = outside * 0.10;
          wGroup.add(brakeDisk);
          if (highDetail) {
            const caliper = new THREE.Mesh(caliperGeo, caliperMat);
            caliper.position.set(outside * 0.075, 0.07, -0.10);
            caliper.rotation.x = -0.35;
            wGroup.add(caliper);
            for (let lugIndex = 0; lugIndex < 5; lugIndex++) {
              const angle = (lugIndex / 5) * Math.PI * 2;
              const lug = new THREE.Mesh(lugGeo, lugMat);
              lug.position.set(
                outside * 0.128,
                Math.sin(angle) * 0.038,
                Math.cos(angle) * 0.038
              );
              wGroup.add(lug);
            }
          }
          for (let spokeIndex = 0; spokeIndex < spokeCount; spokeIndex++) {
            const spoke = new THREE.Mesh(spokeGeo, rimMat);
            spoke.position.x = outside * 0.15;
            spoke.rotation.x = (spokeIndex / spokeCount) * Math.PI * 2 + (wheelStyle === 'turbofan' ? 0.25 : 0);
            wGroup.add(spoke);
          }
          wGroup.position.set(wx, wy, wz);
          root.add(wGroup);
          wheels.push(wGroup);
        });
        root.userData.wheels = wheels;

        // Taillight Bars
        const tailMat = new THREE.MeshBasicMaterial({ color: 0xff1e1e });
        const tailWidth = carModel === 'gt2' ? 0.68 : carModel === 'elise' ? 0.34 : 0.48;
        const tailGeo = new THREE.BoxGeometry(tailWidth, 0.11, 0.08);
        const tailL = new THREE.Mesh(tailGeo, tailMat);
        tailL.position.set(-0.58, 0.60, 2.25);
        tailL.rotation.y = carModel === '370z' ? 0.16 : 0;
        const tailR = tailL.clone();
        tailR.position.x = 0.56;
        tailR.rotation.y = carModel === '370z' ? -0.16 : 0;
        root.add(tailL, tailR);
        if (carModel === 'gt2') {
          const centerTail = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.07, 0.08), tailMat);
          centerTail.position.set(0, 0.60, 2.25);
          root.add(centerTail);
        }
        root.userData.tailMat = tailMat;

        // Twin Nitrous Exhaust Flames
        const flameGeo = new THREE.ConeGeometry(0.13, 1.05, 12);
        flameGeo.rotateX(Math.PI / 2);
        const flameMat = new THREE.MeshBasicMaterial({
          color: 0x38bdf8,
          transparent: true,
          opacity: 0.92,
          depthWrite: false
        });
        const flameL = new THREE.Mesh(flameGeo, flameMat);
        flameL.position.set(-0.48, 0.24, 2.75);
        flameL.visible = false;
        const flameR = flameL.clone();
        flameR.position.x = 0.48;
        root.add(flameL, flameR);
        root.userData.flames = [flameL, flameR];

        // Soft Ground Contact Shadow
        const shadowPlane = new THREE.Mesh(
          new THREE.PlaneGeometry(2.35, 4.8),
          new THREE.MeshBasicMaterial({
            color: 0x000000,
            transparent: true,
            opacity: 0.52,
            depthWrite: false
          })
        );
        shadowPlane.rotation.x = -Math.PI / 2;
        shadowPlane.position.y = 0.03;
        root.add(shadowPlane);

        root.traverse(obj => {
          obj.frustumCulled = false;
        });

        root.userData.bodyMat = bodyMat;
        return root;
      }

      let playerMesh = createCar3D({
        color: '#f59e0b',
        carModel: '370z',
        hasSpoiler: true,
        highDetail: true
      });
      scene.add(playerMesh);

      const trafficGroup = new THREE.Group();
      trafficGroup.frustumCulled = false;
      scene.add(trafficGroup);

      const roadblockGroup = new THREE.Group();
      roadblockGroup.frustumCulled = false;
      scene.add(roadblockGroup);

      const rivalMesh = createCar3D({ color: '#38bdf8', carModel: 'elise', hasSpoiler: true });
      rivalMesh.visible = false;
      scene.add(rivalMesh);
      const rivalMeshes = [rivalMesh];
      const extraRivalStyles = [
        { color: '#ef4444', carModel: 'gt2' },
        { color: '#84cc16', carModel: '370z' },
        { color: '#a855f7', carModel: 'elise' },
        { color: '#eab308', carModel: 'gt2' },
        { color: '#06b6d4', carModel: '370z' },
        { color: '#f97316', carModel: 'elise' }
      ];

      function ensureRivalMeshes(count) {
        while (rivalMeshes.length < count) {
          const style = extraRivalStyles[rivalMeshes.length - 1];
          const mesh = createCar3D({ ...style, hasSpoiler: true });
          mesh.visible = false;
          scene.add(mesh);
          rivalMeshes.push(mesh);
        }
        return rivalMeshes.slice(0, count);
      }

      const copMesh = createCar3D({ color: '#0f172a', carModel: '370z', isCop: true, hasSpoiler: false });
      copMesh.visible = false;
      scene.add(copMesh);
      const backupCopMesh = createCar3D({ color: '#0f172a', carModel: '370z', isCop: true, hasSpoiler: false });
      backupCopMesh.visible = false;
      scene.add(backupCopMesh);
      const thirdCopMesh = createCar3D({ color: '#0f172a', carModel: '370z', isCop: true, hasSpoiler: false });
      thirdCopMesh.visible = false;
      scene.add(thirdCopMesh);
      const copMeshes = [copMesh, backupCopMesh, thirdCopMesh];

      // =========================================================================
      // 4. 2D POST-FX OVERLAY CANVAS (SPEED LINES, SUN FLARE, SIREN GLOW)
      // =========================================================================
      const fxCanvas = document.getElementById('fxCanvas');
      const fxCtx = fxCanvas.getContext('2d');

      function resizeViewport() {
        const w = window.innerWidth;
        const h = Math.max(1, window.innerHeight);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
        fxCanvas.width = w;
        fxCanvas.height = h;
      }
      window.addEventListener('resize', resizeViewport);
      resizeViewport();

      function renderPostFX(dt, speedRatio, nitroActive, sirenActive, elapsed) {
        const w = fxCanvas.width;
        const h = fxCanvas.height;
        fxCtx.clearRect(0, 0, w, h);

        // Subtle sunset horizon glow
        const flareX = w * 0.5;
        const flareY = h * 0.28;
        const flareGrad = fxCtx.createRadialGradient(flareX, flareY, 8, flareX, flareY, Math.min(w, h) * 0.36);
        flareGrad.addColorStop(0, 'rgba(254, 240, 138, 0.16)');
        flareGrad.addColorStop(0.45, 'rgba(251, 146, 60, 0.06)');
        flareGrad.addColorStop(1, 'rgba(251, 146, 60, 0)');
        fxCtx.fillStyle = flareGrad;
        fxCtx.fillRect(0, 0, w, h);

        // Police siren edge flash
        if (sirenActive) {
          const pulse = Math.sin(elapsed * 18);
          const edgeGrad = fxCtx.createLinearGradient(0, 0, w, 0);
          edgeGrad.addColorStop(0, pulse > 0 ? 'rgba(239, 68, 68, 0.22)' : 'rgba(59, 130, 246, 0.22)');
          edgeGrad.addColorStop(0.2, 'rgba(0, 0, 0, 0)');
          edgeGrad.addColorStop(0.8, 'rgba(0, 0, 0, 0)');
          edgeGrad.addColorStop(1, pulse > 0 ? 'rgba(59, 130, 246, 0.22)' : 'rgba(239, 68, 68, 0.22)');
          fxCtx.fillStyle = edgeGrad;
          fxCtx.fillRect(0, 0, w, h);
        }

        // High-speed / Nitrous radial speed lines
        const intensity = Math.max(0, (speedRatio - 0.65) * 1.6 + (nitroActive ? 0.65 : 0));
        if (intensity > 0.05) {
          const cx = w * 0.5;
          const cy = h * 0.45;
          const maxR = Math.hypot(cx, cy);
          const count = 34;
          fxCtx.save();
          fxCtx.lineWidth = nitroActive ? 2.2 : 1.4;
          for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2 + Math.sin(elapsed * 12 + i) * 0.015;
            const innerR = maxR * (0.52 + ((i * 19) % 20) * 0.012);
            const outerR = maxR * 1.05;
            fxCtx.strokeStyle = nitroActive
              ? `rgba(125, 211, 252, ${Math.min(0.45, intensity * 0.28)})`
              : `rgba(255, 255, 255, ${Math.min(0.26, intensity * 0.16)})`;
            fxCtx.beginPath();
            fxCtx.moveTo(cx + Math.cos(angle) * innerR, cy + Math.sin(angle) * innerR);
            fxCtx.lineTo(cx + Math.cos(angle) * outerR, cy + Math.sin(angle) * outerR);
            fxCtx.stroke();
          }
          fxCtx.restore();
        }
      }

      // =========================================================================
      // 5. INPUT HANDLING (KEYBOARD + TOUCH CONTROLS)
      // =========================================================================
      const keys = {
        left: false,
        right: false,
        gas: false,
        brake: false,
        nitro: false
      };
      const touchNitroButton = document.getElementById('touchNitro');
      const touchNitroInput = window.matchMedia('(pointer: coarse)').matches ||
        (navigator.maxTouchPoints || 0) > 0;
      let touchNitroLatched = false;

      function setTouchNitroLatched(enabled) {
        touchNitroLatched = enabled;
        keys.nitro = enabled;
        touchNitroButton.classList.toggle('active', enabled);
        touchNitroButton.setAttribute('aria-pressed', String(enabled));
      }

      window.addEventListener('keydown', e => {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = true;
        if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = true;
        if (e.code === 'ArrowUp' || e.code === 'KeyW') keys.gas = true;
        if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.brake = true;
        if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
          if (gameState === 'RACING') e.preventDefault();
          keys.nitro = true;
        }
        if (e.code === 'Escape' || e.code === 'KeyP') {
          if (gameState === 'RACING') pauseRace();
          else if (gameState === 'PAUSED') resumeRace();
        }
      });

      window.addEventListener('keyup', e => {
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
        if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
        if (e.code === 'ArrowUp' || e.code === 'KeyW') keys.gas = false;
        if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.brake = false;
        if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
          keys.nitro = false;
        }
      });

      function bindTouchButton(el, keyName) {
        let activeTogglePointer = null;
        const activate = e => {
          e.preventDefault();
          if (keyName === 'nitro' && touchNitroInput) {
            if (activeTogglePointer !== null) return;
            activeTogglePointer = e.pointerId;
            setTouchNitroLatched(!touchNitroLatched);
          } else {
            keys[keyName] = true;
            el.classList.add('active');
          }
          if (el.setPointerCapture && e.pointerId !== undefined) {
            el.setPointerCapture(e.pointerId);
          }
        };
        const deactivate = e => {
          e.preventDefault();
          if (keyName === 'nitro' && touchNitroInput) {
            if (activeTogglePointer === e.pointerId) activeTogglePointer = null;
            return;
          }
          keys[keyName] = false;
          el.classList.remove('active');
        };
        el.addEventListener('pointerdown', activate);
        el.addEventListener('pointerup', deactivate);
        el.addEventListener('pointercancel', deactivate);
        el.addEventListener('lostpointercapture', deactivate);
      }

      bindTouchButton(document.getElementById('touchLeft'), 'left');
      bindTouchButton(document.getElementById('touchRight'), 'right');
      bindTouchButton(document.getElementById('touchGas'), 'gas');
      bindTouchButton(document.getElementById('touchBrake'), 'brake');
      bindTouchButton(document.getElementById('touchNitro'), 'nitro');

      function releaseAllControls() {
        Object.keys(keys).forEach(key => { keys[key] = false; });
        touchNitroLatched = false;
        document.querySelectorAll('.touch-pad-btn.active').forEach(button => {
          button.classList.remove('active');
        });
        touchNitroButton.setAttribute('aria-pressed', 'false');
      }

      window.addEventListener('blur', releaseAllControls);
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          releaseAllControls();
          if (gameState === 'RACING') pauseRace();
        }
      });

      // =========================================================================
      // 6. UI SCREENS, CAREER, GARAGE & RACING SIMULATION
      // =========================================================================
      const screens = {
        TITLE: document.getElementById('screenTitle'),
        CAREER: document.getElementById('screenCareer'),
        GARAGE: document.getElementById('screenGarage'),
        RACING: document.getElementById('screenRaceHud'),
        PAUSED: document.getElementById('screenPause'),
        RESULT: document.getElementById('screenResult')
      };

      const toastBanner = document.getElementById('toastBanner');
      let toastTimeout = null;

      function showToast(msg) {
        toastBanner.textContent = msg;
        toastBanner.classList.remove('hidden');
        clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
          toastBanner.classList.add('hidden');
        }, 2400);
      }

      function updateTopHud() {
        document.getElementById('hudCash').textContent = saveState.cash.toLocaleString();
        document.getElementById('hudRep').textContent = saveState.rep.toLocaleString();
        document.getElementById('hudActiveCarBadge').textContent = CARS[saveState.selectedCarIndex].name.toUpperCase();
        document.getElementById('btnPauseRace').classList.toggle('hidden', gameState !== 'RACING');
      }

      function setScreen(nextState) {
        gameState = nextState;
        Object.entries(screens).forEach(([key, el]) => {
          el.classList.toggle('hidden', key !== nextState);
        });
        updateTopHud();
        if (nextState === 'CAREER') renderCareerScreen();
        if (nextState === 'GARAGE') renderGarageScreen();
      }

      let activeCarAppearanceKey = null;

      function syncPlayerCarAppearance() {
        const car = CARS[saveState.selectedCarIndex];
        const colorObj = car.colors[saveState.selectedColorIndex % car.colors.length];
        const build = getVehicleBuild(saveState.selectedCarIndex);
        const appearanceKey = JSON.stringify([car.id, colorObj.hex, build]);
        if (activeCarAppearanceKey !== appearanceKey) {
          const prevPos = playerMesh ? playerMesh.position.clone() : new THREE.Vector3(0, 0, 0);
          const prevRot = playerMesh ? playerMesh.rotation.clone() : new THREE.Euler(0, 0, 0);
          if (playerMesh) {
            scene.remove(playerMesh);
            disposeCarResources(playerMesh);
          }
          playerMesh = createCar3D({
            color: colorObj.hex,
            carModel: car.id,
            hasSpoiler: build.aero !== 'stock',
            wheelStyle: build.wheelStyle,
            bodyKit: build.bodyKit,
            aeroStyle: build.aero,
            decals: build.decals,
            rideHeight: build.rideHeight,
            highDetail: true
          });
          playerMesh.position.copy(prevPos);
          playerMesh.rotation.copy(prevRot);
          scene.add(playerMesh);
          activeCarAppearanceKey = appearanceKey;
        }
        playerMesh.visible = true;
      }

      const garagePreviewCanvas = document.getElementById('garagePreviewCanvas');
      let garagePreviewRenderer = null;
      let garagePreviewScene = null;
      let garagePreviewCamera = null;
      let garagePreviewCar = null;
      let garagePreviewKey = null;
      let garagePreviewFailed = false;

      function disposeCarResources(car) {
        const geometries = new Set();
        const materials = new Set();
        car.traverse(object => {
          if (object.geometry) geometries.add(object.geometry);
          if (Array.isArray(object.material)) object.material.forEach(material => materials.add(material));
          else if (object.material) materials.add(object.material);
        });
        geometries.forEach(geometry => geometry.dispose());
        materials.forEach(material => material.dispose());
      }

      function syncGaragePreview() {
        if (garagePreviewFailed) return;
        try {
          if (!garagePreviewRenderer) {
            garagePreviewScene = new THREE.Scene();
            garagePreviewScene.background = new THREE.Color(0x080d16);
            garagePreviewScene.environment = sunsetEnvMap || null;
            garagePreviewCamera = new THREE.PerspectiveCamera(35, 1, 0.1, 80);
            garagePreviewCamera.position.set(4.6, 3.1, 5.4);
            garagePreviewCamera.lookAt(0, 0.72, 0);
            garagePreviewRenderer = new THREE.WebGLRenderer({
              canvas: garagePreviewCanvas,
              antialias: !lowPowerDevice,
              alpha: false,
              powerPreference: 'low-power'
            });
            garagePreviewRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
            garagePreviewRenderer.toneMapping = THREE.ACESFilmicToneMapping;
            garagePreviewRenderer.toneMappingExposure = 1.15;
            garagePreviewScene.add(new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 1.45));
            const keyLight = new THREE.DirectionalLight(0xffedd5, 2.1);
            keyLight.position.set(-4, 8, 5);
            garagePreviewScene.add(keyLight);
            const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.1);
            rimLight.position.set(4, 4, -5);
            garagePreviewScene.add(rimLight);
            const floor = new THREE.Mesh(
              new THREE.PlaneGeometry(40, 40),
              new THREE.MeshBasicMaterial({ color: 0x101722 })
            );
            floor.rotation.x = -Math.PI / 2;
            floor.position.y = -0.035;
            garagePreviewScene.add(floor);
          }

          const car = CARS[saveState.selectedCarIndex];
          const color = car.colors[saveState.selectedColorIndex % car.colors.length];
          const build = getVehicleBuild(saveState.selectedCarIndex);
          const previewKey = JSON.stringify([car.id, color.hex, build]);
          document.getElementById('garagePreviewName').textContent = car.name;
          if (garagePreviewKey !== previewKey) {
            if (garagePreviewCar) {
              garagePreviewScene.remove(garagePreviewCar);
              disposeCarResources(garagePreviewCar);
            }
            garagePreviewCar = createCar3D({
              color: color.hex,
              carModel: car.id,
              hasSpoiler: build.aero !== 'stock',
              wheelStyle: build.wheelStyle,
              bodyKit: build.bodyKit,
              aeroStyle: build.aero,
              decals: build.decals,
              rideHeight: build.rideHeight,
              highDetail: true
            });
            garagePreviewCar.position.y = garagePreviewCar.userData.rideHeight;
            garagePreviewCar.rotation.y = -0.55;
            garagePreviewScene.add(garagePreviewCar);
            garagePreviewKey = previewKey;
          }
          renderGaragePreview();
        } catch (error) {
          garagePreviewFailed = true;
          console.error('Unable to render the garage car preview.', error);
          showToast('3D preview could not be initialized.');
        }
      }

      function renderGaragePreview(elapsed = 0) {
        if (!garagePreviewRenderer || !garagePreviewCar) return;
        const width = garagePreviewCanvas.clientWidth;
        const height = garagePreviewCanvas.clientHeight;
        if (!width || !height) return;
        if (garagePreviewRenderer.domElement.width !== Math.floor(width * garagePreviewRenderer.getPixelRatio()) ||
            garagePreviewRenderer.domElement.height !== Math.floor(height * garagePreviewRenderer.getPixelRatio())) {
          garagePreviewRenderer.setSize(width, height, false);
          garagePreviewCamera.aspect = width / height;
          garagePreviewCamera.updateProjectionMatrix();
        }
        garagePreviewCar.rotation.y = -0.55 + Math.sin(elapsed * 0.35) * 0.13;
        garagePreviewRenderer.render(garagePreviewScene, garagePreviewCamera);
      }

      function createGaugeTicks(groupId, maxValue, suffix = '') {
        const group = document.getElementById(groupId);
        const ns = 'http://www.w3.org/2000/svg';
        for (let i = 0; i <= 12; i++) {
          const angle = -135 + (270 * i) / 12;
          const major = i % 3 === 0;
          const tick = document.createElementNS(ns, 'line');
          tick.setAttribute('x1', '50');
          tick.setAttribute('y1', major ? '9' : '11');
          tick.setAttribute('x2', '50');
          tick.setAttribute('y2', '17');
          tick.setAttribute('class', major ? 'gauge-tick gauge-tick-major' : 'gauge-tick');
          tick.setAttribute('transform', `rotate(${angle} 50 50)`);
          group.appendChild(tick);

          if (major) {
            const label = document.createElementNS(ns, 'text');
            label.setAttribute('x', '50');
            label.setAttribute('y', '27');
            label.setAttribute('text-anchor', 'middle');
            label.setAttribute('fill', '#cbd5e1');
            label.setAttribute('font-size', '5');
            label.setAttribute('font-weight', '800');
            const radians = (angle * Math.PI) / 180;
            label.setAttribute('x', String(50 + Math.sin(radians) * 25));
            label.setAttribute('y', String(50 - Math.cos(radians) * 25 + 1.5));
            label.textContent = `${Math.round((maxValue * i) / 12)}${suffix}`;
            group.appendChild(label);
          }
        }
      }

      function getTransmissionState(speedKmh, stats) {
        const speedPerGear = stats.topSpeed / stats.gears;
        const gear = Math.min(stats.gears, Math.max(1, Math.floor(speedKmh / speedPerGear) + 1));
        const gearProgress = speedKmh >= stats.topSpeed
          ? 1
          : Math.max(0, Math.min(1, speedKmh / speedPerGear - (gear - 1)));
        const rpm = speedKmh < 1 ? 850 : 900 + (stats.rpmLimit - 900) * gearProgress;
        return { gear, rpm };
      }

      function updateRaceGauges(speedKmh, stats, transmissionState = getTransmissionState(speedKmh, stats)) {
        const speedRatio = Math.max(0, Math.min(1, speedKmh / 320));
        const rpmRatio = Math.max(0, Math.min(1, transmissionState.rpm / 9000));
        const speedAngle = -135 + speedRatio * 270;
        const rpmAngle = -135 + rpmRatio * 270;

        document.getElementById('hudSpeed').textContent = Math.round(speedKmh);
        document.getElementById('speedGaugeNeedle').setAttribute('transform', `rotate(${speedAngle} 50 50)`);
        document.getElementById('hudRpm').textContent = Math.round(transmissionState.rpm / 100) * 100;
        document.getElementById('hudGear').textContent = `G${transmissionState.gear}`;
        document.getElementById('rpmGaugeNeedle').setAttribute('transform', `rotate(${rpmAngle} 50 50)`);
      }

      function renderCareerScreen() {
        const list = document.getElementById('eventList');
        list.innerHTML = '';
        EVENTS.forEach(ev => {
          const doneCount = saveState.completedEvents[ev.id] || 0;
          const card = document.createElement('div');
          card.className = 'rounded-xl bg-white/5 border border-white/10 p-5 flex flex-col justify-between gap-4';
          card.innerHTML = `
            <div>
              <div class="flex items-center justify-between gap-2 mb-2">
                <span class="text-xs font-extrabold uppercase tracking-wider text-amber-400">HEAT LV.${ev.heatLevel}</span>
                ${doneCount > 0 ? `<span class="rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-bold px-2.5 py-0.5">WON ×${doneCount}</span>` : ''}
              </div>
              <h3 class="text-lg sm:text-xl font-black uppercase text-white mb-1.5">${ev.title}</h3>
              <p class="text-xs sm:text-sm text-slate-300 leading-relaxed">${ev.summary}</p>
            </div>
            <div class="space-y-3">
              <div class="flex items-center justify-between text-xs font-bold pt-2 border-t border-white/10">
                <span class="text-emerald-400">+$${ev.reward.toLocaleString()}</span>
                <span class="text-amber-300">+${ev.repReward} REP</span>
                <span class="text-slate-400">${(ev.distance / 1000).toFixed(1)} KM</span>
              </div>
              <button class="btn-primary w-full rounded-xl py-2.5 text-xs sm:text-sm uppercase tracking-wider" data-event-id="${ev.id}">
                Start Event
              </button>
            </div>
          `;
          card.querySelector('button').addEventListener('click', () => startRace(ev));
          list.appendChild(card);
        });
      }

      function renderGarageScreen() {
        const carCards = document.getElementById('garageCarCards');
        carCards.innerHTML = '';

        CARS.forEach((car, idx) => {
          const unlocked = saveState.unlockedCars[idx];
          const selected = saveState.selectedCarIndex === idx;
          const btn = document.createElement('button');
          btn.className = `w-full text-left rounded-xl p-3 border transition ${
            selected
              ? 'bg-amber-500/20 border-amber-400'
              : 'bg-white/5 border-white/10 hover:bg-white/10'
          }`;
          btn.innerHTML = `
            <div class="flex items-center justify-between">
              <span class="text-sm font-black text-white">${car.name}</span>
              <span class="text-[11px] font-extrabold ${unlocked ? 'text-emerald-400' : 'text-amber-300'}">
                ${unlocked ? 'OWNED' : `$${car.price.toLocaleString()}`}
              </span>
            </div>
            <div class="text-[11px] text-slate-400 mt-0.5">${car.tagline}</div>
          `;
          btn.addEventListener('click', () => {
            if (unlocked) {
              saveState.selectedCarIndex = idx;
              saveState.selectedColorIndex = 0;
              persistSave();
              syncPlayerCarAppearance();
              updateTopHud();
              renderGarageScreen();
            } else if (saveState.cash >= car.price) {
              saveState.cash -= car.price;
              saveState.unlockedCars[idx] = true;
              saveState.selectedCarIndex = idx;
              saveState.selectedColorIndex = 0;
              persistSave();
              syncPlayerCarAppearance();
              updateTopHud();
              renderGarageScreen();
              synthAudio.buy();
              showToast(`Unlocked ${car.name}!`);
            } else {
              showToast(`Need $${(car.price - saveState.cash).toLocaleString()} more cash.`);
            }
          });
          carCards.appendChild(btn);
        });

        const activeCar = CARS[saveState.selectedCarIndex];
        const actionRow = document.getElementById('garageCarActionRow');
        actionRow.innerHTML = `
          <div class="rounded-xl bg-white/5 border border-white/10 p-3 text-xs text-slate-300 flex items-center justify-between">
            <span>Active Ride: <strong class="text-white">${activeCar.name}</strong></span>
            <span class="text-right text-amber-300 font-bold">
              ${getCarStats(saveState.selectedCarIndex).topSpeed} KM/H · ${getCarStats(saveState.selectedCarIndex).gears}-speed
            </span>
          </div>
        `;

        // Paint swatches
        const swatchWrap = document.getElementById('paintSwatches');
        swatchWrap.innerHTML = '';
        const currentColor = activeCar.colors[saveState.selectedColorIndex % activeCar.colors.length];
        document.getElementById('selectedPaintName').textContent = currentColor.name;

        activeCar.colors.forEach((cObj, cIdx) => {
          const swatch = document.createElement('button');
          swatch.title = cObj.name;
          swatch.className = `w-9 h-9 rounded-full border-2 transition transform hover:scale-105 ${
            cIdx === saveState.selectedColorIndex ? 'border-white scale-110 ring-2 ring-amber-400' : 'border-white/30'
          }`;
          swatch.style.backgroundColor = cObj.hex;
          swatch.addEventListener('click', () => {
            saveState.selectedColorIndex = cIdx;
            persistSave();
            syncPlayerCarAppearance();
            renderGarageScreen();
          });
          swatchWrap.appendChild(swatch);
        });

        const build = getVehicleBuild(saveState.selectedCarIndex);
        const buildRows = document.getElementById('vehicleBuildRows');
        buildRows.innerHTML = '';
        const buildControls = [
          { key: 'engine', label: 'Engine', options: ENGINE_BUILDS[activeCar.id] },
          { key: 'transmission', label: 'Transmission', options: TRANSMISSION_BUILDS },
          { key: 'wheelStyle', label: 'Wheels', options: WHEEL_STYLES },
          { key: 'aero', label: 'Aero', options: AERO_STYLES },
          { key: 'bodyKit', label: 'Body Kit', options: BODY_KITS },
          { key: 'decals', label: 'Decals', options: DECAL_STYLES },
          {
            key: 'rideHeight',
            label: 'Ride Height',
            options: [
              { id: -1, label: 'Lowered' },
              { id: 0, label: 'Factory' },
              { id: 1, label: 'Raised' }
            ]
          }
        ];

        buildControls.forEach(control => {
          const box = document.createElement('label');
          box.className = 'rounded-xl bg-white/5 border border-white/10 p-3 flex flex-col gap-2';
          const title = document.createElement('span');
          title.className = 'text-[11px] font-extrabold uppercase tracking-wider text-slate-300';
          title.textContent = control.label;
          const select = document.createElement('select');
          select.className = 'w-full rounded-lg bg-slate-900 border border-white/15 px-2.5 py-2 text-xs font-bold text-white focus:outline-none focus:border-amber-400';
          control.options.forEach(option => {
            const optionEl = document.createElement('option');
            optionEl.value = String(option.id);
            optionEl.textContent = option.label;
            select.appendChild(optionEl);
          });
          select.value = String(build[control.key]);
          select.addEventListener('change', () => {
            const currentBuild = getVehicleBuild(saveState.selectedCarIndex);
            const selectedValue = control.key === 'rideHeight'
              ? Number(select.value)
              : select.value;
            saveState.vehicleBuilds[activeCar.id] = {
              ...currentBuild,
              [control.key]: selectedValue
            };
            persistSave();
            syncPlayerCarAppearance();
            renderGarageScreen();
          });
          box.append(title, select);
          buildRows.appendChild(box);
        });

        // Performance upgrades
        const upgRows = document.getElementById('upgradeRows');
        upgRows.innerHTML = '';
        const specs = [
          { key: 'engine', label: 'Engine & ECU' },
          { key: 'nitro', label: 'Nitrous System' },
          { key: 'armor', label: 'Chassis & Armor' }
        ];

        specs.forEach(sp => {
          const lv = saveState.upgrades[sp.key];
          const isMax = lv >= 4;
          const cost = isMax ? 0 : UPGRADE_COSTS[lv];
          const box = document.createElement('div');
          box.className = 'rounded-xl bg-white/5 border border-white/10 p-3.5 flex flex-col justify-between gap-3';
          box.innerHTML = `
            <div>
              <div class="text-xs font-extrabold uppercase tracking-wider text-slate-200">${sp.label}</div>
              <div class="text-sm font-black text-amber-300 mt-0.5">Level ${lv} / 4</div>
              <div class="flex gap-1 mt-2">
                ${[1, 2, 3, 4].map(n => `<span class="h-1.5 flex-1 rounded-full ${n <= lv ? 'bg-amber-400' : 'bg-slate-700'}"></span>`).join('')}
              </div>
            </div>
            <button class="btn-secondary rounded-lg py-2 px-3 text-xs font-extrabold uppercase" ${isMax ? 'disabled' : ''}>
              ${isMax ? 'MAXED' : `Upgrade ($${cost.toLocaleString()})`}
            </button>
          `;
          if (!isMax) {
            box.querySelector('button').addEventListener('click', () => {
              if (saveState.cash >= cost) {
                saveState.cash -= cost;
                saveState.upgrades[sp.key] = lv + 1;
                persistSave();
                updateTopHud();
                renderGarageScreen();
                synthAudio.buy();
                showToast(`${sp.label} upgraded to Lv.${lv + 1}!`);
              } else {
                showToast('Not enough cash for this upgrade.');
              }
            });
          }
          upgRows.appendChild(box);
        });
        syncGaragePreview();
      }

      // =========================================================================
      // RACE ENGINE
      // =========================================================================
      let race = null;
      const TRAFFIC_LANES = [-5.4, -1.8, 1.8, 5.4];
      const TRAFFIC_SIGNAL_LEAD_TIME = 0.85;
      const trafficSignalGeo = new THREE.SphereGeometry(0.11, 10, 8);
      const trafficSignalMat = new THREE.MeshBasicMaterial({ color: 0xffa51e, toneMapped: false });

      function requestTrafficLaneChange(trafficCar, targetLane, elapsed) {
        if (targetLane < 0 || targetLane >= TRAFFIC_LANES.length ||
            targetLane === trafficCar.laneIdx) {
          return false;
        }
        trafficCar.targetLane = targetLane;
        trafficCar.laneChangeState = 'signaling';
        trafficCar.signalUntil = elapsed + TRAFFIC_SIGNAL_LEAD_TIME;
        trafficCar.laneChangeStartedAt = 0;
        trafficCar.laneChangeStartX = trafficCar.x;
        trafficCar.laneChangeDuration = trafficCar.isTruck ? 5 : trafficCar.isSport ? 2 : 3;
        return true;
      }

      function clearTrafficMeshes() {
        while (trafficGroup.children.length > 0) {
          trafficGroup.remove(trafficGroup.children[0]);
        }
      }

      function clearRoadblocks() {
        while (roadblockGroup.children.length > 0) {
          roadblockGroup.remove(roadblockGroup.children[0]);
        }
      }

      function spawnRoadblock(zPos, sequenceIndex = 0) {
        const roadblockPositions = [0, -3.6, 3.6];
        const baseX = roadblockPositions[sequenceIndex % roadblockPositions.length];
        const mesh = new THREE.Group();
        const cars = [-1.8, 1.8].map((x, index) => {
          const cruiser = createCar3D({
            color: '#e2e8f0',
            carModel: '370z',
            isCop: true,
            hasSpoiler: false
          });
          cruiser.position.x = x;
          cruiser.rotation.y = index === 0 ? Math.PI / 2 : -Math.PI / 2;
          mesh.add(cruiser);
          return cruiser;
        });
        mesh.position.set(getRoadCurveX(zPos) + baseX, getRoadElevation(zPos), zPos);
        mesh.rotation.y = getRoadCurveHeading(zPos);
        roadblockGroup.add(mesh);
        return {
          mesh,
          cars,
          z: zPos,
          x: baseX,
          baseX,
          driftX: 0,
          nextDriftAt: elapsed + 1 + Math.random() * 1.5
        };
      }

      function spawnTrafficCar(zPos) {
        const laneIdx = Math.floor(Math.random() * TRAFFIC_LANES.length);
        const isTruck = Math.random() < 0.2;
        const carModel = CARS[Math.floor(Math.random() * CARS.length)].id;
        const isSport = !isTruck && (carModel === 'elise' || carModel === 'gt2');
        const trafficColors = ['#cbd5e1', '#64748b', '#e11d48', '#0284c7', '#eab308', '#14b8a6'];
        const color = trafficColors[Math.floor(Math.random() * trafficColors.length)];
        const mesh = createCar3D({
          color,
          carModel,
          isTruck,
          hasSpoiler: false
        });
        const leftSignals = [];
        const rightSignals = [];
        [-2.14, 2.24].forEach(z => {
          const left = new THREE.Mesh(trafficSignalGeo, trafficSignalMat);
          const right = new THREE.Mesh(trafficSignalGeo, trafficSignalMat);
          left.position.set(-0.98, 0.68, z);
          right.position.set(0.98, 0.68, z);
          mesh.add(left, right);
          leftSignals.push(left);
          rightSignals.push(right);
        });
        mesh.userData.turnSignals = { left: leftSignals, right: rightSignals };
        mesh.position.set(getRoadCurveX(zPos) + TRAFFIC_LANES[laneIdx], getRoadElevation(zPos), zPos);
        mesh.rotation.y = getRoadCurveHeading(zPos);
        trafficGroup.add(mesh);

        const minSpeedKmh = isTruck ? 123 : 139;
        const maxSpeedKmh = isTruck ? 139 : 167;
        const speedKmh = minSpeedKmh + Math.random() * (maxSpeedKmh - minSpeedKmh);
        return {
          mesh,
          x: TRAFFIC_LANES[laneIdx],
          z: zPos,
          spawnZ: zPos,
          speedKmh,
          targetSpeedKmh: speedKmh,
          minSpeedKmh,
          maxSpeedKmh,
          isTruck,
          isSport,
          passedNear: false,
          laneIdx,
          targetLane: laneIdx,
          laneChangeState: 'idle',
          laneChangeStartedAt: 0,
          laneChangeStartX: TRAFFIC_LANES[laneIdx],
          laneChangeDuration: isTruck ? 5 : isSport ? 2 : 3,
          nextLaneChange: elapsed + 8 + Math.random() * 7,
          signalUntil: 0,
          steeringAngle: 0,
          hitCooldown: 0,
          npcHitCooldown: 0,
          collisionTimer: 0,
          collisionRoll: 0
        };
      }

      function vehiclesOverlap(a, b) {
        const worldXA = getRoadCurveX(a.z) + a.x;
        const worldXB = getRoadCurveX(b.z) + b.x;
        return Math.abs(worldXA - worldXB) <
            a.mesh.userData.halfWidth + b.mesh.userData.halfWidth &&
          Math.abs(a.z - b.z) <
            a.mesh.userData.halfLength + b.mesh.userData.halfLength;
      }

      function resolveNpcCollisions(vehicles) {
        for (let i = 0; i < vehicles.length; i++) {
          for (let j = i + 1; j < vehicles.length; j++) {
            const a = vehicles[i];
            const b = vehicles[j];
            if (!vehiclesOverlap(a, b)) continue;
            const impactA = a.npcHitCooldown <= 0;
            const impactB = b.npcHitCooldown <= 0;
            if (!impactA && !impactB) continue;

            if (impactA && Number.isFinite(a.speedKmh)) a.speedKmh = Math.max(55, a.speedKmh * 0.48);
            if (impactB && Number.isFinite(b.speedKmh)) b.speedKmh = Math.max(55, b.speedKmh * 0.48);
            [a, b].forEach((vehicle, index) => {
              if (vehicle === a ? impactA : impactB) {
                vehicle.npcHitCooldown = 1.35;
                vehicle.collisionTimer = 0.55;
                vehicle.collisionRoll = index === 0 ? -1 : 1;
              }
            });
          }
        }
      }

      function separateTrafficCars(traffic) {
        for (let pass = 0; pass < 2; pass++) {
          const ordered = traffic.slice().sort((a, b) => a.z - b.z);
          for (let i = 0; i < ordered.length; i++) {
            for (let j = i + 1; j < ordered.length; j++) {
              const leading = ordered[i];
              const trailing = ordered[j];
              const minGap =
                leading.mesh.userData.halfLength +
                trailing.mesh.userData.halfLength +
                0.5;
              if (trailing.z - leading.z >= minGap) continue;

              const leadingWorldX = getRoadCurveX(leading.z) + leading.x;
              const trailingWorldX = getRoadCurveX(trailing.z) + trailing.x;
              if (Math.abs(leadingWorldX - trailingWorldX) >=
                  leading.mesh.userData.halfWidth + trailing.mesh.userData.halfWidth) continue;
              trailing.z = leading.z + minGap;
            }
          }
        }
      }

      function findClearNpcSpawnZ(mesh, x, zPos, vehicles, excludedVehicle) {
        let candidateZ = zPos;
        const maxAttempts = vehicles.length * 3 + 5;
        for (let attempt = 0; attempt < maxAttempts; attempt++) {
          const worldX = getRoadCurveX(candidateZ) + x;
          const isOccupied = vehicles.some(vehicle =>
            vehicle !== excludedVehicle &&
            Math.abs(candidateZ - vehicle.z) <
              mesh.userData.halfLength + vehicle.mesh.userData.halfLength + 2 &&
            Math.abs(worldX - (getRoadCurveX(vehicle.z) + vehicle.x)) <
              mesh.userData.halfWidth + vehicle.mesh.userData.halfWidth + 0.5
          );
          if (!isOccupied) return candidateZ;
          candidateZ -= 12;
        }
        throw new Error('Unable to find a clear NPC spawn position.');
      }

      function recycleTrafficCar(trafficCar, vehicles) {
        const laneIdx = Math.floor(Math.random() * TRAFFIC_LANES.length);
        trafficCar.x = TRAFFIC_LANES[laneIdx];
        trafficCar.z = findClearNpcSpawnZ(
          trafficCar.mesh,
          trafficCar.x,
          trafficCar.spawnZ,
          vehicles,
          trafficCar
        );
        trafficCar.speedKmh =
          trafficCar.minSpeedKmh +
          Math.random() * (trafficCar.maxSpeedKmh - trafficCar.minSpeedKmh);
        trafficCar.targetSpeedKmh = trafficCar.speedKmh;
        trafficCar.laneIdx = laneIdx;
        trafficCar.targetLane = laneIdx;
        trafficCar.laneChangeState = 'idle';
        trafficCar.laneChangeStartedAt = 0;
        trafficCar.laneChangeStartX = trafficCar.x;
        trafficCar.nextLaneChange = elapsed + 8 + Math.random() * 7;
        trafficCar.signalUntil = 0;
        trafficCar.steeringAngle = 0;
        trafficCar.passedNear = false;
        trafficCar.hitCooldown = 0;
        trafficCar.npcHitCooldown = 0;
        trafficCar.collisionTimer = 0;
        trafficCar.collisionRoll = 0;
        trafficCar.mesh.userData.turnSignals.left.forEach(light => { light.visible = false; });
        trafficCar.mesh.userData.turnSignals.right.forEach(light => { light.visible = false; });
        trafficCar.mesh.position.set(
          getRoadCurveX(trafficCar.z) + trafficCar.x,
          getRoadElevation(trafficCar.z),
          trafficCar.z
        );
        trafficCar.mesh.rotation.set(0, getRoadCurveHeading(trafficCar.z), 0);
      }

      function getNpcSteeringAngle(deltaX, dt, speedKmh) {
        const lateralSpeed = deltaX / Math.max(dt, 0.001);
        const forwardSpeed = Math.max(8, speedKmh / 3.6);
        return Math.max(-0.25, Math.min(0.25, -Math.atan2(lateralSpeed, forwardSpeed)));
      }

      function separatePlayerContact(x, z, halfWidth, halfLength) {
        const playerHalfWidth = playerMesh.userData.halfWidth;
        const playerHalfLength = playerMesh.userData.halfLength;
        const playerWorldX = getRoadCurveX(0) + race.playerX;
        const vehicleWorldX = getRoadCurveX(z) + x;
        if (Math.abs(vehicleWorldX - playerWorldX) >= playerHalfWidth + halfWidth ||
            Math.abs(z) >= playerHalfLength + halfLength) {
          return null;
        }
        return {
          x,
          z: (z < 0 ? -1 : 1) * (playerHalfLength + halfLength + 0.2)
        };
      }

      function getTrafficAvoidanceX(preferredX, z, traffic, roadblocks = [], vehicleHalfWidth = 1) {
        const isBlockedByRoadblock = x => roadblocks.some(block =>
          z >= block.z &&
          z - block.z < 250 &&
          Math.abs(x - block.x) < 4.15 + vehicleHalfWidth
        );
        const roadblockSafeLanes = TRAFFIC_LANES.filter(lane => !isBlockedByRoadblock(lane));
        const isBlockedByTraffic = x => traffic.some(car =>
          Math.abs(car.z - z) < 9 &&
          Math.abs((getRoadCurveX(car.z) + car.x) - (getRoadCurveX(z) + x)) <
            vehicleHalfWidth + (car.isTruck ? 1.3 : 1.0) + 0.2
        );
        const closestLane = (lanes, targetX) => lanes.reduce((closest, lane) =>
          Math.abs(lane - targetX) < Math.abs(closest - targetX) ? lane : closest
        );

        let targetX = preferredX;
        if (isBlockedByRoadblock(targetX) && roadblockSafeLanes.length > 0) {
          targetX = closestLane(roadblockSafeLanes, targetX);
        }
        if (!isBlockedByTraffic(targetX)) return targetX;

        const openLanes = TRAFFIC_LANES.filter(lane =>
          !isBlockedByRoadblock(lane) && !isBlockedByTraffic(lane)
        );
        if (openLanes.length > 0) return closestLane(openLanes, targetX);
        if (roadblockSafeLanes.length > 0) return closestLane(roadblockSafeLanes, targetX);
        return targetX;
      }

      function startRace(ev) {
        releaseAllControls();
        syncPlayerCarAppearance();
        clearTrafficMeshes();
        clearRoadblocks();
        const stats = getCarStats(saveState.selectedCarIndex);

        const traffic = [];
        const hasPodiumField = PODIUM_EVENT_IDS.has(ev.id);
        const copCount = hasPodiumField ? 3 : ev.mode === 'pursuit' ? 2 : ev.mode === 'sprint' ? 1 : 0;
        const racerSpecs = ev.racerSpeedOffsets
          ? ev.racerSpeedOffsets.map(offset =>
            Math.min(MAX_RACER_SPEED_KMH, stats.topSpeed + offset)
          )
          : ev.racerSpeeds || [];
        const trafficCount = hasPodiumField ? 15 : lowPowerDevice ? 6 : 9;
        const trafficSpawnStartZ = -48;
        const trafficSpawnSpacing = trafficCount > 1
          ? (TRAFFIC_SPAWN_DISTANCE - Math.abs(trafficSpawnStartZ)) / (trafficCount - 1)
          : TRAFFIC_SPAWN_DISTANCE;
        for (let i = 0; i < trafficCount; i++) {
          const zPos = trafficSpawnStartZ - i * trafficSpawnSpacing;
          traffic.push(spawnTrafficCar(zPos));
        }
        const roadblocks = hasPodiumField
          ? [spawnRoadblock(-145, 0)]
          : ev.heatLevel >= 3 ? [spawnRoadblock(-125)] : [];

        rivalMeshes.forEach(mesh => { mesh.visible = false; });
        const activeRivalMeshes = ensureRivalMeshes(racerSpecs.length);
        const racerStartingGaps = racerSpecs.length > 3
          ? [22, 42, 62, -18, -38, -58, -78]
          : racerSpecs.length > 1 ? [22, 44, -18] : [18];
        const racers = racerSpecs.map((targetSpeedKmh, index) => {
          const mesh = activeRivalMeshes[index];
          const gap = racerStartingGaps[index] || 18 + index * 20;
          const x = [-2.2, 2.2, 0][index % 3];
          const boundedTargetSpeedKmh = Math.min(targetSpeedKmh, MAX_RACER_SPEED_KMH);
          mesh.visible = true;
          mesh.position.set(getRoadCurveX(-gap) + x, getRoadElevation(-gap), -gap);
          return {
            mesh,
            x,
            z: -gap,
            gap,
            speedKmh: hasPodiumField ? 0 : boundedTargetSpeedKmh,
            targetSpeedKmh: boundedTargetSpeedKmh,
            accelerationKmhPerSec: hasPodiumField ? 50 + (index % 3) * 2 : 0,
            steeringAngle: 0,
            npcHitCooldown: 0,
            collisionTimer: 0,
            collisionRoll: 0,
            isTruck: false
          };
        });

        copMeshes.forEach(mesh => { mesh.visible = false; });
        const cops = copMeshes.slice(0, copCount).map((mesh, index) => {
          const distance = 145 + index * 40;
          const x = [2.4, -2.4, 0][index];
          mesh.visible = true;
          mesh.position.set(
            getRoadCurveX(distance) + x,
            getRoadElevation(distance),
            distance
          );
          return {
            mesh,
            x,
            z: distance,
            distance,
            speedKmh: 0,
            targetSpeedKmh: 0,
            steeringAngle: 0,
            npcHitCooldown: 0,
            collisionTimer: 0,
            collisionRoll: 0,
            isTruck: false
          };
        });

        race = {
          event: ev,
          stats,
          speedKmh: 0,
          gear: 1,
          playerX: 0,
          steerVel: 0,
          brakeSlide: 0,
          brakeSlideDirection: 0,
          wasBraking: false,
          nitro: stats.nitroCapacity,
          hull: stats.maxHull,
          distance: 0,
          racers,
          finishPosition: null,
          cops,
          takedowns: 0,
          nearMisses: 0,
          bonusCash: 0,
          shake: 0,
          bonusToastTimer: 0,
          lastBonusText: '',
          traffic,
          roadblocks,
          roadblockIndex: hasPodiumField ? 1 : 0,
          nextRoadblockDistance: hasPodiumField ? 800 : ev.heatLevel >= 3 ? 800 : Infinity
        };

        document.getElementById('raceEventName').textContent = ev.title.toUpperCase();
        document.getElementById('raceHeatBadge').textContent = `HEAT LV.${ev.heatLevel}`;
        setScreen('RACING');
      }

      function triggerBonus(text, cashAmt) {
        if (!race) return;
        race.bonusCash += cashAmt;
        race.lastBonusText = `${text} +$${cashAmt}`;
        race.bonusToastTimer = 1.6;
        document.getElementById('bonusToast').textContent = race.lastBonusText;
      }

      function getPlayerRacePosition() {
        return 1 + race.racers.filter(racer => racer.gap > 0).length;
      }

      function getPositionLabel(position) {
        if (position === 1) return '1ST';
        if (position === 2) return '2ND';
        if (position === 3) return '3RD';
        return `${position}TH`;
      }

      function pauseRace() {
        if (gameState !== 'RACING') return;
        synthAudio.updateEngine(false, 0, false, 0.016);
        setScreen('PAUSED');
      }

      function resumeRace() {
        if (gameState !== 'PAUSED') return;
        setScreen('RACING');
      }

      function finishRace(won, reasonText) {
        if (!race) return;
        releaseAllControls();
        const ev = race.event;
        race.finishPosition = race.finishPosition || getPlayerRacePosition();
        synthAudio.updateEngine(false, 0, false, 0.016);

        const earnedCash = won ? ev.reward + race.bonusCash : Math.floor(race.bonusCash * 0.5);
        const earnedRep = won ? ev.repReward : Math.floor(ev.repReward * 0.25);

        saveState.cash += earnedCash;
        saveState.rep += earnedRep;
        if (won) {
          saveState.completedEvents[ev.id] = (saveState.completedEvents[ev.id] || 0) + 1;
        }
        persistSave();
        updateTopHud();

        const badge = document.getElementById('resultBadge');
        badge.textContent = won ? 'EVENT WON' : 'EVENT FAILED';
        badge.className = `inline-block rounded-full px-3.5 py-1 text-xs font-black uppercase tracking-wider mb-3 ${
          won
            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
            : 'bg-rose-500/20 text-rose-300 border border-rose-400/30'
        }`;

        document.getElementById('resultTitle').textContent = won ? 'VICTORY!' : 'BUSTED / WRECKED';
        document.getElementById('resultSubtitle').textContent = reasonText;

        document.getElementById('resultBreakdown').innerHTML = `
          <div class="flex justify-between"><span class="text-slate-400">Cash Earned</span><span class="font-extrabold text-emerald-400">+$${earnedCash.toLocaleString()}</span></div>
          <div class="flex justify-between"><span class="text-slate-400">Reputation</span><span class="font-extrabold text-amber-300">+${earnedRep} REP</span></div>
          ${race.racers.length > 1 ? `<div class="flex justify-between"><span class="text-slate-400">Finish Position</span><span class="font-bold text-slate-200">${getPositionLabel(race.finishPosition)} / ${race.racers.length + 1}</span></div>` : ''}
          <div class="flex justify-between"><span class="text-slate-400">Near Misses / Takedowns</span><span class="font-bold text-slate-200">${race.nearMisses} / ${race.takedowns}</span></div>
        `;

        rivalMeshes.forEach(mesh => { mesh.visible = false; });
        copMeshes.forEach(mesh => { mesh.visible = false; });
        clearTrafficMeshes();
        clearRoadblocks();
        setScreen('RESULT');
      }

      function stepRace(dt, elapsed) {
        if (!race) return;
        const st = race.stats;
        const steerInput = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
        const wantNitro = keys.nitro && keys.gas && !keys.brake && race.nitro > 0;
        const brakeHeld = keys.brake;

        // Throttle builds speed gradually, while coasting and braking both reduce it.
        if (brakeHeld) {
          const brakeDecel = 90 + Math.min(race.speedKmh, 240) * 0.4;
          race.speedKmh = Math.max(0, race.speedKmh - brakeDecel * dt);
        } else if (keys.gas) {
          const accelRate = st.accel * (wantNitro ? 0.72 : 0.55);
          const maxSpeed = st.topSpeed + (wantNitro ? st.nitroBoost : 0);
          race.speedKmh = Math.min(maxSpeed, race.speedKmh + accelRate * dt);
        } else {
          const rollingDrag = 4 + race.speedKmh * 0.035;
          race.speedKmh = Math.max(0, race.speedKmh - rollingDrag * dt);
        }

        if (wantNitro) {
          race.nitro = Math.max(0, race.nitro - 28 * dt);
        } else {
          race.nitro = Math.min(st.nitroCapacity, race.nitro + st.nitroRecharge * dt);
        }
        if (touchNitroLatched && race.nitro <= 0) {
          setTouchNitroLatched(false);
        }

        if (brakeHeld && !race.wasBraking) {
          const driftDirection = steerInput || race.steerVel || Math.sin(elapsed * 0.7 + race.distance * 0.02);
          race.brakeSlideDirection = Math.sign(driftDirection) || 1;
        }
        const slideTarget = brakeHeld && race.speedKmh > 18
          ? race.brakeSlideDirection * Math.min(0.8, race.speedKmh * 0.0035)
          : 0;
        race.brakeSlide += (slideTarget - race.brakeSlide) * Math.min(1, dt * (brakeHeld ? 8 : 3));
        race.wasBraking = brakeHeld;

        // Lateral steering & road boundary clamping
        const targetSteerVel = steerInput * 11.2 * st.handling;
        race.steerVel += (targetSteerVel - race.steerVel) * Math.min(1, dt * 11);
        race.playerX += (race.steerVel + race.brakeSlide) * dt;

        const maxX = ROAD_WIDTH * 0.5 - 1.35;
        if (race.playerX < -maxX) {
          race.playerX = -maxX;
          race.steerVel = Math.max(0, race.steerVel * -0.35);
          race.hull -= 14 * dt;
          race.shake = Math.max(race.shake, 0.25);
        } else if (race.playerX > maxX) {
          race.playerX = maxX;
          race.steerVel = Math.min(0, race.steerVel * -0.35);
          race.hull -= 14 * dt;
          race.shake = Math.max(race.shake, 0.25);
        }

        // Distance advancement
        const speedMps = race.speedKmh / 3.6;
        const dz = speedMps * dt;
        race.distance += dz;
        roadTravel += dz;

        // Scroll road texture & scenery segments
        roadTex.offset.y -= dz * 0.052;
        updateRoadElevation();
        updateRoadsideEnvironment();
        scenerySegments.forEach(seg => {
          seg.position.z += dz;
          if (seg.position.z > 28) {
            seg.position.z -= SEGMENT_SPACING * SEGMENT_COUNT;
          }
          seg.position.x = getRoadCurveX(seg.position.z);
          seg.position.y = getRoadElevation(seg.position.z);
          seg.rotation.y = getRoadCurveHeading(seg.position.z);
        });

        // Update Player Car 3D transform, wheels, lights & flames
        playerMesh.visible = true;
        playerMesh.position.set(getRoadCurveX(0) + race.playerX, getRoadElevation(0) + playerMesh.userData.rideHeight, 0);
        playerMesh.rotation.y = getRoadCurveHeading(0) - race.steerVel * 0.022 - race.brakeSlide * 0.06;
        playerMesh.rotation.z = -race.steerVel * 0.016 + race.brakeSlide * 0.07;
        playerMesh.userData.wheels.forEach(w => {
          w.rotation.x -= dz * 0.9;
        });
        playerMesh.userData.tailMat.color.setHex(brakeHeld ? 0xff6b6b : 0xdc2626);
        playerMesh.userData.flames.forEach(f => {
          f.visible = wantNitro;
          if (wantNitro) {
            f.scale.set(1, 0.85 + Math.random() * 0.5, 1);
          }
        });

        // Update Traffic
        for (let i = 0; i < race.traffic.length; i++) {
          const t = race.traffic[i];
          const previousX = t.x;
          t.speedKmh += (t.targetSpeedKmh - t.speedKmh) * Math.min(1, dt * 0.7);
          const relSpeedMps = (race.speedKmh - t.speedKmh) / 3.6;
          t.z += relSpeedMps * dt;

          const nearbyTraffic = race.traffic.filter(other => other !== t);
          race.cops.forEach(cop => nearbyTraffic.push(cop));
          race.racers.forEach(racer => nearbyTraffic.push(racer));
          if (t.laneChangeState === 'idle' && elapsed >= t.nextLaneChange) {
            t.nextLaneChange = elapsed + 9 + Math.random() * 8;
            if (Math.abs(t.z) > 28) {
              const candidates = [t.laneIdx - 1, t.laneIdx + 1]
                .filter(lane => lane >= 0 && lane < TRAFFIC_LANES.length)
                .sort(() => Math.random() - 0.5);
              const openLane = candidates.find(lane => !nearbyTraffic.some(other =>
                (other.targetLane === lane || other.laneIdx === lane) &&
                Math.abs(other.z - t.z) < 16
              ));
              if (openLane !== undefined) {
                requestTrafficLaneChange(t, openLane, elapsed);
              }
            }
          }

          if (t.laneChangeState === 'idle') {
            const safeLaneX = getTrafficAvoidanceX(
              TRAFFIC_LANES[t.laneIdx],
              t.z,
              nearbyTraffic,
              race.roadblocks,
              t.isTruck ? 1.3 : 1
            );
            const safeLane = TRAFFIC_LANES.indexOf(safeLaneX);
            if (safeLane !== -1 && safeLane !== t.laneIdx) {
              requestTrafficLaneChange(t, safeLane, elapsed);
              t.nextLaneChange = elapsed + 9 + Math.random() * 8;
            }
          } else if (t.laneChangeState === 'signaling') {
            const safeLaneX = getTrafficAvoidanceX(
              TRAFFIC_LANES[t.targetLane],
              t.z,
              nearbyTraffic,
              race.roadblocks,
              t.isTruck ? 1.3 : 1
            );
            const safeLane = TRAFFIC_LANES.indexOf(safeLaneX);
            if (safeLane !== -1 && safeLane !== t.targetLane) {
              if (safeLane === t.laneIdx) {
                t.targetLane = t.laneIdx;
                t.laneChangeState = 'idle';
                t.signalUntil = 0;
                t.x = TRAFFIC_LANES[t.laneIdx];
                t.nextLaneChange = elapsed + 4;
              } else {
                requestTrafficLaneChange(t, safeLane, elapsed);
              }
            } else if (elapsed >= t.signalUntil) {
              t.laneChangeState = 'changing';
              t.laneChangeStartedAt = elapsed;
              t.laneChangeStartX = t.x;
            }
          }

          if (t.laneChangeState === 'changing') {
            const progress = Math.min(1, (elapsed - t.laneChangeStartedAt) / t.laneChangeDuration);
            const easedProgress = progress * progress * (3 - 2 * progress);
            const targetX = TRAFFIC_LANES[t.targetLane];
            t.x = t.laneChangeStartX + (targetX - t.laneChangeStartX) * easedProgress;
            if (progress >= 1) {
              t.x = targetX;
              t.laneIdx = t.targetLane;
              t.laneChangeState = 'idle';
              t.signalUntil = 0;
              t.nextLaneChange = elapsed + 9 + Math.random() * 8;
            }
          } else if (t.laneChangeState === 'idle') {
            t.x = TRAFFIC_LANES[t.laneIdx];
          }
          t.steeringAngle = getNpcSteeringAngle(t.x - previousX, dt, t.speedKmh);

          const signalActive =
            (t.laneChangeState === 'signaling' || t.laneChangeState === 'changing') &&
            Math.sin(elapsed * 10) > 0;
          t.mesh.userData.turnSignals.left.forEach(light => {
            light.visible = signalActive && t.targetLane < t.laneIdx;
          });
          t.mesh.userData.turnSignals.right.forEach(light => {
            light.visible = signalActive && t.targetLane > t.laneIdx;
          });
          t.hitCooldown = Math.max(0, t.hitCooldown - dt);
          t.npcHitCooldown = Math.max(0, t.npcHitCooldown - dt);
          if (t.collisionTimer > 0) {
            t.collisionTimer = Math.max(0, t.collisionTimer - dt);
            t.mesh.rotation.z = t.collisionRoll * Math.sin((1 - t.collisionTimer / 0.55) * Math.PI) * 0.12;
          } else {
            t.mesh.rotation.z = -t.steeringAngle * 0.2;
          }
          t.mesh.userData.wheels.forEach(w => {
            w.rotation.x -= (t.speedKmh / 3.6) * dt * 0.7;
          });
        }

        resolveNpcCollisions(race.traffic);
        separateTrafficCars(race.traffic);
        for (let i = 0; i < race.traffic.length; i++) {
          const t = race.traffic[i];
          const trafficWorldX = getRoadCurveX(t.z) + t.x;
          t.mesh.position.set(trafficWorldX, getRoadElevation(t.z), t.z);
          t.mesh.rotation.y = getRoadCurveHeading(t.z) + t.steeringAngle;
          const dx = Math.abs(getRoadCurveX(0) + race.playerX - trafficWorldX);
          const contact = separatePlayerContact(
            t.x,
            t.z,
            t.mesh.userData.halfWidth,
            t.mesh.userData.halfLength
          );
          if (contact) {
            if (t.hitCooldown <= 0) {
              const dmg = t.isTruck ? 24 : 15;
              race.hull -= dmg;
              race.speedKmh *= 0.72;
              race.shake = 0.55;
              synthAudio.crash();
              t.speedKmh = Math.max(96, t.speedKmh - 18);
              t.hitCooldown = 2.6;
              t.collisionTimer = 0.55;
              t.collisionRoll = race.playerX <= t.x ? -1 : 1;
              t.passedNear = true;

              const escapeLanes = [t.laneIdx - 1, t.laneIdx + 1]
                .filter(lane => lane >= 0 && lane < TRAFFIC_LANES.length)
                .filter(lane => !race.traffic.some(other =>
                  other !== t &&
                  Math.abs(other.z - contact.z) < 14 &&
                  Math.abs(getRoadCurveX(other.z) + other.x -
                    (getRoadCurveX(contact.z) + TRAFFIC_LANES[lane])) < 2.4
                ))
                .sort((a, b) =>
                  Math.abs(TRAFFIC_LANES[b] - race.playerX) - Math.abs(TRAFFIC_LANES[a] - race.playerX)
                );
              if (escapeLanes.length > 0) {
                  requestTrafficLaneChange(t, escapeLanes[0], elapsed);
                t.nextLaneChange = elapsed + 9 + Math.random() * 8;
              }
            }
            t.z = contact.z;
            t.mesh.position.set(getRoadCurveX(t.z) + t.x, getRoadElevation(t.z), t.z);
          } else if (!t.passedNear && t.z > 2.2 && t.z < 9.0 &&
            dx < playerMesh.userData.halfWidth + t.mesh.userData.halfWidth + 1.15) {
            t.passedNear = true;
            race.nearMisses += 1;
            triggerBonus('NEAR MISS', 250);
            synthAudio.nearMiss();
          }

          if (t.z > 24 || t.z < -TRAFFIC_LOOKAHEAD_METERS) {
            recycleTrafficCar(
              t,
              race.traffic.concat(race.cops, race.racers)
            );
          }
        }
        separateTrafficCars(race.traffic);
        race.traffic.forEach(t => {
          t.mesh.position.set(getRoadCurveX(t.z) + t.x, getRoadElevation(t.z), t.z);
          t.mesh.rotation.y = getRoadCurveHeading(t.z) + t.steeringAngle;
        });

        if (PODIUM_EVENT_IDS.has(race.event.id) &&
            race.distance >= race.nextRoadblockDistance &&
            race.roadblocks.length === 0) {
          race.roadblocks.push(spawnRoadblock(-145, race.roadblockIndex));
          race.roadblockIndex += 1;
          race.nextRoadblockDistance = Infinity;
        }
        for (let i = race.roadblocks.length - 1; i >= 0; i--) {
          const block = race.roadblocks[i];
          if (elapsed >= block.nextDriftAt) {
            block.driftX = (Math.random() * 2 - 1) * 0.8;
            block.nextDriftAt = elapsed + 1 + Math.random() * 1.5;
          }
          block.x += (block.baseX + block.driftX - block.x) * Math.min(1, dt * 1.2);
          block.z += speedMps * dt;
          block.mesh.position.x = getRoadCurveX(block.z) + block.x;
          block.mesh.position.z = block.z;
          block.mesh.position.y = getRoadElevation(block.z);
          block.mesh.rotation.y = getRoadCurveHeading(block.z);
          const flash = Math.sin(elapsed * 18) > 0;
          block.cars.forEach(cruiser => {
            if (cruiser.userData.redBeacon && cruiser.userData.blueBeacon) {
              cruiser.userData.redBeacon.visible = flash;
              cruiser.userData.blueBeacon.visible = !flash;
            }
          });

          const playerWorldX = getRoadCurveX(0) + race.playerX;
          const hitRoadblock = Math.abs(block.z) < 3.2 &&
            block.cars.some(car =>
              Math.abs(playerWorldX -
                (getRoadCurveX(block.z) + block.x + car.position.x)) < 2.3
            );
          if (hitRoadblock) {
            race.hull -= 28;
            race.speedKmh *= 0.72;
            race.shake = 0.65;
            synthAudio.crash();
            block.z = -250;
          }
          if (hitRoadblock || block.z > 20) {
            roadblockGroup.remove(block.mesh);
            race.roadblocks.splice(i, 1);
            race.nextRoadblockDistance = race.distance + 720;
          }
        }

        // Update the rival field. A positive gap means the racer is ahead.
        race.racers.forEach((racer, index) => {
          racer.speedKmh = Math.min(
            racer.targetSpeedKmh,
            racer.speedKmh + racer.accelerationKmhPerSec * dt
          );
          racer.gap += (racer.speedKmh - race.speedKmh) / 3.6 * dt;
          racer.z = -racer.gap;
          racer.npcHitCooldown = Math.max(0, racer.npcHitCooldown - dt);
          racer.playerHitCooldown = Math.max(0, (racer.playerHitCooldown || 0) - dt);
          racer.collisionTimer = Math.max(0, racer.collisionTimer - dt);

          const preferredX = Math.sin(elapsed * 0.16 + index * 2.1 + race.distance * 0.003) * 3.1;
          const obstacles = race.traffic.concat(race.cops, race.racers.filter(other => other !== racer));
          const targetX = getTrafficAvoidanceX(preferredX, racer.z, obstacles, race.roadblocks);
          const previousX = racer.x;
          racer.x += (targetX - racer.x) * Math.min(1, dt * 2.2);
          racer.steeringAngle = getNpcSteeringAngle(racer.x - previousX, dt, racer.speedKmh);
          racer.mesh.visible = Math.abs(racer.z) <= TRAFFIC_LOOKAHEAD_METERS;
          racer.mesh.position.set(
            getRoadCurveX(racer.z) + racer.x,
            getRoadElevation(racer.z),
            racer.z
          );
          racer.mesh.rotation.y = getRoadCurveHeading(racer.z) + racer.steeringAngle;
          racer.mesh.rotation.z = racer.collisionTimer > 0
            ? racer.collisionRoll * Math.sin((1 - racer.collisionTimer / 0.55) * Math.PI) * 0.12
            : -racer.steeringAngle * 0.2;
          racer.mesh.userData.wheels.forEach(w => {
            w.rotation.x -= (racer.speedKmh / 3.6) * dt * 0.9;
          });

          const contact = separatePlayerContact(
            racer.x,
            racer.z,
            racer.mesh.userData.halfWidth,
            racer.mesh.userData.halfLength
          );
          if (contact) {
            racer.x = contact.x;
            racer.z = contact.z;
            racer.gap = -contact.z;
            if (racer.playerHitCooldown <= 0) {
              race.hull -= 12;
              race.speedKmh *= 0.84;
              racer.speedKmh = Math.max(55, racer.speedKmh * 0.7);
              racer.playerHitCooldown = 1.4;
              racer.collisionTimer = 0.55;
              racer.collisionRoll = race.playerX <= racer.x ? -1 : 1;
              race.shake = 0.48;
              synthAudio.crash();
            }
            racer.mesh.position.set(
              getRoadCurveX(racer.z) + racer.x,
              getRoadElevation(racer.z),
              racer.z
            );
          }
        });

        // Update the pursuit pack. Positive Z is behind the player and negative Z is ahead.
        const sirenActive = race.cops.length > 0;
        race.cops.forEach((cop, index) => {
          cop.targetSpeedKmh = Math.max(
            180 + race.event.heatLevel * 2,
            race.speedKmh * 0.94 + 7 + race.event.heatLevel * 2
          );
          cop.speedKmh +=
            (cop.targetSpeedKmh - cop.speedKmh) * Math.min(1, dt * 0.8);
          const copMps = cop.speedKmh / 3.6;
          cop.distance += (race.speedKmh - cop.speedKmh) / 3.6 * dt;
          cop.distance = Math.max(-80, Math.min(210, cop.distance));
          cop.z = cop.distance;
          cop.npcHitCooldown = Math.max(0, cop.npcHitCooldown - dt);
          cop.playerHitCooldown = Math.max(0, (cop.playerHitCooldown || 0) - dt);
          cop.collisionTimer = Math.max(0, cop.collisionTimer - dt);

          const copObstacles = race.traffic.slice();
          race.cops.forEach(other => {
            if (other !== cop) copObstacles.push(other);
          });
          race.racers.forEach(racer => copObstacles.push(racer));
          const civilianToRam = race.traffic
            .filter(trafficCar => cop.z > trafficCar.z && cop.z - trafficCar.z < 42)
            .sort((a, b) => (cop.z - a.z) - (cop.z - b.z))[0];
          const patrolTargetX = Math.max(
            -5.4,
            Math.min(5.4, race.playerX + Math.sin(elapsed * 1.4 + index * 2.2) * 2.6)
          );
          const copTargetX = civilianToRam
            ? civilianToRam.x
            : getTrafficAvoidanceX(
              patrolTargetX,
              cop.z,
              copObstacles,
              race.roadblocks,
              cop.mesh.userData.halfWidth
            );
          const previousCopX = cop.x;
          cop.x += (copTargetX - cop.x) * Math.min(1, dt * 2.4);
          cop.steeringAngle = getNpcSteeringAngle(cop.x - previousCopX, dt, cop.speedKmh);
          cop.mesh.position.set(
            getRoadCurveX(cop.z) + cop.x,
            getRoadElevation(cop.z),
            cop.z
          );
          cop.mesh.rotation.y = getRoadCurveHeading(cop.z) + cop.steeringAngle;
          cop.mesh.rotation.z = cop.collisionTimer > 0
            ? cop.collisionRoll * Math.sin((1 - cop.collisionTimer / 0.55) * Math.PI) * 0.12
            : -cop.steeringAngle * 0.2;
          cop.mesh.userData.wheels.forEach(w => { w.rotation.x -= copMps * dt * 0.9; });

          if (cop.mesh.userData.redBeacon && cop.mesh.userData.blueBeacon) {
            const flash = Math.sin(elapsed * 22 + index) > 0;
            cop.mesh.userData.redBeacon.visible = flash;
            cop.mesh.userData.blueBeacon.visible = !flash;
          }

          const copContact = separatePlayerContact(
            cop.x,
            cop.z,
            cop.mesh.userData.halfWidth,
            cop.mesh.userData.halfLength
          );
          if (copContact) {
            if (cop.playerHitCooldown <= 0) {
              if (wantNitro || race.speedKmh > cop.targetSpeedKmh + 18) {
                race.takedowns += 1;
                cop.distance = 180 + index * 40;
                cop.speedKmh = Math.max(55, cop.speedKmh * 0.55);
                race.shake = 0.45;
                synthAudio.takedown();
                triggerBonus('COP TAKEDOWN', 1200);
              } else {
                race.hull -= 8;
                race.speedKmh *= 0.88;
                cop.speedKmh = Math.max(55, cop.speedKmh * 0.7);
                race.shake = 0.45;
                synthAudio.crash();
                cop.distance = 115 + index * 30;
              }
              cop.z = cop.distance;
              cop.playerHitCooldown = 1.2;
            } else {
              cop.x = copContact.x;
              cop.z = copContact.z;
              cop.distance = copContact.z;
            }
          }
        });

        const npcVehicles = race.traffic.concat(race.cops, race.racers);
        resolveNpcCollisions(npcVehicles);
        separateTrafficCars(npcVehicles);
        race.traffic.forEach(trafficCar => {
          trafficCar.mesh.position.set(
            getRoadCurveX(trafficCar.z) + trafficCar.x,
            getRoadElevation(trafficCar.z),
            trafficCar.z
          );
          trafficCar.mesh.rotation.y = getRoadCurveHeading(trafficCar.z) + trafficCar.steeringAngle;
        });
        race.cops.forEach(cop => {
          cop.distance = cop.z;
          cop.mesh.position.set(
            getRoadCurveX(cop.z) + cop.x,
            getRoadElevation(cop.z),
            cop.z
          );
          cop.mesh.rotation.y = getRoadCurveHeading(cop.z) + cop.steeringAngle;
        });
        race.racers.forEach(racer => {
          racer.gap = -racer.z;
          racer.mesh.position.set(
            getRoadCurveX(racer.z) + racer.x,
            getRoadElevation(racer.z),
            racer.z
          );
          racer.mesh.rotation.y = getRoadCurveHeading(racer.z) + racer.steeringAngle;
        });

        // Chase camera with dynamic FOV & screen shake
        const speedRatio = Math.min(1.35, race.speedKmh / st.topSpeed);
        const targetFov = 58 + speedRatio * 14 + (wantNitro ? 7 : 0);
        camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 7);
        camera.updateProjectionMatrix();

        race.shake = Math.max(0, race.shake - dt * 1.8);
        const shakeX = (Math.random() - 0.5) * race.shake * 0.55;
        const shakeY = (Math.random() - 0.5) * race.shake * 0.35;

        const roadCenterX = getRoadCurveX(0);
        camera.position.set(roadCenterX + race.playerX * 0.72 + shakeX, 2.85 + shakeY, 6.5);
        camera.lookAt(roadCenterX + race.playerX * 0.55, 1.05, -40);

        // Update HUD gauges
        const transmissionState = getTransmissionState(race.speedKmh, st);
        if (transmissionState.gear !== race.gear) {
          synthAudio.shift(transmissionState.gear > race.gear);
          race.gear = transmissionState.gear;
        }
        updateRaceGauges(race.speedKmh, st, transmissionState);
        const nitroPct = Math.round((race.nitro / st.nitroCapacity) * 100);
        document.getElementById('nitroPercent').textContent = `${nitroPct}%`;
        document.getElementById('nitroBarFill').style.width = `${nitroPct}%`;

        const hullPct = Math.max(0, Math.round((race.hull / st.maxHull) * 100));
        document.getElementById('hullBarFill').style.width = `${hullPct}%`;

        const pctDist = Math.min(100, Math.round((race.distance / race.event.distance) * 100));
        document.getElementById('raceProgressLabel').textContent = 'COURSE';
        document.getElementById('raceProgressValue').textContent = `${pctDist}%`;

        const secEl = document.getElementById('raceSecondaryStat');
        if (race.racers.length > 1) {
          secEl.textContent =
            `POSITION ${getPositionLabel(getPlayerRacePosition())} / ${race.racers.length + 1} · TOP 3 TO WIN`;
        } else if (race.racers.length === 1) {
          const gapM = Math.round(race.racers[0].gap);
          secEl.textContent = gapM <= 0
            ? `RIVAL BEHIND BY ${Math.abs(gapM)}M`
            : `RIVAL AHEAD BY ${gapM}M`;
        } else {
          secEl.textContent = 'OBJECTIVE: COMPLETE THE COURSE';
        }

        if (race.bonusToastTimer > 0) {
          race.bonusToastTimer -= dt;
          if (race.bonusToastTimer <= 0) {
            document.getElementById('bonusToast').textContent = '';
          }
        }

        const rpmRatio = Math.max(0, Math.min(1,
          (transmissionState.rpm - 850) / (st.rpmLimit - 850)
        ));
        const tireIntensity = Math.min(1, (Math.abs(race.steerVel) + Math.abs(race.brakeSlide) * 3) / 8);
        synthAudio.updateEngine(true, speedRatio, wantNitro, dt, tireIntensity, rpmRatio);
        renderPostFX(dt, speedRatio, wantNitro, sirenActive, elapsed);

        // Check end conditions
        if (race.hull <= 0) {
          finishRace(false, 'Your vehicle took critical damage before the finish.');
          return;
        }
        if (race.distance >= race.event.distance) {
          if (race.racers.length > 1) {
            race.finishPosition = getPlayerRacePosition();
            const podium = race.finishPosition <= 3;
            finishRace(
              podium,
              podium
                ? `Finished ${getPositionLabel(race.finishPosition)} of ${race.racers.length + 1}; podium secured.`
                : `Finished ${getPositionLabel(race.finishPosition)} of ${race.racers.length + 1}; a top-three finish is required.`
            );
          } else if (race.event.mode === 'battle' && race.racers[0].gap > 8) {
            finishRace(false, 'Your rival crossed the finish line ahead of you.');
          } else {
            finishRace(true, `Completed ${race.event.title} with $${race.bonusCash.toLocaleString()} in style bonuses.`);
          }
        }
      }

      // =========================================================================
      // BUTTON WIRING & MAIN ANIMATION LOOP
      // =========================================================================
      document.getElementById('btnStartCareer').addEventListener('click', () => setScreen('CAREER'));
      document.getElementById('btnQuickGarage').addEventListener('click', () => setScreen('GARAGE'));
      document.getElementById('btnOpenGarage').addEventListener('click', () => setScreen('GARAGE'));
      document.getElementById('btnBackToTitle').addEventListener('click', () => setScreen('TITLE'));
      document.getElementById('btnGarageDone').addEventListener('click', () => setScreen('CAREER'));

      document.getElementById('btnPauseRace').addEventListener('click', pauseRace);
      document.getElementById('btnResumeRace').addEventListener('click', resumeRace);
      document.getElementById('btnRestartRace').addEventListener('click', () => {
        if (race && race.event) startRace(race.event);
      });
      document.getElementById('btnQuitToCareer').addEventListener('click', () => {
        releaseAllControls();
        rivalMeshes.forEach(mesh => { mesh.visible = false; });
        copMeshes.forEach(mesh => { mesh.visible = false; });
        clearTrafficMeshes();
        clearRoadblocks();
        setScreen('CAREER');
      });

      document.getElementById('btnResultContinue').addEventListener('click', () => setScreen('CAREER'));
      document.getElementById('btnResultRetry').addEventListener('click', () => {
        if (race && race.event) startRace(race.event);
        else setScreen('CAREER');
      });

      document.getElementById('btnAudioToggle').addEventListener('click', () => {
        audioEnabled = !audioEnabled;
        document.getElementById('btnAudioToggle').textContent = audioEnabled ? 'SFX: ON' : 'SFX: OFF';
        if (!audioEnabled) {
          synthAudio.updateEngine(false, 0, false, 0.016);
        }
      });

      let lastTime = performance.now();
      let elapsed = 0;

      function animate(now) {
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;
        elapsed += dt;

        if (gameState === 'RACING') {
          stepRace(dt, elapsed);
        } else {
          // Showroom / Menu scenic cruise & orbit camera
          const cruiseDz = 18 * dt;
          roadTravel += cruiseDz;
          roadTex.offset.y -= cruiseDz * 0.052;
          updateRoadElevation();
          updateRoadsideEnvironment();
          scenerySegments.forEach(seg => {
            seg.position.z += cruiseDz;
            if (seg.position.z > 28) {
              seg.position.z -= SEGMENT_SPACING * SEGMENT_COUNT;
            }
            seg.position.x = getRoadCurveX(seg.position.z);
            seg.position.y = getRoadElevation(seg.position.z);
            seg.rotation.y = getRoadCurveHeading(seg.position.z);
          });

          playerMesh.visible = true;
          const roadCenterX = getRoadCurveX(0);
          playerMesh.position.set(roadCenterX, getRoadElevation(0) + playerMesh.userData.rideHeight, 0);
          playerMesh.rotation.set(0, getRoadCurveHeading(0), 0);
          playerMesh.userData.wheels.forEach(w => { w.rotation.x -= cruiseDz * 0.9; });
          playerMesh.userData.flames.forEach(f => { f.visible = false; });

          const orbitAngle = elapsed * 0.36;
          const radius = gameState === 'GARAGE' ? 5.1 : 6.2;
          camera.position.x = roadCenterX + Math.sin(orbitAngle) * radius;
          camera.position.z = Math.cos(orbitAngle) * radius;
          camera.position.y = gameState === 'GARAGE' ? 2.1 : 2.55;
          camera.fov += (55 - camera.fov) * Math.min(1, dt * 5);
          camera.updateProjectionMatrix();
          camera.lookAt(roadCenterX, 0.85, 0);

          renderPostFX(dt, 0.25, false, false, elapsed);
          if (gameState === 'GARAGE') renderGaragePreview(elapsed);
        }

        renderer.render(scene, camera);
        requestAnimationFrame(animate);
      }

      window.onload = () => {
        persistSave();
        syncPlayerCarAppearance();
        createGaugeTicks('speedGaugeTicks', 320);
        createGaugeTicks('rpmGaugeTicks', 9, 'k');
        updateRaceGauges(0, getCarStats());
        setScreen('TITLE');
        renderer.render(scene, camera);
        requestAnimationFrame(animate);
      };
    })();
