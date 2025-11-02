import { world, system } from "@minecraft/server";
import { ActionFormData } from "@minecraft/server-ui";

const MOB_DEFS = {
  creeper: { id: "morph:creeper", ability: "creeper" },
  bee: { id: "morph:bee", ability: "bee" },
  enderman: { id: "morph:enderman", ability: "enderman" },
  spider: { id: "morph:spider", ability: "spider" },
};

const MENU_ITEMS = [
  { key: "creeper", label: "Creeper" },
  { key: "bee", label: "Bee" },
  { key: "enderman", label: "Enderman" },
  { key: "spider", label: "Spider" },
  { key: "none", label: "Revert" },
];

function getPlayerState(p) {
  const id = p.getDynamicProperty("morph:id");
  const eid = p.getDynamicProperty("morph:eid");
  return { id, eid };
}

function setPlayerState(p, st) {
  if (st.id === undefined) p.setDynamicProperty("morph:id", undefined);
  else p.setDynamicProperty("morph:id", st.id);
  if (st.eid === undefined) p.setDynamicProperty("morph:eid", undefined);
  else p.setDynamicProperty("morph:eid", st.eid);
}

function clearMorph(player) {
  const st = getPlayerState(player);
  try {
    player.removeEffect("invisibility");
  } catch {}
  if (st.eid) {
    for (const dim of [world.overworld, world.nether, world.theEnd]) {
      try {
        const e = dim?.getEntity(st.eid);
        if (e) e.remove();
      } catch {}
    }
  }
  setPlayerState(player, { id: undefined, eid: undefined });
}

function mountPlayerOn(entity, player) {
  // Try built-in riding; API name varies across versions, so be defensive.
  try {
    if (player.startRiding) player.startRiding(entity);
    else if (entity.addRider) entity.addRider(player);
  } catch {}
}

function applyMobAbility(player, kind) {
  // Basic ability hooks; keep light to avoid incompatibility.
  try {
    if (kind === "creeper") {
      // Sneak to explode (small blast) with cooldown
      if (!player.getDynamicProperty("morph:cd_explode")) {
        player.setDynamicProperty("morph:cd_explode", 0);
      }
      system.runInterval(() => {
        const cd = Number(player.getDynamicProperty("morph:cd_explode")) || 0;
        if (cd > 0) {
          player.setDynamicProperty("morph:cd_explode", cd - 1);
          return;
        }
        if (player.isSneaking) {
          const dim = player.dimension;
          dim.createExplosion(player.location, 2.5, { causesFire: false, breaksBlocks: false });
          player.setDynamicProperty("morph:cd_explode", 100);
        }
      }, 5);
    } else if (kind === "bee") {
      // Light hover: give slow_falling and jump boost periodically
      system.runInterval(() => {
        try { player.addEffect("slow_falling", 40, { amplifier: 1, showParticles: false }); } catch {}
        try { player.addEffect("jump_boost", 40, { amplifier: 1, showParticles: false }); } catch {}
      }, 20);
    } else if (kind === "enderman") {
      // Sneak + use to short-teleport forward
      system.runInterval(() => {
        const v = player.getViewDirection();
        if (player.isSneaking) {
          try {
            player.teleport({ x: player.location.x + v.x * 4, y: player.location.y, z: player.location.z + v.z * 4 }, { dimension: player.dimension, keepVelocity: false });
          } catch {}
        }
      }, 10);
    } else if (kind === "spider") {
      // pseudo-climb: apply slow_falling near walls
      system.runInterval(() => {
        try { player.addEffect("slow_falling", 30, { amplifier: 1, showParticles: false }); } catch {}
      }, 15);
    }
  } catch {}
}

async function openMorphMenu(player) {
  const form = new ActionFormData().title("Morph");
  for (const item of MENU_ITEMS) form.button(item.label);
  const res = await form.show(player);
  if (res.canceled) return;
  const choice = MENU_ITEMS[res.selection];
  if (!choice) return;

  if (choice.key === "none") {
    clearMorph(player);
    return;
  }

  const def = MOB_DEFS[choice.key];
  if (!def) return;

  // Clear old
  clearMorph(player);

  // Make player invisible and spawn proxy under them
  try { player.addEffect("invisibility", 999999, { amplifier: 1, showParticles: false }); } catch {}

  const dim = player.dimension;
  const spawnLoc = { x: player.location.x, y: player.location.y, z: player.location.z };
  const entity = dim.spawnEntity(def.id, spawnLoc);
  setPlayerState(player, { id: def.id, eid: entity.id });
  mountPlayerOn(entity, player);

  // Keep entity glued to player position if riding fails
  const anchorTick = system.runInterval(() => {
    const st = getPlayerState(player);
    if (!st.id || !st.eid) { system.clearRun(anchorTick); return; }
    try {
      const e = dim.getEntity(st.eid);
      if (!e) { system.clearRun(anchorTick); return; }
      e.teleport(player.location, { dimension: dim, keepVelocity: false });
    } catch { /* ignore */ }
  }, 5);

  applyMobAbility(player, def.ability);
}

world.afterEvents.itemUse.subscribe((ev) => {
  try {
    if (ev.itemStack?.typeId === "minecraft:clock" && ev.source?.typeId === "minecraft:player") {
      openMorphMenu(ev.source);
    }
  } catch {}
});

// Cleanup if proxy dies or player leaves
world.afterEvents.entityDie.subscribe((ev) => {
  const dead = ev.deadEntity;
  if (!dead) return;
  for (const p of world.getPlayers()) {
    const st = getPlayerState(p);
    if (st.eid === dead.id) clearMorph(p);
  }
});
