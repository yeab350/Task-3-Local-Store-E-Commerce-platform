const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

const PRODUCTS_PATH = path.join(__dirname, '../data/products.json');
const OUTPUT_DIR = path.join(__dirname, '../uploads/images');
const MAX_REDIRECTS = 5;

const colorPairs = [
  { bg: 'fef3c7', fg: '92400e' },
  { bg: 'e0f2fe', fg: '0c4a6e' },
  { bg: 'ede9fe', fg: '5b21b6' },
  { bg: 'fce7f3', fg: '9d174d' },
  { bg: 'dcfce7', fg: '166534' },
  { bg: 'fee2e2', fg: '991b1b' },
  { bg: 'e2e8f0', fg: '1e293b' },
  { bg: 'fef9c3', fg: '854d0e' }
];

const slugify = (str) =>
  str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .trim();

const colorForIndex = (index) => colorPairs[index % colorPairs.length];

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function downloadImage(url, destination, redirectCount = 0) {
  return new Promise((resolve, reject) => {
    const client = url.startsWith('https') ? https : http;
    const request = client.get(url, (res) => {
      if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        if (redirectCount >= MAX_REDIRECTS) {
          res.resume();
          reject(new Error(`Too many redirects for ${url}`));
          return;
        }
        const nextUrl = new URL(res.headers.location, url).toString();
        res.resume();
        downloadImage(nextUrl, destination, redirectCount + 1).then(resolve).catch(reject);
        return;
      }

      if (res.statusCode !== 200) {
        res.resume();
        reject(new Error(`Failed to download ${url}: status ${res.statusCode}`));
        return;
      }

      const fileStream = fs.createWriteStream(destination);
      res.pipe(fileStream);
      fileStream.on('finish', () => fileStream.close(resolve));
      fileStream.on('error', (err) => {
        fs.unlink(destination, () => reject(err));
      });
    });

    request.on('error', reject);
  });
}

async function main() {
  ensureDir(OUTPUT_DIR);
  const raw = fs.readFileSync(PRODUCTS_PATH, 'utf8');
  const products = JSON.parse(raw);

  for (let i = 0; i < products.length; i += 1) {
    const product = products[i];
    const slugBase = slugify(product.name) || `product-${i + 1}`;
    const filename = `${slugBase}-${String(i + 1).padStart(2, '0')}.png`;
    const outputPath = path.join(OUTPUT_DIR, filename);

    const { bg, fg } = colorForIndex(i);
    const trimmedName = product.name.replace(/\s+/g, ' ').trim();
    const textLabel = encodeURIComponent(trimmedName.slice(0, 18));
    const imageUrl = `https://dummyimage.com/600x400/${bg}/${fg}&text=${textLabel}`;

    try {
      if (!fs.existsSync(outputPath)) {
        console.log(`Downloading ${product.name} -> ${filename}`);
        await downloadImage(imageUrl, outputPath);
      } else {
        console.log(`Skipping ${product.name}, already exists.`);
      }
      product.image = `/uploads/images/${filename}`;
    } catch (err) {
      console.error(`Unable to save image for ${product.name}:`, err.message);
      product.image = product.image || `/uploads/images/${filename}`;
    }
  }

  fs.writeFileSync(PRODUCTS_PATH, JSON.stringify(products, null, 2));
  console.log('Updated products.json with local image paths.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
