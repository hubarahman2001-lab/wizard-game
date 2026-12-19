# AI wizard: how he was made

© 2026 Huba Rahman. All rights reserved. Do not copy, reuse or sell.

## 1. Picture: Qwen-Image (19 Dec 2026)
- Space `mcp-tools/Qwen-Image`, model `Qwen/Qwen-Image` (licence Apache-2.0, commercial use allowed). Run through the Hugging Face connector on Huba's free account.
- Settings: aspect 1:1 (1328 x 1328), 16 steps, guidance 4, seed **923059211**.
- Prompt: Front view, full-body 3D render of a cute stylized chibi old wizard game character standing in a perfect T-pose: both arms held straight out horizontally to the sides at shoulder height, palms facing down, fingers together, legs straight and slightly apart, feet pointing forward. Big round head, short stubby body, short legs, toy-like proportions. Kind old face with rosy cheeks, bushy white eyebrows, long fluffy silver-white beard reaching his belt, white moustache, silver hair. Tall pointed deep indigo wizard hat with a gold band and small gold stars. Knee-length deep indigo robe with fitted sleeves and gold trim at the collar, cuffs and hem, gold belt with a star buckle, indigo trousers, brown leather boots. Dark navy cape behind his shoulders dotted with tiny gold stars. Empty hands, no staff, no props. Symmetrical, centered, whole body visible with space around it, plain light grey background, soft even studio lighting, smooth matte clay-like materials, clean game asset reference.
- Negative prompt: text, watermark, logo, blurry, low resolution, staff, wand, props, extra limbs, extra fingers, cropped, cut off, side view, back view, dramatic lighting, floor shadow, busy background, scenery, frame, bell sleeves
- File: `wizard-qwen-image.webp`

## 2. Background removed: TRELLIS preprocessing
- Space `trellis-community/TRELLIS`, `/preprocess_image` (rembg u2net, CPU, no GPU time). File: `wizard-trellis-input.png` (518 x 518, black background).

## 3. 3D model: TRELLIS.2 (to do, 20 Dec 2026)
- Space `prithivMLmods/TRELLIS.2-Text-to-3D`, tool `generate_3d`, model `microsoft/TRELLIS.2-4B` (licence MIT). Planned settings: seed 1, resolution 1024, decimation_target 50000, texture_size 1024.
- Why not TRELLIS 1: the `trellis-community/TRELLIS` Space's MCP endpoint returns HTTP 500 even on `initialize` (checked 19 Dec), so it can't be run through the connector.
- Licence note: the TRELLIS code and weights are MIT, but its texture baking uses NVIDIA nvdiffrast (NVIDIA source code licence, non-commercial). Check this before selling a game that ships the model.

## 4. Fitted to the Mage's skeleton
- `claude-shared/scripts/fit-to-skeleton/fit_to_skeleton.py` (aligns the model, moves the KayKit joints onto its arms, legs and neck, copies skin weights from the Mage, keeps the Mage's 7 moves).
