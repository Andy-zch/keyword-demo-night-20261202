(function (root) {
const canvas = root.querySelector('#aura-canvas');
const context = canvas.getContext('2d', { alpha: false });
const status = root.querySelector('#aura-status');
const imageInput = root.querySelector('#aura-file');
const strengthInput = root.querySelector('#aura-strength');
const strengthOutput = root.querySelector('#aura-strength-value');
const imageName = root.querySelector('#aura-image-name');
const motionButton = root.querySelector('#aura-motion');
const motionLabel = root.querySelector('#aura-motion-label');
const recordButton = root.querySelector('#aura-record');
const stillButton = root.querySelector('#aura-save-still');
const formatNote = root.querySelector('#aura-format-note');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const presets = {
  mint: { primary: [139, 255, 219], secondary: [167, 132, 255], name: 'Mint / lilac' },
  ember: { primary: [255, 108, 132], secondary: [255, 194, 112], name: 'Rose / amber' },
  ice: { primary: [124, 214, 255], secondary: [116, 155, 255], name: 'Ice / blue' },
};

let sourceImage = createDemoPortrait();
let sourceLabel = 'Soft signal / 01';
let objectUrl = '';
let selectedPreset = 'mint';
let strength = Number(strengthInput.value) / 100;
let motionEnabled = !reducedMotion.matches;
let frozenPhase = 0;
let recordingStartedAt = 0;
let activeRecorder = null;

function createDemoPortrait() {
  const artwork = document.createElement('canvas');
  artwork.width = 720;
  artwork.height = 900;
  const art = artwork.getContext('2d');

  const backdrop = art.createLinearGradient(0, 0, 720, 900);
  backdrop.addColorStop(0, '#384046');
  backdrop.addColorStop(0.52, '#788080');
  backdrop.addColorStop(1, '#272d35');
  art.fillStyle = backdrop;
  art.fillRect(0, 0, 720, 900);

  const haze = art.createRadialGradient(360, 360, 20, 360, 360, 450);
  haze.addColorStop(0, '#d6d6c8');
  haze.addColorStop(0.25, '#8a9291');
  haze.addColorStop(1, '#39404800');
  art.fillStyle = haze;
  art.fillRect(0, 0, 720, 900);

  art.fillStyle = '#292d33';
  art.beginPath();
  art.moveTo(82, 900);
  art.bezierCurveTo(103, 725, 182, 632, 302, 616);
  art.lineTo(424, 616);
  art.bezierCurveTo(558, 648, 630, 738, 650, 900);
  art.closePath();
  art.fill();

  const face = art.createRadialGradient(330, 325, 28, 357, 381, 250);
  face.addColorStop(0, '#e1ded1');
  face.addColorStop(1, '#82827c');
  art.fillStyle = face;
  art.beginPath();
  art.ellipse(360, 380, 169, 224, 0, 0, Math.PI * 2);
  art.fill();

  art.fillStyle = '#34373c';
  art.beginPath();
  art.moveTo(187, 376);
  art.bezierCurveTo(151, 252, 194, 153, 286, 138);
  art.bezierCurveTo(366, 84, 495, 131, 527, 246);
  art.bezierCurveTo(542, 303, 525, 377, 507, 425);
  art.bezierCurveTo(486, 320, 455, 264, 410, 236);
  art.bezierCurveTo(353, 277, 276, 286, 187, 376);
  art.closePath();
  art.fill();

  art.fillStyle = '#474b4d';
  art.beginPath();
  art.ellipse(298, 382, 18, 8, 0, 0, Math.PI * 2);
  art.ellipse(418, 382, 18, 8, 0, 0, Math.PI * 2);
  art.fill();
  art.strokeStyle = '#666966';
  art.lineWidth = 5;
  art.beginPath();
  art.moveTo(316, 486);
  art.quadraticCurveTo(365, 516, 412, 484);
  art.stroke();

  art.strokeStyle = '#e8ebdf55';
  art.lineWidth = 2;
  for (let index = 0; index < 9; index += 1) {
    const y = 686 + index * 24;
    art.beginPath();
    art.moveTo(178, y);
    art.quadraticCurveTo(360, y + 18, 544, y);
    art.stroke();
  }

  return artwork;
}

function drawCover(image) {
  const scale = Math.max(canvas.width / image.width, canvas.height / image.height);
  const width = image.width * scale;
  const height = image.height * scale;
  context.save();
  context.filter = 'grayscale(1) contrast(1.08) brightness(1.03)';
  context.drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
  context.restore();
}

function colorString(color, alpha) {
  return `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha})`;
}

function drawAura(phase) {
  const preset = presets[selectedPreset];
  const pulse = 0.72 + Math.sin(phase) * 0.16;
  const haloX = canvas.width * (0.5 + Math.sin(phase) * 0.09);
  const haloY = canvas.height * (0.43 + Math.cos(phase) * 0.035);
  const radius = canvas.width * (0.45 + pulse * 0.14);

  context.save();
  context.globalCompositeOperation = 'screen';
  let glow = context.createRadialGradient(haloX, haloY, 0, haloX, haloY, radius);
  glow.addColorStop(0, colorString(preset.primary, strength * 0.43));
  glow.addColorStop(0.38, colorString(preset.primary, strength * 0.18));
  glow.addColorStop(1, colorString(preset.primary, 0));
  context.fillStyle = glow;
  context.fillRect(0, 0, canvas.width, canvas.height);

  glow = context.createRadialGradient(canvas.width - haloX, canvas.height * 0.69, 0, canvas.width - haloX, canvas.height * 0.69, radius * 0.82);
  glow.addColorStop(0, colorString(preset.secondary, strength * 0.3));
  glow.addColorStop(1, colorString(preset.secondary, 0));
  context.fillStyle = glow;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.restore();

  context.save();
  context.globalCompositeOperation = 'screen';
  context.lineWidth = 1.1;
  for (let index = 0; index < 4; index += 1) {
    const offset = (phase * 0.08 + index * 0.08) % 0.34;
    const rx = canvas.width * (0.18 + offset);
    const ry = rx * 1.18;
    context.strokeStyle = colorString(index % 2 ? preset.secondary : preset.primary, strength * (0.1 - index * 0.012));
    context.beginPath();
    context.ellipse(canvas.width * 0.5, canvas.height * 0.41, rx, ry, -0.24, 0, Math.PI * 2);
    context.stroke();
  }
  context.restore();
}

function drawTexture(phase) {
  context.save();
  const vignette = context.createRadialGradient(canvas.width * 0.5, canvas.height * 0.43, canvas.width * 0.22, canvas.width * 0.5, canvas.height * 0.43, canvas.width * 0.73);
  vignette.addColorStop(0, '#00000000');
  vignette.addColorStop(1, '#091014a8');
  context.fillStyle = vignette;
  context.fillRect(0, 0, canvas.width, canvas.height);

  for (let index = 0; index < 54; index += 1) {
    const x = ((index * 137) % canvas.width) + Math.sin(phase + index) * 4;
    const y = ((index * 211) % canvas.height);
    const alpha = 0.08 + ((index * 29) % 10) / 100;
    context.fillStyle = `rgba(237, 245, 231, ${alpha})`;
    context.fillRect(x, y, index % 5 === 0 ? 2 : 1, 1);
  }

  const lowerShade = context.createLinearGradient(0, canvas.height * 0.74, 0, canvas.height);
  lowerShade.addColorStop(0, '#171b2100');
  lowerShade.addColorStop(1, '#101419c9');
  context.fillStyle = lowerShade;
  context.fillRect(0, canvas.height * 0.74, canvas.width, canvas.height * 0.26);

  context.fillStyle = '#f4f2e8';
  context.font = '600 20px ui-monospace, SFMono-Regular, Menlo, monospace';
  context.letterSpacing = '3px';
  context.fillText('AURA / SIGNAL STUDY', 48, canvas.height - 93);
  context.font = '400 45px Georgia, serif';
  context.letterSpacing = '0px';
  context.fillText('Stay in your own light.', 46, canvas.height - 37);
  context.restore();
}

function getPhase(now) {
  if (recordingStartedAt) return ((now - recordingStartedAt) / 4000) * Math.PI * 2;
  if (motionEnabled) return (now / 4000) * Math.PI * 2;
  return frozenPhase;
}

function render(now = performance.now()) {
  context.fillStyle = '#222a31';
  context.fillRect(0, 0, canvas.width, canvas.height);
  drawCover(sourceImage);
  const phase = getPhase(now);
  drawAura(phase);
  drawTexture(phase);
  if (!recordingStartedAt && !motionEnabled) frozenPhase = phase;
}

function animationFrame(now) {
  render(now);
  window.requestAnimationFrame(animationFrame);
}

function setStatus(message) {
  status.textContent = message;
}

function updateMotionButton() {
  motionButton.setAttribute('aria-pressed', String(motionEnabled));
  motionLabel.textContent = motionEnabled ? 'Aura is moving' : 'Aura is paused';
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function saveStill() {
  render(performance.now());
  canvas.toBlob(blob => {
    if (!blob) {
      setStatus('PNG export was unavailable. Try another browser tab or use the built-in portrait.');
      return;
    }
    downloadBlob(blob, 'flex-aura-portrait.png');
    setStatus('PNG still saved. Your image never left this device.');
  }, 'image/png');
}

function recordLoop() {
  if (!canvas.captureStream || typeof window.MediaRecorder !== 'function') {
    setStatus('This browser cannot record a canvas loop. Save the PNG still instead.');
    return;
  }
  if (activeRecorder && activeRecorder.state !== 'inactive') {
    setStatus('A loop is already recording. Please wait for the export to finish.');
    return;
  }

  const supportedTypes = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  const mimeType = supportedTypes.find(type => window.MediaRecorder.isTypeSupported?.(type));
  const stream = canvas.captureStream(30);
  try {
    activeRecorder = mimeType ? new window.MediaRecorder(stream, { mimeType }) : new window.MediaRecorder(stream);
  } catch {
    stream.getTracks().forEach(track => track.stop());
    setStatus('WebM recording could not start here. Save the PNG still instead.');
    return;
  }

  const chunks = [];
  activeRecorder.addEventListener('dataavailable', event => {
    if (event.data?.size) chunks.push(event.data);
  });
  activeRecorder.addEventListener('error', () => {
    recordingStartedAt = 0;
    stream.getTracks().forEach(track => track.stop());
    setStatus('The browser stopped the WebM recording. Save the PNG still instead.');
  }, { once: true });
  activeRecorder.addEventListener('stop', () => {
    recordingStartedAt = 0;
    stream.getTracks().forEach(track => track.stop());
    const blob = new Blob(chunks, { type: activeRecorder.mimeType || 'video/webm' });
    if (!blob.size) {
      setStatus('No video frames were recorded. Save the PNG still instead.');
      return;
    }
    downloadBlob(blob, 'flex-aura-loop.webm');
    setStatus('Four-second WebM loop saved. The file contains no audio.');
  }, { once: true });

  recordingStartedAt = performance.now();
  render(recordingStartedAt);
  try {
    activeRecorder.start();
    recordButton.disabled = true;
    setStatus('Recording the four-second loop… Keep this tab open until it saves.');
    window.setTimeout(() => {
      if (activeRecorder && activeRecorder.state !== 'inactive') activeRecorder.stop();
      recordButton.disabled = false;
    }, 4100);
  } catch {
    recordingStartedAt = 0;
    recordButton.disabled = false;
    stream.getTracks().forEach(track => track.stop());
    setStatus('WebM recording could not start here. Save the PNG still instead.');
  }
}

imageInput.addEventListener('change', () => {
  const file = imageInput.files?.[0];
  if (!file) return;
  if (file.size > 20 * 1024 * 1024) {
    setStatus('That image is larger than 20 MB. Choose a smaller JPG, PNG, or WebP image.');
    imageInput.value = '';
    return;
  }

  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = URL.createObjectURL(file);
  const image = new Image();
  image.onload = () => {
    sourceImage = image;
    sourceLabel = file.name;
    imageName.textContent = sourceLabel;
    render(performance.now());
    setStatus(`Portrait ready: ${file.name}. It is being processed in this browser tab.`);
  };
  image.onerror = () => {
    URL.revokeObjectURL(objectUrl);
    objectUrl = '';
    setStatus('This image could not be opened. Try a JPG, PNG, or WebP file.');
  };
  image.src = objectUrl;
});

root.querySelector('#aura-reset').addEventListener('click', () => {
  if (objectUrl) URL.revokeObjectURL(objectUrl);
  objectUrl = '';
  sourceImage = createDemoPortrait();
  sourceLabel = 'Soft signal / 01';
  imageName.textContent = sourceLabel;
  imageInput.value = '';
  render(performance.now());
  setStatus('Original demo portrait restored. Choose your own local image whenever you are ready.');
});

root.querySelectorAll('[data-preset]').forEach(button => {
  button.addEventListener('click', () => {
    selectedPreset = button.dataset.preset;
    root.querySelectorAll('[data-preset]').forEach(presetButton => {
      const active = presetButton === button;
      presetButton.classList.toggle('is-active', active);
      presetButton.setAttribute('aria-pressed', String(active));
    });
    setStatus(`${presets[selectedPreset].name} light selected.`);
    render(performance.now());
  });
});

strengthInput.addEventListener('input', () => {
  strength = Number(strengthInput.value) / 100;
  strengthOutput.value = `${strengthInput.value}%`;
  strengthOutput.textContent = `${strengthInput.value}%`;
  render(performance.now());
});

motionButton.addEventListener('click', () => {
  if (motionEnabled) frozenPhase = getPhase(performance.now());
  motionEnabled = !motionEnabled;
  updateMotionButton();
  render(performance.now());
});

reducedMotion.addEventListener?.('change', event => {
  if (event.matches && motionEnabled) {
    frozenPhase = getPhase(performance.now());
    motionEnabled = false;
    updateMotionButton();
    render(performance.now());
  }
});

stillButton.addEventListener('click', saveStill);
recordButton.addEventListener('click', recordLoop);

if (!canvas.captureStream || typeof window.MediaRecorder !== 'function') {
  formatNote.textContent = 'WebM recording is not supported in this browser. The PNG still export remains available.';
}
if (reducedMotion.matches) {
  formatNote.textContent = 'Reduced motion is on, so the Aura starts paused. You can still record a gentle loop or save a PNG still.';
}

updateMotionButton();
render(performance.now());
window.requestAnimationFrame(animationFrame);

})(document.querySelector('[data-gf-tool]'));
