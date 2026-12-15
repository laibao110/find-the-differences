// Painting one picture of a scene as inline SVG, and the markers
// that ring every difference the player has already found.

export function pictureSvg(scene, changed) {
  const parts = [
    `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">`,
    `<defs><linearGradient id="sky-${changed ? "r" : "l"}" x1="0" y1="0" x2="0" y2="1">`,
    `<stop offset="0" stop-color="${scene.sky[0]}"/>`,
    `<stop offset="1" stop-color="${scene.sky[1]}"/>`,
    `</linearGradient></defs>`,
    `<rect width="100" height="100" fill="url(#sky-${changed ? "r" : "l"})"/>`,
    `<ellipse cx="22" cy="78" rx="42" ry="20" fill="${scene.hill}"/>`,
    `<ellipse cx="82" cy="80" rx="40" ry="19" fill="${scene.hill}" opacity="0.75"/>`,
    `<rect y="72" width="100" height="28" fill="${scene.ground}"/>`,
  ];
  scene.items.forEach((item, index) => {
    let [picture, x, y, size] = item;
    if (changed) {
      const diff = scene.diffs.find((d) => d.item === index);
      if (diff) {
        if (diff.picture !== undefined) picture = diff.picture;
        if (diff.size !== undefined) size = diff.size;
        if (diff.move) { x += diff.move[0]; y += diff.move[1]; }
      }
    }
    if (picture) {
      parts.push(
        `<text x="${x}" y="${y}" font-size="${size / 1.7}" ` +
        `text-anchor="middle" dominant-baseline="middle">${picture}</text>`,
      );
    }
  });
  parts.push("</svg>");
  return parts.join("");
}

export function ringMarker(scene, diff, className = "ring") {
  const [, x, y] = scene.items[diff.item];
  const ring = document.createElement("div");
  ring.className = className;
  ring.style.left = `${x}%`;
  ring.style.top = `${y}%`;
  return ring;
}

export function missMarker(x, y) {
  const miss = document.createElement("div");
  miss.className = "miss";
  miss.textContent = "✕";
  miss.style.left = `${x}%`;
  miss.style.top = `${y}%`;
  setTimeout(() => miss.remove(), 750);
  return miss;
}

export function remainingDots(total, foundCount) {
  let dots = "";
  for (let i = 0; i < total; i++) {
    dots += `<span class="dot${i < foundCount ? " done" : ""}"></span>`;
  }
  return dots;
}
