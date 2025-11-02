# MCPE Morph Addon - Developer Guide

This addon lets players use a clock to open a menu and morph into proxy entities that look and behave like vanilla mobs, while the player rides them invisibly and gains mob-like abilities.

Note: Bedrock has limitations; we use controllable proxy entities with vanilla visuals and script-driven abilities.

## Structure
- `mcpe/rp`: Resource Pack (entity visuals for proxies)
- `mcpe/bp`: Behavior Pack (entities + server script)
- `mcpe/bp/scripts/main.js`: Menu + morph logic

## Add a New Morph
1) Resource entity
- Create `mcpe/rp/entity/morph_<mob>.entity.json`
- Set `description.identifier` to `morph:<mob>`
- Point to vanilla geometry and texture (e.g., creeper: `geometry.creeper`, `textures/entity/creeper/creeper`)

2) Behavior entity
- Create `mcpe/bp/entities/morph_<mob>.json`
- Use `description.identifier` matching the resource entity
- Include components:
  - `minecraft:rideable` with one seat
  - `minecraft:input_ground_controlled`
  - movement/health/collision similar to the mob
  - disable AI behaviors that fight player control

3) Register in script
- Edit `mcpe/bp/scripts/main.js`
- Add an entry in `MOB_DEFS` with identifier and optional ability hook name
- Add a button in `MENU_ITEMS`

4) Ability hook (optional)
- Extend `applyMobAbility(player, kind)` to implement logic (effects, cooldowns, teleports)

5) Rebuild
```bash
npm run build:addon
```
Then import `public/downloads/MorphAddon.mcaddon` into Minecraft.

## Known limitations
- Exact vanilla animations/AI are approximated. Proxy entities use vanilla visuals; movement is player-controlled via riding.
- Some mobs (flying/complex AI) may need tailored movement and abilities to feel right.
- Riding APIs can vary by game version; ensure Script API is enabled in your world.
