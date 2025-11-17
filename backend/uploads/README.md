# Local Product Images

Place JPEG or PNG assets inside the `images/` directory. Filenames should match the entries in `data/products.json` (e.g., `whole-milk-1l-01.png`).

## Deployment checklist
1. Copy this entire `uploads/` folder to every environment where the backend runs (or sync it to object storage/CDN and keep the same `/uploads/...` paths).
2. When updating `products.json`, add or remove matching image files in `images/` before running any seed scripts.
3. Restart the backend so Express can serve new assets via `/uploads/*`.
4. If you use CI/CD, ensure the pipeline doesn’t clean this directory—treat it like a static asset bundle.
