(function (root) {
const stage = root.querySelector('#sticker-stage');
const sourceCanvas = root.querySelector('#sticker-source');
const sourceContext = sourceCanvas.getContext('2d');
const outputCanvas = root.querySelector('#sticker-output');
const outputContext = outputCanvas.getContext('2d');
const cropButton = root.querySelector('#sticker-crop');
const fileInput = root.querySelector('#sticker-file');
const timelineWrap = root.querySelector('#sticker-timeline-wrap');
const timeline = root.querySelector('#sticker-timeline');
const timeOutput = root.querySelector('#sticker-time');
const durationLabel = root.querySelector('#sticker-duration');
const timeLabel = root.querySelector('#sticker-time-label');
const stageHint = root.querySelector('#sticker-stage-hint');
const status = root.querySelector('#sticker-status');
const demoButton = root.querySelector('#sticker-reset');
const maxImageBytes = 40 * 1024 * 1024;
const maxVideoBytes = 120 * 1024 * 1024;

let media = createSampleArt();
let mediaWidth = media.width;
let mediaHeight = media.height;
let crop = { x: 0, y: 0, size: 0 };
let fitted = { x: 0, y: 0, width: 0, height: 0, scale: 1 };
let mediaUrl = '';
let mediaKind = 'image';
let mediaName = 'Sunday sidekick / sample art';
let mediaLoadToken = 0;
let dragging = false;
let dragOffset = { x: 0, y: 0 };
let videoSeekToken = 0;

function createSampleArt() {
  const artCanvas = document.createElement('canvas');
  artCanvas.width = 960;
  artCanvas.height = 660;
  const art = artCanvas.getContext('2d');

  const background = art.createLinearGradient(0, 0, 960, 660);
  background.addColorStop(0, '#b5e9d8');
  background.addColorStop(0.5, '#f2e7c8');
  background.addColorStop(1, '#f7b297');
  art.fillStyle = background;
  art.fillRect(0, 0, 960, 660);

  art.fillStyle = '#fff7df';
  art.beginPath();
  art.ellipse(470, 335, 224, 224, -0.12, 0, Math.PI * 2);
  art.fill();
  art.strokeStyle = '#fff8e5aa';
  art.lineWidth = 2;
  for (let index = 0; index < 18; index += 1) {
    art.beginPath();
    art.arc(460, 330, 248 + index * 11, -2.3 + index * 0.03, 0.75 + index * 0.02);
    art.stroke();
  }

  art.save();
  art.translate(476, 337);
  art.rotate(-0.055);
  art.fillStyle = '#17383a';
  art.beginPath();
  art.moveTo(-147, 4);
  art.bezierCurveTo(-166, -112, -86, -172, 0, -155);
  art.bezierCurveTo(94, -182, 168, -106, 147, 15);
  art.lineTo(128, 89);
  art.bezierCurveTo(97, 151, -92, 157, -128, 87);
  art.closePath();
  art.fill();

  const face = art.createLinearGradient(-70, -88, 94, 112);
  face.addColorStop(0, '#ffcb88');
  face.addColorStop(1, '#f28e74');
  art.fillStyle = face;
  art.beginPath();
  art.ellipse(0, 7, 102, 118, 0, 0, Math.PI * 2);
  art.fill();

  art.fillStyle = '#17383a';
  art.beginPath();
  art.ellipse(-37, 7, 9, 14, 0, 0, Math.PI * 2);
  art.ellipse(38, 7, 9, 14, 0, 0, Math.PI * 2);
  art.fill();
  art.strokeStyle = '#a34643';
  art.lineWidth = 6;
  art.lineCap = 'round';
  art.beginPath();
  art.moveTo(-27, 59);
  art.quadraticCurveTo(0, 84, 31, 56);
  art.stroke();

  art.fillStyle = '#f6b9a0';
  art.beginPath();
  art.ellipse(-74, 44, 20, 10, -0.1, 0, Math.PI * 2);
  art.ellipse(74, 44, 20, 10, 0.1, 0, Math.PI * 2);
  art.fill();

  art.fillStyle = '#f4cf67';
  art.beginPath();
  art.arc(0, -125, 24, Math.PI, 0);
  art.lineTo(25, -96);
  art.lineTo(-25, -96);
  art.closePath();
  art.fill();
  art.restore();

  const stars = [[177, 166, 12], [746, 172, 9], [725, 482, 14], [184, 488, 8], [607, 100, 7]];
  for (const [x, y, radius] of stars) {
    art.fillStyle = '#267a6a';
    art.save();
    art.translate(x, y);
    art.rotate(Math.PI / 4);
    art.fillRect(-radius, -radius, radius * 2, radius * 2);
    art.restore();
  }

  art.fillStyle = '#17383a';
  art.font = '700 24px ui-monospace, SFMono-Regular, Menlo, monospace';
  art.letterSpacing = '4px';
  art.fillText('SUNDAY SIDEKICK', 54, 592);
  art.font = '500 18px ui-monospace, SFMono-Regular, Menlo, monospace';
  art.letterSpacing = '2px';
  art.fillText('NO BAD DAYS CLUB  ✳  VOL. 01', 54, 626);
  return artCanvas;
}

function setStatus(message) {
  status.textContent = message;
}

function formatTime(seconds) {
  const value = Math.max(0, Math.floor(seconds || 0));
  return `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`;
}

function updateFittedRect() {
  const scale = Math.min(sourceCanvas.width / mediaWidth, sourceCanvas.height / mediaHeight);
  fitted.width = mediaWidth * scale;
  fitted.height = mediaHeight * scale;
  fitted.x = (sourceCanvas.width - fitted.width) / 2;
  fitted.y = (sourceCanvas.height - fitted.height) / 2;
  fitted.scale = scale;
  if (!crop.size) {
    crop.size = Math.min(fitted.width, fitted.height) * 0.68;
    crop.x = fitted.x + (fitted.width - crop.size) / 2;
    crop.y = fitted.y + (fitted.height - crop.size) / 2;
  } else {
    crop.size = Math.min(crop.size, fitted.width, fitted.height);
    crop.x = Math.max(fitted.x, Math.min(crop.x, fitted.x + fitted.width - crop.size));
    crop.y = Math.max(fitted.y, Math.min(crop.y, fitted.y + fitted.height - crop.size));
  }
  positionCrop();
}

function drawSource() {
  sourceContext.clearRect(0, 0, sourceCanvas.width, sourceCanvas.height);
  sourceContext.fillStyle = '#e7e5db';
  sourceContext.fillRect(0, 0, sourceCanvas.width, sourceCanvas.height);
  sourceContext.fillStyle = '#dad9ce';
  sourceContext.fillRect(fitted.x, fitted.y, fitted.width, fitted.height);
  try {
    sourceContext.drawImage(media, fitted.x, fitted.y, fitted.width, fitted.height);
  } catch {
    // A video can briefly be between decoded frames while its seek is pending.
  }
  updateOutput();
}

function positionCrop() {
  cropButton.style.left = `${(crop.x / sourceCanvas.width) * 100}%`;
  cropButton.style.top = `${(crop.y / sourceCanvas.height) * 100}%`;
  cropButton.style.width = `${(crop.size / sourceCanvas.width) * 100}%`;
  cropButton.style.height = `${(crop.size / sourceCanvas.height) * 100}%`;
}

function updateOutput() {
  if (!fitted.scale || !crop.size) return;
  const sourceX = (crop.x - fitted.x) / fitted.scale;
  const sourceY = (crop.y - fitted.y) / fitted.scale;
  const sourceSize = crop.size / fitted.scale;
  outputContext.clearRect(0, 0, outputCanvas.width, outputCanvas.height);
  try {
    outputContext.drawImage(media, sourceX, sourceY, sourceSize, sourceSize, 0, 0, outputCanvas.width, outputCanvas.height);
  } catch {
    outputContext.fillStyle = '#f5eee1';
    outputContext.fillRect(0, 0, outputCanvas.width, outputCanvas.height);
  }
}

function updateCropFromPointer(event) {
  const bounds = sourceCanvas.getBoundingClientRect();
  const scaleX = sourceCanvas.width / bounds.width;
  const scaleY = sourceCanvas.height / bounds.height;
  const pointerX = (event.clientX - bounds.left) * scaleX;
  const pointerY = (event.clientY - bounds.top) * scaleY;
  crop.x = Math.max(fitted.x, Math.min(pointerX - dragOffset.x, fitted.x + fitted.width - crop.size));
  crop.y = Math.max(fitted.y, Math.min(pointerY - dragOffset.y, fitted.y + fitted.height - crop.size));
  positionCrop();
  updateOutput();
}

function drawOutputAtCurrentFrame() {
  if (mediaKind === 'video' && media.readyState < 2) return;
  drawSource();
}

function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1200);
}

function exportSticker(format) {
  updateOutput();
  const mime = format === 'webp' ? 'image/webp' : 'image/png';
  outputCanvas.toBlob(blob => {
    if (!blob) {
      if (format === 'webp') {
        setStatus('WebP export is unavailable here. Use the PNG button to save this sticker.');
      } else {
        setStatus('PNG export was unavailable. Try a smaller source file or another browser.');
      }
      return;
    }
    const actualFormat = blob.type === 'image/webp' ? 'webp' : 'png';
    saveBlob(blob, `frame-cut-512.${actualFormat}`);
    setStatus(`${actualFormat.toUpperCase()} square still saved at 512 × 512. The media stayed on your device.`);
  }, mime, 0.94);
}

function releaseMedia() {
  mediaLoadToken += 1;
  if (mediaKind === 'video' && media.pause) media.pause();
  if (mediaUrl) URL.revokeObjectURL(mediaUrl);
  mediaUrl = '';
}

function useImage(file) {
  if (file.size > maxImageBytes) {
    setStatus('Images must be 40 MB or smaller. Choose a smaller local photo.');
    fileInput.value = '';
    return;
  }
  releaseMedia();
  const loadToken = mediaLoadToken;
  const url = URL.createObjectURL(file);
  mediaUrl = url;
  const image = new Image();
  image.onload = () => {
    if (loadToken !== mediaLoadToken) return;
    media = image;
    mediaWidth = image.naturalWidth;
    mediaHeight = image.naturalHeight;
    mediaUrl = url;
    mediaKind = 'image';
    mediaName = file.name;
    timelineWrap.hidden = true;
    timeLabel.textContent = 'PHOTO · STILL';
    stageHint.textContent = 'PHOTO OPENED LOCALLY';
    updateFittedRect();
    drawSource();
    setStatus(`Photo ready: ${file.name}. Drag the square to choose your crop.`);
  };
  image.onerror = () => {
    URL.revokeObjectURL(url);
    if (mediaUrl === url) mediaUrl = '';
    setStatus('This image could not be opened by the browser. Try JPG, PNG, or WebP.');
  };
  image.src = url;
}

function useVideo(file) {
  if (file.size > maxVideoBytes) {
    setStatus('Videos must be 120 MB or smaller. Choose a shorter or smaller local clip.');
    fileInput.value = '';
    return;
  }
  releaseMedia();
  const loadToken = mediaLoadToken;
  const url = URL.createObjectURL(file);
  mediaUrl = url;
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'metadata';
  let setupFinished = false;
  let durationProbeTimeout = 0;

  const failVideoLoad = message => {
    if (loadToken !== mediaLoadToken || setupFinished) return;
    setupFinished = true;
    window.clearTimeout(durationProbeTimeout);
    URL.revokeObjectURL(url);
    if (mediaUrl === url) mediaUrl = '';
    setStatus(message);
  };

  const finishVideoLoad = () => {
    if (loadToken !== mediaLoadToken || setupFinished) return;
    if (!Number.isFinite(video.duration) || video.duration <= 0 || video.videoWidth === 0) {
      failVideoLoad('This video duration could not be read here. Try an MP4 or a WebM file with a duration index.');
      return;
    }
    setupFinished = true;
    window.clearTimeout(durationProbeTimeout);
    media = video;
    mediaWidth = video.videoWidth;
    mediaHeight = video.videoHeight;
    mediaUrl = url;
    mediaKind = 'video';
    mediaName = file.name;
    timeline.max = String(Math.max(0.1, video.duration));
    timeline.value = '0';
    timeOutput.value = '00:00';
    timeOutput.textContent = '00:00';
    durationLabel.textContent = formatTime(video.duration);
    timeLabel.textContent = `VIDEO · ${formatTime(video.duration)}`;
    timelineWrap.hidden = false;
    stageHint.textContent = 'VIDEO FRAME · LOCAL ONLY';
    updateFittedRect();
    drawSource();
    setStatus(`Video ready: ${file.name}. Scrub to a frame, then drag the square crop.`);
  };

  video.addEventListener('loadedmetadata', () => {
    if (loadToken !== mediaLoadToken) return;
    if (video.videoWidth === 0) {
      failVideoLoad('This video has no readable dimensions in this browser. Try a browser-friendly MP4 or WebM clip.');
      return;
    }

    if (Number.isFinite(video.duration) && video.duration > 0) {
      finishVideoLoad();
      return;
    }

    // Some MediaRecorder WebM files omit a duration index. Seeking near the
    // end lets Chromium discover the segment length before we build the slider.
    video.addEventListener('seeked', () => {
      if (loadToken !== mediaLoadToken) return;
      if (!Number.isFinite(video.duration) || video.duration <= 0) {
        failVideoLoad('This video duration could not be read here. Try an MP4 or a WebM file with a duration index.');
        return;
      }
      video.addEventListener('seeked', finishVideoLoad, { once: true });
      try {
        video.currentTime = 0;
      } catch {
        finishVideoLoad();
      }
    }, { once: true });
    durationProbeTimeout = window.setTimeout(() => {
      failVideoLoad('This video duration could not be read here. Try an MP4 or a WebM file with a duration index.');
    }, 6000);
    try {
      video.currentTime = 1000000;
    } catch {
      failVideoLoad('This video duration could not be read here. Try an MP4 or a WebM file with a duration index.');
    }
  }, { once: true });
  video.addEventListener('error', () => {
    failVideoLoad('This video codec could not be decoded here. Try a browser-friendly MP4 or WebM clip.');
  }, { once: true });
  video.addEventListener('loadeddata', () => {
    if (media === video) drawSource();
  }, { once: true });
  video.src = url;
  video.load();
}

fileInput.addEventListener('change', () => {
  const file = fileInput.files?.[0];
  if (!file) return;
  if (file.type.startsWith('image/')) useImage(file);
  else if (file.type.startsWith('video/')) useVideo(file);
  else setStatus('Choose an image or video file supported by this browser.');
});

timeline.addEventListener('input', () => {
  if (mediaKind !== 'video') return;
  const seconds = Number(timeline.value);
  timeOutput.value = formatTime(seconds);
  timeOutput.textContent = formatTime(seconds);
  videoSeekToken += 1;
  const token = videoSeekToken;
  media.addEventListener('seeked', () => {
    if (token === videoSeekToken) {
      drawOutputAtCurrentFrame();
      timeLabel.textContent = `FRAME · ${formatTime(media.currentTime)}`;
    }
  }, { once: true });
  try {
    media.currentTime = seconds;
  } catch {
    setStatus('The browser could not seek to this frame. Try a different local video.');
  }
});

cropButton.addEventListener('pointerdown', event => {
  dragging = true;
  const bounds = sourceCanvas.getBoundingClientRect();
  dragOffset.x = (event.clientX - bounds.left) * sourceCanvas.width / bounds.width - crop.x;
  dragOffset.y = (event.clientY - bounds.top) * sourceCanvas.height / bounds.height - crop.y;
  cropButton.setPointerCapture(event.pointerId);
  event.preventDefault();
});

cropButton.addEventListener('pointermove', event => {
  if (!dragging) return;
  updateCropFromPointer(event);
});

function finishDrag() { dragging = false; }
cropButton.addEventListener('pointerup', finishDrag);
cropButton.addEventListener('pointercancel', finishDrag);

cropButton.addEventListener('keydown', event => {
  const step = event.shiftKey ? 16 : 4;
  const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
  const move = moves[event.key];
  if (!move) return;
  crop.x = Math.max(fitted.x, Math.min(crop.x + move[0], fitted.x + fitted.width - crop.size));
  crop.y = Math.max(fitted.y, Math.min(crop.y + move[1], fitted.y + fitted.height - crop.size));
  positionCrop();
  updateOutput();
  event.preventDefault();
});

root.querySelector('#sticker-export').addEventListener('click', () => exportSticker('webp'));
root.querySelector('#sticker-export-png').addEventListener('click', () => exportSticker('png'));

demoButton.addEventListener('click', () => {
  releaseMedia();
  media = createSampleArt();
  mediaWidth = media.width;
  mediaHeight = media.height;
  mediaKind = 'image';
  mediaName = 'Sunday sidekick / sample art';
  crop.size = 0;
  fileInput.value = '';
  timelineWrap.hidden = true;
  timeLabel.textContent = 'DEMO FRAME · 00:00';
  stageHint.textContent = 'YOUR MEDIA STAYS ON THIS DEVICE';
  updateFittedRect();
  drawSource();
  setStatus('Sample artwork restored. Choose a local photo or video to make your sticker.');
});

updateFittedRect();
drawSource();

})(document.querySelector('[data-gf-tool]'));
