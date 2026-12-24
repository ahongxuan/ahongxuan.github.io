export const CAT_STORY_DURATION = 24000;

const clamp = value => Math.max(0, Math.min(1, value));
const progress = (time, start, end) => clamp((time - start) / (end - start));
const easeOut = value => 1 - (1 - value) ** 3;
const easeInOut = value => value * value * (3 - 2 * value);

// End time, scene, pose. Standing and braking keep the body connected to
// the running cycle instead of cutting directly between sitting and running.
const poses = [
  [1.7, 'sitting', 'sit'],
  [2, 'first-push', 'paw-lift'],
  [2.55, 'first-push', 'push'],
  [2.8, 'first-push', 'paw-lift'],
  [3.1, 'first-rise', 'lean'],
  [3.4, 'first-rise', 'rise'],
  [3.6, 'first-rise', 'stand'],
  [3.85, 'first-chase', 'step'],
  [5.55, 'first-chase', 'run'],
  [5.8, 'first-brake', 'brake'],
  [6, 'first-brake', 'stand-stop'],
  [6.2, 'first-brake', 'rise'],
  [6.4, 'first-brake', 'lower'],
  [7.4, 'first-stop', 'sit'],
  [7.7, 'second-push', 'paw-lift'],
  [8.25, 'second-push', 'push'],
  [8.5, 'second-push', 'paw-lift'],
  [8.8, 'second-rise', 'lean'],
  [9.1, 'second-rise', 'rise'],
  [9.3, 'second-rise', 'stand'],
  [9.55, 'second-chase', 'step'],
  [12.25, 'second-chase', 'run'],
  [12.5, 'second-brake', 'brake'],
  [12.7, 'second-brake', 'stand-stop'],
  [12.9, 'second-brake', 'rise'],
  [13.1, 'second-brake', 'lower'],
  [13.8, 'settling', 'sit'],
  [14.08, 'grooming', 'lick-2'],
  [24, 'grooming', 'groom-front']
];

export function sampleCatStory(elapsed, { width, catWidth, ballWidth }) {
  const time = ((elapsed % CAT_STORY_DURATION) + CAT_STORY_DURATION) % CAT_STORY_DURATION / 1000;
  const firstBall = catWidth * .94;
  const lastBall = Math.max(firstBall, width - ballWidth - 32);
  const distance = lastBall - firstBall;
  const firstDistance = distance * .3;
  const firstRoll = progress(time, 2.35, 4.3);
  const secondRoll = progress(time, 8.05, 9.65);
  const firstRun = progress(time, 3.55, 5.95);
  const secondRun = progress(time, 9.25, 12.65);
  const ballX = firstBall + firstDistance * easeOut(firstRoll)
    + (distance - firstDistance) * easeOut(secondRoll);
  let catX = firstDistance * easeInOut(firstRun)
    + (distance - firstDistance) * easeInOut(secondRun);
  let sceneStart = 0;
  let frame = 'sit';
  let phase = 'sitting';
  for (const [end, scene, pose] of poses) {
    if (time < end) { frame = pose; phase = scene; break; }
    sceneStart = end;
  }
  if (frame === 'run') {
    const cadence = phase === 'first-chase' ? .14 : .11;
    frame = `run-${Math.floor((time - sceneStart) / cadence) % 4}`;
  } else if (frame === 'groom-front') {
    frame = time < 22.4 && Math.floor((time - 14.08) / .34) % 2 === 0 ? 'groom-front-1' : 'groom-front-2';
  }
  if (time >= 23.4) phase = 'resetting';
  if (time >= 2 && time < 2.55) catX += Math.sin(progress(time, 2, 2.55) * Math.PI) * catWidth * .007;
  if (time >= 7.7 && time < 8.25) catX += Math.sin(progress(time, 7.7, 8.25) * Math.PI) * catWidth * .009;

  const firstMoving = firstRoll > 0 && firstRoll < 1;
  const secondMoving = secondRoll > 0 && secondRoll < 1;
  const roll = secondMoving ? secondRoll : firstRoll;
  const ballHop = firstMoving || secondMoving
    ? -Math.abs(Math.sin(roll * Math.PI * 4)) * (secondMoving ? 2.2 : 1.1) * (1 - roll)
    : 0;
  const rotation = (ballX - firstBall) / (Math.PI * ballWidth) * 360
    + (time < 1.7 ? Math.sin(time * Math.PI * 2) * 3 : 0);
  const opacity = Math.min(progress(time, 0, .4), 1 - progress(time, 23.4, 24));
  const catLift = frame.startsWith('run-') ? 0 : Math.sin(time * 2) * .2;
  return { phase, frame, catX, ballX, catLift, ballHop, rotation, opacity };
}

export function installCatStory(root) {
  const actor = root.querySelector('[data-cat-actor]');
  const visual = root.querySelector('[data-cat-visual]');
  const ball = root.querySelector('[data-cat-ball]');
  const wool = root.querySelector('[data-cat-wool]');
  const story = root.querySelector('[data-cat-story]');
  const toggle = root.querySelector('[data-cat-toggle]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const additiveBlend = CSS.supports('mix-blend-mode', 'plus-lighter');
  let elapsed = 0;
  let previousTime = null;
  let request = null;
  let paused = false;
  let geometry;
  const frames = new Map([...root.querySelectorAll('[data-cat-frame]')].map(frame => [frame.dataset.catFrame, frame]));
  let currentPose = 'sit';
  let outgoingPose = null;
  let poseStartedAt = 0;
  frames.forEach((element, name) => { element.style.opacity = name === 'sit' ? '1' : '0'; });

  function render() {
    const state = sampleCatStory(reducedMotion.matches ? 1000 : elapsed, geometry);
    root.dataset.catPhase = reducedMotion.matches ? 'still' : state.phase;
    if (state.frame !== currentPose) {
      if (outgoingPose) frames.get(outgoingPose).style.opacity = '0';
      outgoingPose = currentPose;
      currentPose = state.frame;
      poseStartedAt = elapsed;
    }
    const poseAge = (elapsed - poseStartedAt + CAT_STORY_DURATION) % CAT_STORY_DURATION;
    const transition = currentPose.startsWith('run-') && outgoingPose?.startsWith('run-') ? 45 : 120;
    const blend = reducedMotion.matches || !outgoingPose ? 1 : easeInOut(clamp(poseAge / transition));
    frames.get(currentPose).style.opacity = String(blend);
    if (outgoingPose) {
      // Older browsers retain the outgoing silhouette until the new pose is ready.
      frames.get(outgoingPose).style.opacity = String(additiveBlend ? 1 - blend : blend === 1 ? 0 : 1);
      if (blend === 1) outgoingPose = null;
    }
    actor.dataset.frame = state.frame;
    actor.dataset.previousFrame = outgoingPose || '';
    actor.dataset.poseBlend = blend.toFixed(3);
    actor.style.transform = `translate3d(${state.catX}px,0,0)`;
    visual.style.transform = `translateY(${state.catLift}px)`;
    ball.style.transform = `translate3d(${state.ballX}px,${state.ballHop}px,0)`;
    wool.style.transform = `rotate(${state.rotation}deg)`;
    story.style.opacity = String(state.opacity);
  }

  function measure() {
    geometry = { width: root.clientWidth, catWidth: actor.clientWidth, ballWidth: ball.clientWidth };
    render();
  }

  function tick(now) {
    request = null;
    if (previousTime !== null) elapsed = (elapsed + Math.min(now - previousTime, 100)) % CAT_STORY_DURATION;
    previousTime = now;
    render();
    request = requestAnimationFrame(tick);
  }

  function syncPlayback() {
    if (request !== null) cancelAnimationFrame(request);
    request = null;
    previousTime = null;
    root.classList.toggle('is-paused', paused);
    toggle.setAttribute('aria-label', paused ? 'Play cat animation' : 'Pause cat animation');
    render();
    if (!paused && !reducedMotion.matches && !document.hidden) request = requestAnimationFrame(tick);
  }

  toggle.addEventListener('click', () => { paused = !paused; syncPlayback(); });
  reducedMotion.addEventListener('change', syncPlayback);
  document.addEventListener('visibilitychange', syncPlayback);
  const resize = new ResizeObserver(measure);
  resize.observe(root);
  resize.observe(actor);
  measure();
  syncPlayback();
}

if (typeof document !== 'undefined') {
  const catStory = document.querySelector('[data-cat]');
  if (catStory) installCatStory(catStory);
}
