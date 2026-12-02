(function (root) {
const find = selector => root.querySelector(selector);
const canvas = find('[data-view]');
const ctx = canvas.getContext('2d');
const original = document.createElement('canvas');
const adjusted = document.createElement('canvas');
const originalCtx = original.getContext('2d', {willReadFrequently: true});
const adjustedCtx = adjusted.getContext('2d');
const sliders = [...root.querySelectorAll('[data-setting]')];
const recipe = find('[data-recipe]');
const split = find('[data-split]');
const status = find('[data-status]');
const save = find('[data-save]');
const presets = {
  detail: [15, 55, 12],
  grain: [70, 14, 0],
  flat: [12, 24, 26],
  neutral: [0, 0, 0]
};
const tips = {
  detail: 'Inspect a clear edge as you add sharpness. A bright outline around it means you have pushed too far.',
  grain: 'Look at a patch of smooth shadow. Reduce grain gradually so small surface details survive.',
  flat: 'Compare the lightest and darkest areas. Back off when neighboring tones begin to merge.',
  neutral: 'Start in a shadow, then compare one change at a time.',
  custom: 'Slide the divider over the same edge or texture to judge what your adjustment changed.'
};
let pixels = null;
let frame = 0;
let request = 0;
let exportName = 'earthrise';
let editing = false;

function draw() {
  if (!pixels) return;
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = Math.max(1, Math.round(rect.width * dpr));
  const height = Math.max(1, Math.round(rect.height * dpr));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const fit = Math.min(width / original.width, height / original.height);
  const w = original.width * fit;
  const h = original.height * fit;
  const x = (width - w) / 2;
  const y = (height - h) / 2;
  const fraction = Number(split.value) / 100;
  ctx.fillStyle = '#0b1010';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(original, x, y, w, h);
  ctx.save();
  ctx.beginPath();
  ctx.rect(width * fraction, 0, width * (1 - fraction), height);
  ctx.clip();
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(adjusted, x, y, w, h);
  ctx.restore();
  find('.dr-image').style.setProperty('--cut', split.value + '%');
}

function updatePixels() {
  frame = 0;
  if (!pixels) return;
  const [noise, sharp, contrast] = sliders.map(slider => Number(slider.value) / 100);
  const width = pixels.width;
  const height = pixels.height;
  const src = pixels.data;
  const output = adjustedCtx.createImageData(width, height);
  const dst = output.data;
  const stride = width * 4;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * stride + x * 4;
      const l = x ? i - 4 : i;
      const r = x + 1 < width ? i + 4 : i;
      const a = y ? i - stride : i;
      const b = y + 1 < height ? i + stride : i;
      for (let channel = 0; channel < 3; channel++) {
        const value = src[i + channel];
        const mean = (src[l + channel] + src[r + channel] + src[a + channel] + src[b + channel]) / 4;
        const detail = value - mean;
        const smooth = noise * Math.max(0, 1 - Math.abs(detail) / 28);
        const filtered = value + detail * (sharp * 1.6 - smooth);
        dst[i + channel] = (filtered - 128) * (1 + contrast) + 128;
      }
      dst[i + 3] = src[i + 3];
    }
  }
  adjustedCtx.putImageData(output, 0, 0);
  draw();
}

function requestEdit() {
  for (const slider of sliders) {
    find('[data-for="' + slider.dataset.setting + '"]').textContent = slider.value;
  }
  find('[data-tip]').textContent = tips[recipe.value];
  if (!frame) frame = requestAnimationFrame(updatePixels);
}

function chooseRecipe(key) {
  recipe.value = key;
  sliders.forEach((slider, i) => { slider.value = presets[key][i]; });
  requestEdit();
}

async function openImage(image, label, credit, sequence) {
  await image.decode();
  if (sequence !== request) return;
  const scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
  const w = Math.max(1, Math.round(image.naturalWidth * scale));
  const h = Math.max(1, Math.round(image.naturalHeight * scale));
  original.width = adjusted.width = w;
  original.height = adjusted.height = h;
  originalCtx.drawImage(image, 0, 0, w, h);
  pixels = originalCtx.getImageData(0, 0, w, h);
  find('[data-name]').textContent = label;
  find('[data-size]').textContent = w + ' × ' + h;
  find('[data-credit]').textContent = credit;
  exportName = label.replace(/\.[^.]+$/, '').replace(/[^\p{L}\p{N} _-]/gu, '').slice(0, 80) || 'photo';
  requestEdit();
}
find('[data-file]').addEventListener('change', async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';
  const sequence = ++request;
  const url = URL.createObjectURL(file);
  editing = true;
  save.disabled = true;
  status.textContent = 'Opening your image…';
  try {
    if (file.size > 36 * 1024 * 1024) throw new Error('large');
    const image = new Image();
    image.src = url;
    await openImage(image, file.name, 'Your local photograph', sequence);
    if (sequence === request) status.textContent = 'Working copy ready. Your image stays on this device.';
  } catch (error) {
    if (sequence === request) status.textContent = error.message === 'large'
      ? 'Choose an image under 36 MB. The current photo is still available.'
      : 'This image could not be opened. Try a JPEG, PNG or WebP file.';
  } finally {
    URL.revokeObjectURL(url);
    if (sequence === request) { editing = false; save.disabled = !pixels; }
  }
});
sliders.forEach(slider => slider.addEventListener('input', () => {
  recipe.value = 'custom';
  requestEdit();
}));
recipe.addEventListener('change', () => chooseRecipe(recipe.value));
split.addEventListener('input', draw);
if (typeof ResizeObserver === 'function') new ResizeObserver(draw).observe(canvas);
else window.addEventListener('resize', draw);
find('[data-reset]').addEventListener('click', () => chooseRecipe('neutral'));
save.addEventListener('click', () => {
  if (!pixels || editing) return;
  if (frame) { cancelAnimationFrame(frame); updatePixels(); }
  const filename = exportName + '-edited.png';
  adjusted.toBlob(blob => {
    if (!blob) { status.textContent = 'Export failed. Try again.'; return; }
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 15000);
    status.textContent = 'PNG ready · ' + filename;
  }, 'image/png');
});
save.disabled = true;
chooseRecipe('detail');
openImage(find('[data-sample]'), 'Earthrise', 'Earthrise, Apollo 8 · NASA / Bill Anders', request)
  .then(() => { if (!editing) save.disabled = !pixels; })
  .catch(() => { if (!request) status.textContent = 'Open a photo to begin.'; });

})(document.querySelector('[data-gf-tool]'));
