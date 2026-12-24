export const CAT_STORY_DURATION = 22000;

const clamp = value => Math.max(0, Math.min(1, value));
const progress = (time, start, end) => clamp((time - start) / (end - start));
const easeOut = value => 1 - (1 - value) ** 3;
const easeInOut = value => value * value * (3 - 2 * value);

// Cat and yarn use independent tracks: the paw pushes first, the ball rolls,
// and only then does the cat give chase. Distances adapt to the available space.
export function sampleCatStory(elapsed, { width, catWidth, ballWidth }) {
  const time = ((elapsed % CAT_STORY_DURATION) + CAT_STORY_DURATION) % CAT_STORY_DURATION / 1000;
  const firstBall = catWidth * .94;
  const lastBall = Math.max(firstBall, width - ballWidth - 32);
  const distance = lastBall - firstBall;
  const firstDistance = distance * .3;
  const firstRoll = progress(time, 2.6, 4.4);
  const secondRoll = progress(time, 7.85, 9.5);
  const firstRun = progress(time, 3.3, 5.4);
  const secondRun = progress(time, 8.45, 11.85);
  const ballX = firstBall + firstDistance * easeOut(firstRoll)
    + (distance - firstDistance) * easeOut(secondRoll);
  let catX = firstDistance * easeInOut(firstRun)
    + (distance - firstDistance) * easeInOut(secondRun);
  let frame = 'sit';
  let phase = 'sitting';
  let catLift = Math.sin(time * 2) * .35;

  if (time >= 2 && time < 2.9) {
    frame = 'push'; phase = 'first-push';
    catX += Math.sin(progress(time, 2, 2.9) * Math.PI) * catWidth * .014;
  } else if (time >= 2.9 && time < 3.3) {
    phase = 'watching-first-roll';
  } else if (time >= 3.3 && time < 5.4) {
    frame = `run-${Math.floor((time - 3.3) / .15) % 4}`;
    phase = 'first-chase'; catLift = 0;
  } else if (time >= 5.4 && time < 7.2) {
    phase = 'first-stop';
  } else if (time >= 7.2 && time < 8.1) {
    frame = 'push'; phase = 'second-push';
    catX += Math.sin(progress(time, 7.2, 8.1) * Math.PI) * catWidth * .018;
  } else if (time >= 8.1 && time < 8.45) {
    phase = 'watching-fast-roll';
  } else if (time >= 8.45 && time < 11.85) {
    frame = `run-${Math.floor((time - 8.45) / .1) % 4}`;
    phase = 'second-chase'; catLift = 0;
  } else if (time >= 11.85 && time < 13) {
    phase = 'settling';
  } else if (time >= 13) {
    frame = time < 20.4 && Math.floor((time - 13) / .32) % 2 === 0 ? 'lick-1' : 'lick-2';
    phase = time < 21.4 ? 'grooming' : 'resetting';
    catLift = Math.sin(time * 5) * .25;
  }

  const firstMoving = firstRoll > 0 && firstRoll < 1;
  const secondMoving = secondRoll > 0 && secondRoll < 1;
  const roll = secondMoving ? secondRoll : firstRoll;
  const ballHop = firstMoving || secondMoving
    ? -Math.abs(Math.sin(roll * Math.PI * 4)) * (secondMoving ? 2.2 : 1.1) * (1 - roll)
    : 0;
  const rotation = (ballX - firstBall) / (Math.PI * ballWidth) * 360
    + (time < 2 ? Math.sin(time * Math.PI * 2) * 4 : 0);
  const opacity = Math.min(progress(time, 0, .4), 1 - progress(time, 21.4, 22));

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
