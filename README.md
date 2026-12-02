# 德国科隆大教堂（Kölner Dom）· 1:1 纯净教堂仿 UE5 影视级实时 3D 成品

本目录为**精简纯净的可运行成品目录**，已与所有制作源码、200 万面原始工程、历史预览图及已移除的外部城市资产彻底分离。

## 快速启动
- **双击启动**：运行根目录下的 `启动3D科隆大教堂网页.bat`，自动在浏览器打开 `http://127.0.0.1:4173`（支持同局域网访问）。
- **开发模式 / 重新构建**：
  ```powershell
  cd web
  npm run build
  npx vite preview --host 127.0.0.1 --port 4173
  ```

## 目录结构（仅含线上成品）
- `启动3D科隆大教堂网页.bat` — 一键本地预览启动器
- `web/dist/` — 可直接部署或离线托管的独立生产成品包（仅含 238 个教堂本体 3D 资产，零冗余文件）
- `web/src/`、`web/index.html`、`web/public/` — 前端 Three.js 仿 UE5 实时渲染源码与成品 GLB 资产

## GitHub 仓库
https://github.com/Wenquxing884/cologne-cathedral

入库内容：`README.md`、启动器、`web/index.html`、`web/package*.json`、`web/vite.config.js`、`web/src/`、`web/public/draco/`、`web/dist/`（完整成品，247 个文件 / 270 MB）。

**未入库**：`web/node_modules/`（依赖，`npm install` 可还原）与 `web/public/models/`（269 MB，与 `web/dist/models/` 逐字节重复）。要重新构建时先把成品模型拷回源码目录：

```powershell
robocopy web\dist\models web\public\models /E
cd web
npm install
npm run build
```

> `web/dist/models/exterior.glb`（89.3 MB）和 `interior.glb`（54.3 MB）超过 GitHub 建议的 50 MB 单文件上限，但仍低于 100 MB 硬限制，可以正常推送。以后再改模型建议改用 Git LFS。

## 已分离的归档目录（同级目录）
位于 `../cologne-cathedral-archive/`（需要二次编辑、重导 Blender 或将来迁移官方 UE5 时随时可用）：
- `blender_scripts/` — 全部 Blender Python 建模、烘焙与部署脚本
- `raw_assets_and_blends/` — `cologne_cathedral_full.blend` 主工程、105 尊 200 万面原始精模（`raw.glb` / `.blend`）、6 块 32-bit `raw.exr` 浮雕源图、原始贴图与历史预览图
- `unused_web_models/` — 已停用的外部城市模型 `cityscape.glb` 及多余 LOD 副本
- `docs_legacy/` — 历史制作清单与过程文档
