(() => {
  'use strict';

  /* ========================================================================
     1. CENTRALIZED CONFIGURATION & SMOOTHNESS / FRAME TUNING GUIDE
     ========================================================================
     HOW TO MANAGE FRAMES:
     - Extracted frames live in `frames/` named `frame_0001.webp` .. `frame_XXXX.webp`.
     - If you re-export your video at a higher/lower FPS (e.g., 12fps instead of 8fps):
         1) Update `TOTAL_FRAMES` to match the exact file count in `frames/`.
         2) Keep `VIDEO_DURATION_SEC` equal to the video's length in seconds (80s).
         -> Every scene in SCENES uses seconds, so all timings auto-scale!
     - Higher FPS (e.g. 12–15fps = 960–1200 frames) makes slow scrubbing look even
       more fluid, at the cost of more total network data.

     HOW TO MANAGE SMOOTHNESS (SCRUB FEEL):
     - `DAMPING`: Controls how smoothly the video catches up to your scroll position.
         * Lower = MORE scrub inertia / silkier glide (e.g., 0.05 – 0.08).
         * Higher = snappier, more immediate response (e.g., 0.14 – 0.22).
     - `SCROLL_HEIGHT_VH`: Total vertical scroll distance for the video (in viewport
       heights). 1300vh = 13 full screens of scrolling for 80 seconds of video.
         * Increase (e.g., 1500–1800) -> slower, finer frame-by-frame control.
         * Decrease (e.g., 900–1000) -> faster scrub through the invitation.
     - `MAX_DECODED_FRAMES`: Maximum decoded images kept in RAM at once (48).
       Never raise this too high on mobile (iOS Safari crashes if GPU memory spikes).
     ======================================================================== */
  const CONFIG = {
    TOTAL_FRAMES: 640,               // Exact count of files in frames/ (1..640)
    VIDEO_DURATION_SEC: 80,          // Total video length in seconds
    INITIAL_LOAD_COUNT: 55,          // Frames pre-warmed before "Tap to Open" enables
    BATCH_CONCURRENCY: 6,            // Parallel image downloads at once (4-6 is ideal)
    MAX_DECODED_FRAMES: 48,          // RAM safety cap: oldest/farthest frames are evicted
    SCROLL_HEIGHT_VH: 1300,          // Scroll track length in vh (higher = finer control)
    DAMPING: 0.08,                   // Exponential scrub smoothing (lower = smoother lag)
    MAX_DEVICE_PIXEL_RATIO: 2,       // Caps Retina/3x screens at 2x for crisp 60fps canvas
    LOADER_TIMEOUT: 4500,            // Max ms to wait on slow networks before unlocking button
    FRAME_PATH: (index) => `frames/frame_${String(index).padStart(4, '0')}.webp`,
    AUDIO_PATH: 'audio/ikoliks_aj-indian-india-hindi-song-music-3922142.mp3',
    VENUE_MAPS_URL: 'https://maps.google.com/?q=The+Royal+Heritage+Palace+Vadodara+Gujarat',
    WHATSAPP_NUMBER: '919876543210'  // Country code + number, NO '+' or spaces
  };

  /* ========================================================================
     2. FRAME-VERIFIED SCENE CHOREOGRAPHY (80-Second Video Timeline)
     ========================================================================
     HOW TIMINGS WORK:
     Each scene has 4 key timestamps (in seconds of the 80s video):
       - `start`     : Text begins entering (opacity 0 -> 1 + 3D motion).
       - `revealEnd` : Text finishes entering and enters its stable reading phase.
       - `holdEnd`   : Reading phase ends; text begins receding into depth.
       - `end`       : Text is completely gone (hidden again).
     Optional: `subStart` / `subRevealEnd` delays the date line (used in Scene 2).

     HOW TO EDIT TEXT, POSITION, OR CONTRAST:
     - `placement`: Maps to CSS `.scene-anchor--<placement>` in styles.css:
         'upper-center' | 'couple-arch' | 'mid-upper' | 'lower-center' | 'lower-left'
     - `theme`:
         'ivory'    -> Warm ivory & champagne gold text (for darker/medium scenes)
         'burgundy' -> Deep burgundy #29080F ink (for bright cream/marble scenes)
     - `scrim`:
         'none' | 'top' | 'mid' | 'bottom' -> Soft localized gradient behind text only
     - `motion`:
         'focusDepthReveal' | 'splitName' | 'depthReveal' | 'horizontalMask' |
         'depthCharacterReveal' | 'perspectiveRotation' | 'opticalFocus'
     ======================================================================== */
  const SCENES = [
    {
      id: 'temple',
      start: 4.2,
      revealEnd: 5.1,
      holdEnd: 6.6,
      end: 7.4,
      motion: 'focusDepthReveal',
      placement: 'lower-center',
      theme: 'ivory',
      scrim: 'bottom',
      title: 'With Divine Blessings',
      titleVariant: 'whisper'
    },
    {
      id: 'couple',
      start: 10.6,
      revealEnd: 12.1,
      subStart: 14.0,
      subRevealEnd: 14.9,
      holdEnd: 16.6,
      end: 17.5,
      motion: 'splitName',
      placement: 'couple-arch',
      theme: 'burgundy',
      scrim: 'none',
      groom: 'Aarav',
      bride: 'Meera',
      dateTime: '14 February 2027'
    },
    {
      id: 'haldi',
      start: 19.4,
      revealEnd: 20.5,
      holdEnd: 22.0,
      end: 22.8,
      motion: 'depthReveal',
      placement: 'upper-center',
      theme: 'ivory',
      scrim: 'top',
      title: 'Haldi',
      dateTime: '12 February · 10:00 AM',
      venue: 'The Royal Courtyard'
    },
    {
      id: 'mehndi',
      start: 29.8,
      revealEnd: 31.0,
      holdEnd: 32.8,
      end: 33.7,
      motion: 'horizontalMask',
      placement: 'lower-left',
      theme: 'ivory',
      scrim: 'none',
      title: 'Mehndi',
      dateTime: '12 February · 4:00 PM',
      venue: 'The Royal Garden'
    },
    {
      id: 'sangeet',
      start: 41.2,
      revealEnd: 42.3,
      holdEnd: 44.0,
      end: 44.9,
      motion: 'depthCharacterReveal',
      placement: 'lower-center',
      theme: 'ivory',
      scrim: 'none',
      title: 'Sangeet',
      dateTime: '13 February · 7:00 PM',
      venue: 'The Grand Ballroom'
    },
    {
      id: 'wedding',
      start: 50.2,
      revealEnd: 51.5,
      holdEnd: 53.3,
      end: 54.3,
      motion: 'depthReveal',
      placement: 'mid-upper',
      theme: 'ivory',
      scrim: 'mid',
      title: 'The Wedding',
      dateTime: '14 February · 11:00 AM',
      venue: 'The Royal Mandap'
    },
    {
      id: 'reception',
      start: 61.2,
      revealEnd: 62.4,
      holdEnd: 64.2,
      end: 65.0,
      motion: 'perspectiveRotation',
      placement: 'lower-center',
      theme: 'burgundy',
      scrim: 'none',
      title: 'Reception',
      dateTime: '14 February · 7:00 PM',
      venue: 'The Grand Palace Ballroom'
    },
    {
      id: 'finale',
      start: 73.0,
      revealEnd: 74.3,
      holdEnd: 76.8,
      end: 77.9,
      motion: 'opticalFocus',
      placement: 'lower-center',
      theme: 'ivory',
      scrim: 'bottom',
      title: 'Aarav & Meera',
      titleVariant: 'couple',
      venue: 'Forever Begins Here'
    }
  ];

  /* ========================================================================
     3. UTILITIES & EASING
     ======================================================================== */
  const clamp = (val, min, max) => (val < min ? min : val > max ? max : val);
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeInCubic = (t) => t * t * t;
  const easeOutQuart = (t) => 1 - Math.pow(1 - t, 4);

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let prefersReducedMotion = reducedMotionQuery.matches;
  const isLowPerfDevice =
    (typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2) ||
    (typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2);

  if (isLowPerfDevice) {
    document.body.classList.add('is-low-perf');
  }

  /* ========================================================================
     4. BOUNDED DECODED-FRAME ENGINE WITH PRIORITY & STREAMING
     ========================================================================
     WHY THIS EXISTS (VS LOADING ALL 640 IMAGES AT ONCE):
     Keeping 640 decoded WebP bitmaps in RAM simultaneously (~600MB+) crashes
     mobile Safari. Instead, FrameEngine:
       1. Loads Frame 0 first so the Entry Screen appears immediately.
       2. Pre-warms INITIAL_LOAD_COUNT (55) frames into browser HTTP cache.
       3. Keeps ONLY up to MAX_DECODED_FRAMES (48) decoded images in `decodedCache`.
          When a new frame is decoded, the frame farthest from the user's current
          scroll position is evicted (`img.src = ''`) to free GPU/RAM memory.
       4. On scroll (forward OR reverse), `prioritizeAround()` queues ±16 frames
          around the target frame, biased in the direction you are scrolling.
       5. If you scrub faster than the network, `getBestAvailableFrame()` draws
          the nearest already-decoded frame so the screen never flashes blank.
     ======================================================================== */
  class FrameEngine {
    constructor(config, onFrameReady) {
      this.config = config;
      this.onFrameReady = onFrameReady;
      this.decodedCache = new Map(); // index (0-based) -> HTMLImageElement
      this.warmedIndices = new Set(); // HTTP cache warmed indices
      this.inFlight = new Map(); // index -> Promise
      this.failCounts = new Map(); // index -> number
      this.priorityQueue = [];
      this.prioritySet = new Set();
      this.activeWorkers = 0;
      this.bgCursor = 0;
      this.targetIndex = 0;
      this.isStreaming = false;
      this.bgTimer = null;
    }

    async loadInitial(onFirstFrame) {
      // 1. Highest priority: Frame 0 for immediate entry backdrop
      await this.loadAndDecode(0);
      if (this.decodedCache.has(0) && typeof onFirstFrame === 'function') {
        onFirstFrame(this.decodedCache.get(0));
      }

      // 2. Progressive initial batch (warm HTTP cache + fill bounded decoded cache)
      const initialLimit = Math.min(this.config.INITIAL_LOAD_COUNT, this.config.TOTAL_FRAMES);
      const indices = [];
      for (let i = 1; i < initialLimit; i++) {
        indices.push(i);
      }

      const batchLoad = this.runPool(indices, this.config.BATCH_CONCURRENCY, (idx) =>
        this.loadAndDecode(idx)
      );

      const timeoutPromise = new Promise((resolve) =>
        setTimeout(resolve, this.config.LOADER_TIMEOUT)
      );

      await Promise.race([batchLoad, timeoutPromise]);
      this.bgCursor = initialLimit;
    }

    async runPool(items, concurrency, workerFn) {
      let cursor = 0;
      const runners = [];
      const count = Math.min(concurrency, items.length);
      for (let w = 0; w < count; w++) {
        runners.push(
          (async () => {
            while (cursor < items.length) {
              const item = items[cursor++];
              await workerFn(item);
            }
          })()
        );
      }
      await Promise.all(runners);
    }

    loadAndDecode(index) {
      if (index < 0 || index >= this.config.TOTAL_FRAMES) return Promise.resolve(null);
      if (this.decodedCache.has(index)) {
        return Promise.resolve(this.decodedCache.get(index));
      }
      if (this.inFlight.has(index)) {
        return this.inFlight.get(index);
      }

      const fails = this.failCounts.get(index) || 0;
      if (fails >= 3) {
        return Promise.resolve(null);
      }

      const promise = new Promise((resolve) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = this.config.FRAME_PATH(index + 1);

        const finishSuccess = () => {
          this.warmedIndices.add(index);
          this.storeDecoded(index, img);
          this.inFlight.delete(index);
          this.onFrameReady(index);
          resolve(img);
        };

        const finishError = () => {
          this.failCounts.set(index, fails + 1);
          this.inFlight.delete(index);
          resolve(null);
        };

        img.onload = () => {
          if (typeof img.decode === 'function') {
            img.decode().then(finishSuccess).catch(finishSuccess);
          } else {
            finishSuccess();
          }
        };
        img.onerror = finishError;
      });

      this.inFlight.set(index, promise);
      return promise;
    }

    storeDecoded(index, img) {
      if (this.decodedCache.has(index)) {
        this.decodedCache.delete(index);
      }
      this.decodedCache.set(index, img);
      this.evictIfNeeded();
    }

    evictIfNeeded() {
      while (this.decodedCache.size > this.config.MAX_DECODED_FRAMES) {
        let farthestKey = null;
        let maxDist = -1;

        for (const key of this.decodedCache.keys()) {
          // Always try to keep frame 0 while near start, or final frame near end
          const dist = Math.abs(key - this.targetIndex);
          if (dist > maxDist) {
            maxDist = dist;
            farthestKey = key;
          }
        }

        if (farthestKey !== null) {
          const evictedImg = this.decodedCache.get(farthestKey);
          this.decodedCache.delete(farthestKey);
          if (evictedImg) {
            evictedImg.onload = null;
            evictedImg.onerror = null;
            evictedImg.src = '';
          }
        } else {
          break;
        }
      }
    }

    prioritizeAround(targetIndex, direction = 1) {
      this.targetIndex = targetIndex;
      const windowRadius = 16;
      const desired = [targetIndex];

      for (let step = 1; step <= windowRadius; step++) {
        const ahead = targetIndex + step * (direction >= 0 ? 1 : -1);
        const behind = targetIndex - step * (direction >= 0 ? 1 : -1);
        if (ahead >= 0 && ahead < this.config.TOTAL_FRAMES) desired.push(ahead);
        if (behind >= 0 && behind < this.config.TOTAL_FRAMES) desired.push(behind);
      }

      // Rebuild priority queue keeping unseen desired indices first
      this.priorityQueue = [];
      this.prioritySet.clear();
      for (let i = 0; i < desired.length; i++) {
        const idx = desired[i];
        if (!this.decodedCache.has(idx) && !this.inFlight.has(idx)) {
          this.priorityQueue.push(idx);
          this.prioritySet.add(idx);
        }
      }

      this.pumpPriorityQueue();
    }

    pumpPriorityQueue() {
      while (
        this.activeWorkers < this.config.BATCH_CONCURRENCY &&
        this.priorityQueue.length > 0
      ) {
        const nextIdx = this.priorityQueue.shift();
        this.prioritySet.delete(nextIdx);
        if (this.decodedCache.has(nextIdx) || this.inFlight.has(nextIdx)) {
          continue;
        }

        this.activeWorkers++;
        this.loadAndDecode(nextIdx).finally(() => {
          this.activeWorkers--;
          this.pumpPriorityQueue();
        });
      }
    }

    startBackgroundStreaming() {
      if (this.isStreaming) return;
      this.isStreaming = true;

      const stepStream = () => {
        if (this.bgCursor >= this.config.TOTAL_FRAMES) {
          this.isStreaming = false;
          return;
        }

        // Pause background streaming while priority scroll queue is busy
        if (this.priorityQueue.length > 0 || this.activeWorkers >= 2) {
          this.bgTimer = setTimeout(stepStream, 120);
          return;
        }

        const idx = this.bgCursor++;
        if (this.warmedIndices.has(idx) || this.decodedCache.has(idx)) {
          this.bgTimer = setTimeout(stepStream, 8);
          return;
        }

        // Warm HTTP cache without blowing decoded cache if far from playback head
        const img = new Image();
        img.src = this.config.FRAME_PATH(idx + 1);
        img.onload = () => {
          this.warmedIndices.add(idx);
          if (Math.abs(idx - this.targetIndex) <= 22) {
            this.storeDecoded(idx, img);
            this.onFrameReady(idx);
          } else {
            img.src = '';
          }
          this.bgTimer = setTimeout(stepStream, 24);
        };
        img.onerror = () => {
          this.bgTimer = setTimeout(stepStream, 40);
        };
      };

      this.bgTimer = setTimeout(stepStream, 180);
    }

    getBestAvailableFrame(targetIndex) {
      const clamped = clamp(targetIndex, 0, this.config.TOTAL_FRAMES - 1);
      if (this.decodedCache.has(clamped)) {
        return { index: clamped, img: this.decodedCache.get(clamped) };
      }

      const maxSpan = this.config.TOTAL_FRAMES;
      for (let d = 1; d < maxSpan; d++) {
        const prev = clamped - d;
        if (prev >= 0 && this.decodedCache.has(prev)) {
          return { index: prev, img: this.decodedCache.get(prev) };
        }
        const next = clamped + d;
        if (next < this.config.TOTAL_FRAMES && this.decodedCache.has(next)) {
          return { index: next, img: this.decodedCache.get(next) };
        }
      }

      return null;
    }
  }

  /* ========================================================================
     5. 3D SCROLL-DRIVEN TYPOGRAPHY ENGINE
     ========================================================================
     Builds one 4-layer DOM tree per scene inside #typographyLayer:
       .scene-anchor       -> Fixed safe-area position (upper-center, lower-left, etc.)
       .scene-perspective  -> CSS perspective: 1400px & preserve-3d
       .scene-motion       -> Driven by scroll (translate3d, rotateY, scale, blur)
       .scene-mask         -> Optional clip-path sweep (for Horizontal Mask Reveal)
     Keeping positioning, perspective, and motion on separate elements prevents
     CSS transforms from overwriting each other.
     ======================================================================== */
  class TypographyEngine {
    constructor(containerEl, scrims) {
      this.containerEl = containerEl;
      this.scrims = scrims;
      this.sceneNodes = [];
      this.buildSceneDOM();
    }

    createCharSpans(text) {
      const fragment = document.createDocumentFragment();
      const chars = Array.from(text);
      chars.forEach((ch, idx) => {
        const span = document.createElement('span');
        span.className = 'scene-char';
        span.dataset.charIndex = String(idx);
        span.textContent = ch === ' ' ? '\u00A0' : ch;
        fragment.appendChild(span);
      });
      return fragment;
    }

    buildSceneDOM() {
      SCENES.forEach((scene) => {
        const anchor = document.createElement('div');
        anchor.className = `scene-anchor scene-anchor--${scene.placement} theme-${scene.theme}`;
        anchor.dataset.sceneId = scene.id;

        const perspective = document.createElement('div');
        perspective.className = 'scene-perspective';

        const motion = document.createElement('div');
        motion.className = 'scene-motion';

        const mask = document.createElement('div');
        mask.className = 'scene-mask';

        let titleEl = null;
        let groomEl = null;
        let ampEl = null;
        let brideEl = null;
        let charEls = [];

        if (scene.motion === 'splitName') {
          titleEl = document.createElement('h2');
          titleEl.className = 'scene-title scene-title--couple scene-split-name';

          groomEl = document.createElement('span');
          groomEl.className = 'scene-word';
          groomEl.textContent = scene.groom;

          ampEl = document.createElement('span');
          ampEl.className = 'scene-split-amp';
          ampEl.textContent = '&';

          brideEl = document.createElement('span');
          brideEl.className = 'scene-word';
          brideEl.textContent = scene.bride;

          titleEl.append(groomEl, ampEl, brideEl);
          mask.appendChild(titleEl);
        } else if (scene.title) {
          titleEl = document.createElement('h2');
          const variantClass = scene.titleVariant ? ` scene-title--${scene.titleVariant}` : '';
          titleEl.className = `scene-title${variantClass}`;

          if (
            scene.motion === 'depthReveal' ||
            scene.motion === 'horizontalMask' ||
            scene.motion === 'depthCharacterReveal'
          ) {
            titleEl.appendChild(this.createCharSpans(scene.title));
            charEls = Array.from(titleEl.querySelectorAll('.scene-char'));
          } else {
            titleEl.textContent = scene.title;
          }
          mask.appendChild(titleEl);
        }

        motion.appendChild(mask);

        let dateEl = null;
        if (scene.dateTime) {
          dateEl = document.createElement('p');
          dateEl.className = 'scene-datetime';
          dateEl.textContent = scene.dateTime;
          motion.appendChild(dateEl);
        }

        let venueEl = null;
        if (scene.venue) {
          venueEl = document.createElement('p');
          venueEl.className = 'scene-venue';
          venueEl.textContent = scene.venue;
          motion.appendChild(venueEl);
        }

        perspective.appendChild(motion);
        anchor.appendChild(perspective);
        this.containerEl.appendChild(anchor);

        this.sceneNodes.push({
          scene,
          anchor,
          motion,
          mask,
          titleEl,
          groomEl,
          ampEl,
          brideEl,
          charEls,
          dateEl,
          venueEl,
          wasActive: false
        });
      });
    }

    update(currentSec) {
      let topScrimAlpha = 0;
      let midScrimAlpha = 0;
      let bottomScrimAlpha = 0;

      for (let i = 0; i < this.sceneNodes.length; i++) {
        const node = this.sceneNodes[i];
        const s = node.scene;

        if (currentSec < s.start || currentSec > s.end) {
          if (node.wasActive) {
            node.anchor.classList.remove('is-active');
            node.wasActive = false;
          }
          continue;
        }

        if (!node.wasActive) {
          node.anchor.classList.add('is-active');
          node.wasActive = true;
        }

        // Phase computation: enter (0..1), hold (1), exit (0..1)
        const enterDuration = Math.max(0.01, s.revealEnd - s.start);
        const exitDuration = Math.max(0.01, s.end - s.holdEnd);
        const enterRaw = clamp((currentSec - s.start) / enterDuration, 0, 1);
        const exitRaw = clamp((currentSec - s.holdEnd) / exitDuration, 0, 1);

        const enterE = easeOutCubic(enterRaw);
        const exitE = easeInCubic(exitRaw);
        const groupAlpha = clamp(enterE * (1 - exitE), 0, 1);

        // Localized scrim opacity follows active scene smoothly
        if (s.scrim === 'top') topScrimAlpha = Math.max(topScrimAlpha, groupAlpha);
        if (s.scrim === 'mid') midScrimAlpha = Math.max(midScrimAlpha, groupAlpha);
        if (s.scrim === 'bottom') bottomScrimAlpha = Math.max(bottomScrimAlpha, groupAlpha);

        if (prefersReducedMotion) {
          node.motion.style.opacity = groupAlpha.toFixed(3);
          node.motion.style.transform = 'none';
          node.motion.style.filter = 'none';
          node.mask.style.clipPath = 'none';
          if (node.dateEl) {
            const subAlpha =
              s.subStart !== undefined
                ? clamp((currentSec - s.subStart) / Math.max(0.01, s.subRevealEnd - s.subStart), 0, 1) * (1 - exitE)
                : groupAlpha;
            node.dateEl.style.opacity = subAlpha.toFixed(3);
            node.dateEl.style.transform = 'none';
            node.dateEl.style.filter = 'none';
          }
          if (node.venueEl) {
            node.venueEl.style.opacity = groupAlpha.toFixed(3);
            node.venueEl.style.transform = 'none';
            node.venueEl.style.filter = 'none';
          }
          continue;
        }

        this.applyMotionPreset(node, currentSec, enterRaw, enterE, exitRaw, exitE);
      }

      if (this.scrims.top) this.scrims.top.style.opacity = topScrimAlpha.toFixed(3);
      if (this.scrims.mid) this.scrims.mid.style.opacity = midScrimAlpha.toFixed(3);
      if (this.scrims.bottom) this.scrims.bottom.style.opacity = bottomScrimAlpha.toFixed(3);
    }

    applyMotionPreset(node, currentSec, enterRaw, enterE, exitRaw, exitE) {
      const { scene, motion, mask, groomEl, ampEl, brideEl, charEls, dateEl, venueEl } = node;

      // Shared Cinematic Depth Exit (Preset F)
      const exitZ = lerp(0, -135, exitE);
      const exitBlur = lerp(0, 6.5, exitE);
      const exitOpacity = 1 - exitE;

      switch (scene.motion) {
        case 'focusDepthReveal': {
          // Preset C + A hybrid for Scene 1 ("With Divine Blessings")
          const z = lerp(-95, 0, enterE) + exitZ;
          const y = lerp(18, 0, enterE) + lerp(0, -10, exitE);
          const scale = lerp(0.95, 1, enterE) * lerp(1, 0.94, exitE);
          const blur = lerp(7, 0, enterE) + exitBlur;
          motion.style.opacity = (enterE * exitOpacity).toFixed(3);
          motion.style.transform = `translate3d(0, ${y.toFixed(2)}px, ${z.toFixed(2)}px) scale(${scale.toFixed(4)})`;
          motion.style.filter = blur > 0.08 ? `blur(${blur.toFixed(2)}px)` : 'none';
          break;
        }

        case 'splitName': {
          // Preset G — Split Name Reveal + delayed date at subStart (14.0s)
          const z = exitZ;
          const scale = lerp(1, 0.95, exitE);
          motion.style.opacity = exitOpacity.toFixed(3);
          motion.style.transform = `translate3d(0, 0, ${z.toFixed(2)}px) scale(${scale.toFixed(4)})`;
          motion.style.filter = exitBlur > 0.08 ? `blur(${exitBlur.toFixed(2)}px)` : 'none';

          const gProg = easeOutQuart(clamp(enterRaw / 0.72, 0, 1));
          const aProg = easeOutCubic(clamp((enterRaw - 0.18) / 0.55, 0, 1));
          const bProg = easeOutQuart(clamp((enterRaw - 0.24) / 0.76, 0, 1));

          if (groomEl) {
            const gx = lerp(-26, 0, gProg);
            const gz = lerp(-95, 0, gProg);
            groomEl.style.opacity = gProg.toFixed(3);
            groomEl.style.transform = `translate3d(${gx.toFixed(2)}px, 0, ${gz.toFixed(2)}px)`;
          }
          if (ampEl) {
            const as = lerp(0.86, 1, aProg);
            const az = lerp(-60, 0, aProg);
            ampEl.style.opacity = aProg.toFixed(3);
            ampEl.style.transform = `translate3d(0, 0, ${az.toFixed(2)}px) scale(${as.toFixed(4)})`;
          }
          if (brideEl) {
            const bx = lerp(26, 0, bProg);
            const bz = lerp(-95, 0, bProg);
            brideEl.style.opacity = bProg.toFixed(3);
            brideEl.style.transform = `translate3d(${bx.toFixed(2)}px, 0, ${bz.toFixed(2)}px)`;
          }
          if (dateEl) {
            const subDuration = Math.max(0.01, scene.subRevealEnd - scene.subStart);
            const subP = easeOutCubic(clamp((currentSec - scene.subStart) / subDuration, 0, 1));
            const dy = lerp(12, 0, subP);
            const dz = lerp(-70, 0, subP);
            dateEl.style.opacity = (subP * exitOpacity).toFixed(3);
            dateEl.style.transform = `translate3d(0, ${dy.toFixed(2)}px, ${dz.toFixed(2)}px)`;
          }
          break;
        }

        case 'depthReveal': {
          // Preset A — Cinematic Depth Reveal + subtle upward character stagger + Floating Editorial Layers (Preset D)
          const z = lerp(-160, 0, enterE) + exitZ;
          const y = lerp(20, 0, enterE);
          const scale = lerp(0.94, 1, enterE) * lerp(1, 0.94, exitE);
          const blur = lerp(8, 0, enterE) + exitBlur;
          motion.style.opacity = (enterE * exitOpacity).toFixed(3);
          motion.style.transform = `translate3d(0, ${y.toFixed(2)}px, ${z.toFixed(2)}px) scale(${scale.toFixed(4)})`;
          motion.style.filter = blur > 0.08 ? `blur(${blur.toFixed(2)}px)` : 'none';

          const nChars = charEls.length || 1;
          charEls.forEach((ch, idx) => {
            const offset = (idx / Math.max(1, nChars)) * 0.32;
            const cp = easeOutCubic(clamp((enterRaw - offset) / 0.68, 0, 1));
            const cy = lerp(12, 0, cp);
            ch.style.opacity = cp.toFixed(3);
            ch.style.transform = `translate3d(0, ${cy.toFixed(2)}px, 0)`;
          });

          if (dateEl) {
            const dp = easeOutCubic(clamp((enterRaw - 0.25) / 0.72, 0, 1));
            dateEl.style.opacity = dp.toFixed(3);
            dateEl.style.transform = `translate3d(0, ${lerp(12, 0, dp).toFixed(2)}px, ${lerp(-45, 0, dp).toFixed(2)}px)`;
          }
          if (venueEl) {
            const vp = easeOutCubic(clamp((enterRaw - 0.38) / 0.62, 0, 1));
            venueEl.style.opacity = (vp * 0.92).toFixed(3);
            venueEl.style.transform = `translate3d(0, ${lerp(14, 0, vp).toFixed(2)}px, ${lerp(-65, 0, vp).toFixed(2)}px)`;
          }
          break;
        }

        case 'horizontalMask': {
          // Preset B — Horizontal Mask Reveal + slight rotateY character stagger + perspective supporting details
          const z = exitZ;
          const scale = lerp(1, 0.95, exitE);
          motion.style.opacity = exitOpacity.toFixed(3);
          motion.style.transform = `translate3d(0, 0, ${z.toFixed(2)}px) scale(${scale.toFixed(4)})`;
          motion.style.filter = exitBlur > 0.08 ? `blur(${exitBlur.toFixed(2)}px)` : 'none';

          const clipRight = lerp(100, 0, easeOutQuart(clamp(enterRaw / 0.85, 0, 1)));
          mask.style.clipPath = clipRight > 0.2 ? `inset(0 ${clipRight.toFixed(1)}% 0 0)` : 'none';

          const nChars = charEls.length || 1;
          charEls.forEach((ch, idx) => {
            const offset = (idx / Math.max(1, nChars)) * 0.28;
            const cp = easeOutCubic(clamp((enterRaw - offset) / 0.72, 0, 1));
            const ry = lerp(-18, 0, cp);
            const cx = lerp(-8, 0, cp);
            ch.style.opacity = cp.toFixed(3);
            ch.style.transform = `translate3d(${cx.toFixed(2)}px, 0, 0) rotateY(${ry.toFixed(2)}deg)`;
          });

          if (dateEl) {
            const dp = easeOutCubic(clamp((enterRaw - 0.28) / 0.72, 0, 1));
            const ry = lerp(-12, 0, dp);
            dateEl.style.opacity = dp.toFixed(3);
            dateEl.style.transform = `translate3d(${lerp(14, 0, dp).toFixed(2)}px, 0, ${lerp(-50, 0, dp).toFixed(2)}px) rotateY(${ry.toFixed(2)}deg)`;
          }
          if (venueEl) {
            const vp = easeOutCubic(clamp((enterRaw - 0.42) / 0.58, 0, 1));
            venueEl.style.opacity = (vp * 0.92).toFixed(3);
            venueEl.style.transform = `translate3d(${lerp(18, 0, vp).toFixed(2)}px, 0, ${lerp(-70, 0, vp).toFixed(2)}px)`;
          }
          break;
        }

        case 'depthCharacterReveal': {
          // Dramatic minimal character reveal from 3D depth for Sangeet
          const z = exitZ;
          const scale = lerp(1, 0.94, exitE);
          motion.style.opacity = exitOpacity.toFixed(3);
          motion.style.transform = `translate3d(0, 0, ${z.toFixed(2)}px) scale(${scale.toFixed(4)})`;
          motion.style.filter = exitBlur > 0.08 ? `blur(${exitBlur.toFixed(2)}px)` : 'none';

          const nChars = charEls.length || 1;
          charEls.forEach((ch, idx) => {
            const offset = (idx / Math.max(1, nChars)) * 0.34;
            const cp = easeOutQuart(clamp((enterRaw - offset) / 0.66, 0, 1));
            const cz = lerp(-130, 0, cp);
            const cy = lerp(10, 0, cp);
            ch.style.opacity = cp.toFixed(3);
            ch.style.transform = `translate3d(0, ${cy.toFixed(2)}px, ${cz.toFixed(2)}px)`;
          });

          if (dateEl) {
            const dp = easeOutCubic(clamp((enterRaw - 0.28) / 0.7, 0, 1));
            dateEl.style.opacity = dp.toFixed(3);
            dateEl.style.transform = `translate3d(0, ${lerp(10, 0, dp).toFixed(2)}px, ${lerp(-50, 0, dp).toFixed(2)}px)`;
          }
          if (venueEl) {
            const vp = easeOutCubic(clamp((enterRaw - 0.4) / 0.6, 0, 1));
            venueEl.style.opacity = (vp * 0.92).toFixed(3);
            venueEl.style.transform = `translate3d(0, ${lerp(12, 0, vp).toFixed(2)}px, ${lerp(-70, 0, vp).toFixed(2)}px)`;
          }
          break;
        }

        case 'perspectiveRotation': {
          // Preset E — Perspective Rotation Reveal (rotateY -18deg -> 0, translateZ -100 -> 0, translateX 25 -> 0)
          const ry = lerp(-18, 0, enterE);
          const z = lerp(-100, 0, enterE) + exitZ;
          const x = lerp(25, 0, enterE);
          const scale = lerp(0.96, 1, enterE) * lerp(1, 0.94, exitE);
          const blur = lerp(4, 0, enterE) + exitBlur;
          motion.style.opacity = (enterE * exitOpacity).toFixed(3);
          motion.style.transform = `translate3d(${x.toFixed(2)}px, 0, ${z.toFixed(2)}px) rotateY(${ry.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
          motion.style.filter = blur > 0.08 ? `blur(${blur.toFixed(2)}px)` : 'none';

          if (dateEl) {
            const dp = easeOutCubic(clamp((enterRaw - 0.22) / 0.78, 0, 1));
            dateEl.style.opacity = dp.toFixed(3);
            dateEl.style.transform = `translate3d(0, ${lerp(10, 0, dp).toFixed(2)}px, 0)`;
          }
          if (venueEl) {
            const vp = easeOutCubic(clamp((enterRaw - 0.34) / 0.66, 0, 1));
            venueEl.style.opacity = (vp * 0.92).toFixed(3);
            venueEl.style.transform = `translate3d(0, ${lerp(12, 0, vp).toFixed(2)}px, 0)`;
          }
          break;
        }

        case 'opticalFocus': {
          // Preset C — Slow Optical Focus Reveal for Finale
          const blur = lerp(10, 0, enterE) + exitBlur;
          const z = lerp(-55, 0, enterE) + exitZ;
          const scale = lerp(0.97, 1, enterE) * lerp(1, 0.95, exitE);
          motion.style.opacity = (enterE * exitOpacity).toFixed(3);
          motion.style.transform = `translate3d(0, 0, ${z.toFixed(2)}px) scale(${scale.toFixed(4)})`;
          motion.style.filter = blur > 0.08 ? `blur(${blur.toFixed(2)}px)` : 'none';

          if (venueEl) {
            const vp = easeOutCubic(clamp((enterRaw - 0.28) / 0.72, 0, 1));
            venueEl.style.opacity = (vp * 0.9).toFixed(3);
            venueEl.style.transform = `translate3d(0, ${lerp(8, 0, vp).toFixed(2)}px, 0)`;
          }
          break;
        }
      }
    }
  }

  /* ========================================================================
     6. MAIN INVITATION CONTROLLER
     ======================================================================== */
  const stageFrame = document.getElementById('stageFrame');
  const frameCanvas = document.getElementById('frameCanvas');
  const frameCtx = frameCanvas.getContext('2d', { alpha: false });
  const backdropCanvas = document.getElementById('backdropCanvas');
  const backdropCtx = backdropCanvas ? backdropCanvas.getContext('2d', { alpha: false }) : null;
  const desktopTint = document.getElementById('desktopTint');
  const scrollDriver = document.getElementById('scrollDriver');
  const typographyLayer = document.getElementById('typographyLayer');

  const entryOverlay = document.getElementById('entryOverlay');
  const entryDateEl = document.getElementById('entryDate');
  const openInviteBtn = document.getElementById('openInviteBtn');
  const openBtnLabel = document.getElementById('openBtnLabel');
  const scrollHint = document.getElementById('scrollHint');
  const scrollWalkthrough = document.getElementById('scrollWalkthrough');

  const bgAudio = document.getElementById('bgAudio');
  const musicToggle = document.getElementById('musicToggle');

  const topScrim = document.getElementById('topScrim');
  const midScrim = document.getElementById('midScrim');
  const bottomScrim = document.getElementById('bottomScrim');

  // Set dynamic scroll height from CONFIG
  document.documentElement.style.setProperty('--scroll-vh', String(CONFIG.SCROLL_HEIGHT_VH));

  // Populate character spans for entry date stagger
  const entryDateText = '14 February 2027';
  Array.from(entryDateText).forEach((ch, idx) => {
    const span = document.createElement('span');
    span.className = 'entry-date-char';
    span.style.setProperty('--char-i', String(idx));
    span.textContent = ch === ' ' ? '\u00A0' : ch;
    entryDateEl.appendChild(span);
  });

  // Playback & render state
  let isOpened = false;
  let targetFrameFloat = 0;
  let smoothedFrameFloat = 0;
  let displayedFrameIndex = -1;
  let lastScrollY = 0;
  let scrollDirection = 1;
  let lastRafTime = performance.now();
  let lastBackdropDrawTime = 0;
  let scrollHintDismissed = false;
  let audioAvailable = true;
  let isMuted = false;

  // Typography controller
  const typography = new TypographyEngine(typographyLayer, {
    top: topScrim,
    mid: midScrim,
    bottom: bottomScrim
  });

  // Draw helper matching CSS `object-fit: cover` so 9:16 framing fills the stage cleanly
  function drawImageCover(ctx, img, destW, destH) {
    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;
    if (!srcW || !srcH || !destW || !destH) return;

    const srcRatio = srcW / srcH;
    const destRatio = destW / destH;
    let drawW, drawH, offsetX, offsetY;

    if (destRatio > srcRatio) {
      drawW = destW;
      drawH = destW / srcRatio;
      offsetX = 0;
      offsetY = (destH - drawH) * 0.5;
    } else {
      drawH = destH;
      drawW = destH * srcRatio;
      offsetX = (destW - drawW) * 0.5;
      offsetY = 0;
    }

    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
  }

  function resizeStageCanvas() {
    const rect = stageFrame.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, CONFIG.MAX_DEVICE_PIXEL_RATIO);
    const width = Math.max(1, Math.round(rect.width * dpr));
    const height = Math.max(1, Math.round(rect.height * dpr));

    if (frameCanvas.width !== width || frameCanvas.height !== height) {
      frameCanvas.width = width;
      frameCanvas.height = height;
      displayedFrameIndex = -1; // force redraw at new resolution
    }
  }

  function updateDesktopBackdrop(img, now, force = false) {
    if (!backdropCtx || isLowPerfDevice || prefersReducedMotion) return;
    if (window.innerWidth <= 480) return;
    if (!force && now - lastBackdropDrawTime < 85) return;

    lastBackdropDrawTime = now;
    drawImageCover(backdropCtx, img, backdropCanvas.width, backdropCanvas.height);
  }

  // Frame engine
  const frameEngine = new FrameEngine(CONFIG, (loadedIdx) => {
    const roundedTarget = Math.round(smoothedFrameFloat);
    if (Math.abs(loadedIdx - roundedTarget) <= 2 && displayedFrameIndex !== loadedIdx) {
      renderFrameIfAvailable(roundedTarget, performance.now());
    }
  });

  function renderFrameIfAvailable(desiredIndex, now) {
    const best = frameEngine.getBestAvailableFrame(desiredIndex);
    if (!best) return;

    if (best.index !== displayedFrameIndex) {
      drawImageCover(frameCtx, best.img, frameCanvas.width, frameCanvas.height);
      displayedFrameIndex = best.index;

      const isEdgeFrame = best.index === 0 || best.index === CONFIG.TOTAL_FRAMES - 1;
      updateDesktopBackdrop(best.img, now, isEdgeFrame);

      // CRITICAL: Compute currentSec from `displayedFrameIndex` (the frame actually
      // painted on canvas), NOT from scrollY! That guarantees a title never appears
      // over an earlier scene if ahead frames are still loading.
      if (isOpened) {
        const currentSec =
          CONFIG.TOTAL_FRAMES > 1
            ? (displayedFrameIndex / (CONFIG.TOTAL_FRAMES - 1)) * CONFIG.VIDEO_DURATION_SEC
            : 0;
        typography.update(currentSec);
      }
    }
  }

  // Scroll computation solely from #scrollDriver (adding content to #postCinema
  // below never shifts or compresses the 0..1 video frame range).
  function computeScrollProgress() {
    const driverHeight = scrollDriver.offsetHeight;
    const viewportH = window.innerHeight || document.documentElement.clientHeight || 1;
    const maxScroll = Math.max(1, driverHeight - viewportH);
    const currentY = window.scrollY || window.pageYOffset || 0;

    if (currentY !== lastScrollY) {
      scrollDirection = currentY >= lastScrollY ? 1 : -1;
      lastScrollY = currentY;
    }

    // Fade desktop backdrop tint toward deep burgundy smoothly as user enters post-cinema section
    if (desktopTint) {
      const postProgress = clamp((currentY - maxScroll) / (viewportH * 0.4), 0, 1);
      desktopTint.style.opacity = (1 + postProgress * 0.2).toFixed(2);
    }

    if (isOpened && !scrollHintDismissed && currentY > 24) {
      scrollHintDismissed = true;
      scrollHint.classList.remove('is-visible');
      scrollHint.classList.add('is-hidden');
      if (scrollWalkthrough) {
        scrollWalkthrough.classList.remove('is-visible');
        scrollWalkthrough.classList.add('is-hidden');
      }
    }

    return clamp(currentY / maxScroll, 0, 1);
  }

  function onScroll() {
    if (!isOpened) return;
    const progress = computeScrollProgress();
    targetFrameFloat = progress * (CONFIG.TOTAL_FRAMES - 1);
    frameEngine.prioritizeAround(Math.round(targetFrameFloat), scrollDirection);
  }

  /*
   * FRAME-RATE-INDEPENDENT EXPONENTIAL DAMPING LOOP:
   * Runs every display refresh (60Hz, 120Hz ProMotion, etc.) via requestAnimationFrame.
   * Formula: `alpha = 1 - Math.exp(-CONFIG.DAMPING * 60 * dt)`
   * Multiplying by `dt` (elapsed seconds) ensures the scrub feel & speed are
   * identical on a 60Hz phone and a 120Hz iPad/iPhone.
   */
  function tick(now) {
    const dt = Math.min((now - lastRafTime) / 1000, 0.1);
    lastRafTime = now;

    if (isOpened) {
      if (prefersReducedMotion) {
        smoothedFrameFloat = targetFrameFloat;
      } else {
        const diff = targetFrameFloat - smoothedFrameFloat;
        if (Math.abs(diff) < 0.001) {
          smoothedFrameFloat = targetFrameFloat;
        } else {
          const alpha = 1 - Math.exp(-CONFIG.DAMPING * 60 * dt);
          smoothedFrameFloat += diff * alpha;
        }
      }

      const desiredIdx = clamp(Math.round(smoothedFrameFloat), 0, CONFIG.TOTAL_FRAMES - 1);
      if (desiredIdx !== displayedFrameIndex) {
        renderFrameIfAvailable(desiredIdx, now);
      }
    } else if (displayedFrameIndex === -1) {
      renderFrameIfAvailable(0, now);
    }

    requestAnimationFrame(tick);
  }

  /* ========================================================================
     7. ENTRY & AUDIO INTERACTION
     ======================================================================== */
  bgAudio.addEventListener('error', () => {
    audioAvailable = false;
    musicToggle.hidden = true;
  });

  function updateMusicButtonUI() {
    musicToggle.classList.toggle('is-muted', isMuted);
    musicToggle.setAttribute('aria-pressed', String(isMuted));
    musicToggle.setAttribute(
      'aria-label',
      isMuted ? 'Unmute background music' : 'Mute background music'
    );
  }

  musicToggle.addEventListener('click', () => {
    if (!audioAvailable) return;
    if (isMuted || bgAudio.paused) {
      bgAudio.muted = false;
      bgAudio.play().catch(() => {});
      isMuted = false;
    } else {
      bgAudio.muted = true;
      isMuted = true;
    }
    updateMusicButtonUI();
  });

  function handleOpenInvitation() {
    if (isOpened) return;
    isOpened = true;

    // 1. Start audio immediately inside user gesture
    if (audioAvailable) {
      bgAudio.volume = 0.65;
      bgAudio.play().then(() => {
        isMuted = false;
        musicToggle.hidden = false;
        updateMusicButtonUI();
      }).catch(() => {
        // Autoplay policy or missing codec fallback: keep toggle accessible
        isMuted = true;
        musicToggle.hidden = false;
        updateMusicButtonUI();
      });
    }

    // 2. Depth exit on entry typography + unblur sharp temple frame + unlock scroll
    entryOverlay.classList.add('is-exiting');
    document.body.classList.remove('is-locked');

    const finishOpening = () => {
      entryOverlay.classList.add('is-dismissed');
      entryOverlay.setAttribute('aria-hidden', 'true');
      if (!scrollHintDismissed && (window.scrollY || 0) <= 24) {
        scrollHint.classList.add('is-visible');
        if (scrollWalkthrough) {
          scrollWalkthrough.classList.add('is-visible');
        }
      }
      frameEngine.startBackgroundStreaming();
      onScroll();
    };

    setTimeout(finishOpening, prefersReducedMotion ? 220 : 720);
  }

  openInviteBtn.addEventListener('click', handleOpenInvitation);
  entryOverlay.addEventListener('click', () => {
    if (!openInviteBtn.disabled) {
      handleOpenInvitation();
    }
  });

  /* ========================================================================
     8. ACCESSIBLE SCHEDULE ACCORDION, RSVP & FOOTER CONTROLS
     ======================================================================== */
  const scheduleToggle = document.getElementById('scheduleToggle');
  const schedulePanel = document.getElementById('schedulePanel');

  if (scheduleToggle && schedulePanel) {
    scheduleToggle.addEventListener('click', () => {
      const expanded = scheduleToggle.getAttribute('aria-expanded') === 'true';
      scheduleToggle.setAttribute('aria-expanded', String(!expanded));
      schedulePanel.hidden = expanded;
    });
  }

  const directionsBtn = document.getElementById('directionsBtn');
  if (directionsBtn) {
    directionsBtn.href = CONFIG.VENUE_MAPS_URL;
  }

  const backToTopBtn = document.getElementById('backToTopBtn');
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    });
  }

  // RSVP form handling & WhatsApp generation
  const rsvpForm = document.getElementById('rsvpForm');
  const guestNameInput = document.getElementById('guestName');
  const guestPhoneInput = document.getElementById('guestPhone');
  const guestCountSelect = document.getElementById('guestCount');
  const guestsCountField = document.getElementById('guestsCountField');
  const eventsFieldset = document.getElementById('eventsFieldset');
  const guestMessageInput = document.getElementById('guestMessage');

  const guestNameError = document.getElementById('guestNameError');
  const guestPhoneError = document.getElementById('guestPhoneError');
  const eventsError = document.getElementById('eventsError');
  const rsvpStatus = document.getElementById('rsvpStatus');

  function syncAttendanceFields() {
    const attendance = rsvpForm.querySelector('input[name="attendance"]:checked')?.value;
    const isDeclining = attendance === 'Declining';
    guestCountSelect.disabled = isDeclining;
    guestsCountField.style.opacity = isDeclining ? '0.45' : '1';
    eventsFieldset.style.opacity = isDeclining ? '0.45' : '1';
    eventsFieldset.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      cb.disabled = isDeclining;
    });
    if (isDeclining) {
      eventsError.hidden = true;
    }
  }

  if (rsvpForm) {
    rsvpForm.querySelectorAll('input[name="attendance"]').forEach((radio) => {
      radio.addEventListener('change', syncAttendanceFields);
    });

    rsvpForm.addEventListener('submit', (e) => {
      e.preventDefault();
      rsvpStatus.hidden = true;

      let isValid = true;
      const name = guestNameInput.value.trim();
      const phone = guestPhoneInput.value.trim();
      const digitsOnly = phone.replace(/\D/g, '');
      const attendance = rsvpForm.querySelector('input[name="attendance"]:checked')?.value || 'Attending';
      const isDeclining = attendance === 'Declining';

      const selectedEvents = Array.from(
        rsvpForm.querySelectorAll('input[name="events"]:checked')
      ).map((el) => el.value);

      if (name.length < 2) {
        guestNameInput.setAttribute('aria-invalid', 'true');
        guestNameError.textContent = 'Please enter your full name.';
        guestNameError.hidden = false;
        isValid = false;
      } else {
        guestNameInput.removeAttribute('aria-invalid');
        guestNameError.hidden = true;
      }

      if (digitsOnly.length < 7 || digitsOnly.length > 15) {
        guestPhoneInput.setAttribute('aria-invalid', 'true');
        guestPhoneError.textContent = 'Please enter a valid mobile number.';
        guestPhoneError.hidden = false;
        isValid = false;
      } else {
        guestPhoneInput.removeAttribute('aria-invalid');
        guestPhoneError.hidden = true;
      }

      if (!isDeclining && selectedEvents.length === 0) {
        eventsError.textContent = 'Please select at least one event you plan to attend.';
        eventsError.hidden = false;
        isValid = false;
      } else {
        eventsError.hidden = true;
      }

      if (!isValid) {
        const firstInvalid = rsvpForm.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const guestCount = guestCountSelect.value;
      const message = guestMessageInput.value.trim();

      const lines = [
        'Wedding RSVP — Aarav & Meera',
        `Name: ${name}`,
        `Mobile: ${phone}`,
        `Status: ${isDeclining ? 'Regretfully Declining' : 'Joyfully Attending'}`
      ];

      if (!isDeclining) {
        lines.push(`Guests: ${guestCount}`);
        lines.push(`Events: ${selectedEvents.join(', ')}`);
      }

      if (message) {
        lines.push(`Message: ${message}`);
      }

      const whatsappUrl = `https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent(
        lines.join('\n')
      )}`;

      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

      rsvpStatus.textContent =
        'WhatsApp has been opened with your pre-filled RSVP details. Please send the message in WhatsApp to share your response.';
      rsvpStatus.hidden = false;
    });
  }

  /* ========================================================================
     9. INITIALIZATION & LISTENERS
     ======================================================================== */
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => {
    resizeStageCanvas();
    renderFrameIfAvailable(clamp(Math.round(smoothedFrameFloat), 0, CONFIG.TOTAL_FRAMES - 1), performance.now());
  }, { passive: true });

  reducedMotionQuery.addEventListener('change', (evt) => {
    prefersReducedMotion = evt.matches;
    if (isOpened) {
      const currentSec =
        CONFIG.TOTAL_FRAMES > 1
          ? (displayedFrameIndex / (CONFIG.TOTAL_FRAMES - 1)) * CONFIG.VIDEO_DURATION_SEC
          : 0;
      typography.update(currentSec);
    }
  });

  async function init() {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
    resizeStageCanvas();
    requestAnimationFrame(tick);

    // Trigger entry text sequence right away while frame 0 loads
    requestAnimationFrame(() => {
      entryOverlay.classList.add('is-ready');
    });

    await frameEngine.loadInitial((firstImg) => {
      drawImageCover(frameCtx, firstImg, frameCanvas.width, frameCanvas.height);
      displayedFrameIndex = 0;
      updateDesktopBackdrop(firstImg, performance.now(), true);
    });

    // Enable Tap to Open once initial batch / timeout settles
    openInviteBtn.disabled = false;
    openBtnLabel.textContent = 'Tap to Open';
    entryOverlay.classList.add('is-interactive');
  }

  init();
})();
