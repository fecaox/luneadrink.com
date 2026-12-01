const radians = Math.PI / 180;
const width = 400;
const radius = width * .475;

export function projectPoint(longitude, latitude, centerLongitude, centerLatitude) {
  const angle = (longitude - centerLongitude) * radians;
  const lat = latitude * radians;
  const center = centerLatitude * radians;
  const x = Math.cos(lat) * Math.sin(angle);
  const y = Math.cos(center) * Math.sin(lat) - Math.sin(center) * Math.cos(lat) * Math.cos(angle);
  const z = Math.sin(center) * Math.sin(lat) + Math.cos(center) * Math.cos(lat) * Math.cos(angle);
  return { x, y, front: z > .18 };
}

export function mountGlobe(container, places, onSelect) {
  const canvas = container.querySelector('canvas');
  const pin = container.querySelector('.globe-pin');
  const caption = container.querySelector('#globe-caption');
  const context = canvas.getContext('2d');
  if (!context) container.classList.add('globe-no-canvas');

  let place = places[0];
  let longitude = place.longitude - 16;
  let latitude = place.latitude - 13;
  let frame = 0;
  let pointer;
  let texture;
  const buffer = context?.createImageData(width, width);
  const surface = [];
  if (buffer) {
    for (let row = 0; row < width; row++) {
      const y = (width / 2 - row - .5) / radius;
      for (let column = 0; column < width; column++) {
        const x = (column + .5 - width / 2) / radius;
        const edge = 1 - x * x - y * y;
        if (edge <= 0) continue;
        const z = Math.sqrt(edge);
        surface.push({
          index: (row * width + column) * 4, x, y, z,
          light: .31 + .76 * Math.max(0, -.38 * x + .34 * y + .84 * z),
          rim: (1 - z) ** 3,
          opacity: Math.min(1, edge * radius / 2)
        });
      }
    }
  }

  function draw() {
    frame = 0;
    const point = projectPoint(place.longitude, place.latitude, longitude, latitude);
    pin.hidden = !point.front;
    pin.style.left = `${50 + point.x * 47.5}%`;
    pin.style.top = `${50 - point.y * 47.5}%`;
    if (!texture) return;

    const sin = Math.sin(latitude * radians);
    const cos = Math.cos(latitude * radians);
    const offset = longitude / 360 + .5;
    const { data: pixels } = buffer;
    const { data: colors, width: columns, height: rows } = texture;
    for (const { index, x, y, z, light, rim, opacity } of surface) {
      const lng = Math.atan2(x, z * cos - y * sin) / (Math.PI * 2) + offset;
      const lat = Math.asin(Math.max(-1, Math.min(1, y * cos + z * sin)));
      const sourceX = Math.floor((lng - Math.floor(lng)) * columns);
      const sourceY = Math.min(rows - 1, Math.floor((.5 - lat / Math.PI) * rows));
      const source = (sourceY * columns + sourceX) * 4;
      pixels[index] = (colors[source] * .92 + 13) * light + rim * 15;
      pixels[index + 1] = (colors[source + 1] * .99 + 24) * light + rim * 50;
      pixels[index + 2] = (colors[source + 2] * 1.06 + 43) * light + rim * 76;
      pixels[index + 3] = 255 * opacity;
    }
    context.putImageData(buffer, 0, 0);
  }

  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function rotate(dx, dy) {
    longitude = (longitude + dx + 360) % 360;
    latitude = Math.max(-82, Math.min(82, latitude + dy));
    requestDraw();
  }

  function select(id) {
    place = places.find(location => location.id === id) || places[0];
    longitude = place.longitude - 16;
    latitude = place.latitude - 13;
    pin.textContent = place.name;
    pin.setAttribute('aria-label', `Voir les événements à ${place.name}`);
    caption.textContent = place.note;
    container.querySelectorAll('[data-atlas-place]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.atlasPlace === place.id));
    });
    requestDraw();
  }

  container.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.atlasPlace) select(button.dataset.atlasPlace);
    if (button.hasAttribute('data-atlas-reset')) select(places[0].id);
    if (button.dataset.atlasRotate) rotate(Number(button.dataset.atlasRotate), 0);
    if (button.hasAttribute('data-atlas-open')) onSelect(place.name);
  });

  canvas.addEventListener('keydown', event => {
    const shifts = { ArrowLeft: [-13, 0], ArrowRight: [13, 0], ArrowUp: [0, 11], ArrowDown: [0, -11] };
    if (!Object.hasOwn(shifts, event.key)) return;
    event.preventDefault();
    rotate(...shifts[event.key]);
  });
  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
    canvas.setPointerCapture(pointer.id);
  });
  canvas.addEventListener('pointermove', event => {
    if (event.pointerId !== pointer?.id) return;
    const sensitivity = 144 / canvas.clientWidth;
    rotate((pointer.x - event.clientX) * sensitivity, (event.clientY - pointer.y) * sensitivity);
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  });
  canvas.addEventListener('lostpointercapture', () => { pointer = undefined; });

  if (context) {
    const image = new Image();
    image.onload = () => {
      if (!container.isConnected) return;
      const source = document.createElement('canvas');
      source.width = image.naturalWidth;
      source.height = image.naturalHeight;
      const sourceContext = source.getContext('2d', { willReadFrequently: true });
      sourceContext.drawImage(image, 0, 0);
      texture = sourceContext.getImageData(0, 0, source.width, source.height);
      canvas.classList.add('has-texture');
      requestDraw();
    };
    image.src = new URL('./images/terre.webp', import.meta.url).href;
  }

  select(places[0].id);
}
