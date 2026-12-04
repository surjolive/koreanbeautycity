import { writeFileSync } from "node:fs";

const size = 32;
const rowBytes = Math.ceil(size / 32) * 4;
const imageBytes = 40 + size * size * 4 + rowBytes * size;
const output = Buffer.alloc(22 + imageBytes);
const imageOffset = 22;

output.writeUInt16LE(1, 2);
output.writeUInt16LE(1, 4);
output[6] = size;
output[7] = size;
output.writeUInt16LE(1, 10);
output.writeUInt16LE(32, 12);
output.writeUInt32LE(imageBytes, 14);
output.writeUInt32LE(imageOffset, 18);

const dibOffset = imageOffset;
output.writeUInt32LE(40, dibOffset);
output.writeInt32LE(size, dibOffset + 4);
output.writeInt32LE(size * 2, dibOffset + 8);
output.writeUInt16LE(1, dibOffset + 12);
output.writeUInt16LE(32, dibOffset + 14);
output.writeUInt32LE(size * size * 4, dibOffset + 20);

function colorAt(x, y) {
  const cornerRadius = 6;
  const cornerX =
    x < cornerRadius
      ? cornerRadius - 1 - x
      : x >= size - cornerRadius
        ? x - (size - cornerRadius)
        : 0;
  const cornerY =
    y < cornerRadius
      ? cornerRadius - 1 - y
      : y >= size - cornerRadius
        ? y - (size - cornerRadius)
        : 0;
  const inCorner =
    (x < cornerRadius || x >= size - cornerRadius) &&
    (y < cornerRadius || y >= size - cornerRadius);
  if (
    inCorner &&
    cornerX * cornerX + cornerY * cornerY > cornerRadius * cornerRadius
  )
    return [0, 0, 0, 0];

  const triangle = y >= 5 && y < 19 && Math.abs(x - 16) <= (y - 5) * 0.58;
  const ellipse = (x - 16) ** 2 / 90 + (y - 19) ** 2 / 80 <= 1;
  if (triangle || ellipse) {
    if ((x - 16) ** 2 + (y - 20) ** 2 <= 5) return [132, 151, 130, 255];
    return [255, 248, 239, 255];
  }
  return [110, 113, 189, 255];
}

const pixelsOffset = dibOffset + 40;
for (let y = 0; y < size; y += 1) {
  for (let x = 0; x < size; x += 1) {
    const [red, green, blue, alpha] = colorAt(x, y);
    const pixelOffset = pixelsOffset + ((size - 1 - y) * size + x) * 4;
    output[pixelOffset] = blue;
    output[pixelOffset + 1] = green;
    output[pixelOffset + 2] = red;
    output[pixelOffset + 3] = alpha;
  }
}

writeFileSync("public/favicon.ico", output);
