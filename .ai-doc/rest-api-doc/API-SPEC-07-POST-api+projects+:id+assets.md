# API-SPEC-07: `POST /api/projects/:id/assets`

- **Klasifikasi**: `Entity`
- **Source File (Target)**: `src/routes/api/projects/[id]/assets/+server.js`
- **Deskripsi**: Menerima snapshot PNG base64 dari Three.js Studio, menyimpannya ke `./storage/assets/<assetId>.png`, dan mencatat metadata ke tabel `assets`.

## Request Body
```json
{
  "kind": "threejs_snapshot",
  "dataUrl": "data:image/png;base64,...",
  "threeConfig": {
    "shape": "torusKnot",
    "color": "#c83e2b",
    "materialMode": "standard"
  }
}
```

## Response (`201 Created`)
```json
{
  "asset": {
    "id": "ast_xyz",
    "url": "/api/assets/ast_xyz.png",
    "kind": "threejs_snapshot"
  }
}
```
