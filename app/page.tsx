import Link from 'next/link';

export default function Page() {
  return (
    <main>
      <h1 style={{ fontSize: 36, margin: 0 }}>Minecraft Bedrock Morph Addon</h1>
      <p style={{ opacity: 0.8, marginTop: 8 }}>Use a clock to open a morph menu, pick a mob, and gain its look and abilities.</p>

      <div style={{ marginTop: 24, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <a href="/downloads/MorphAddon.mcaddon" style={{ background: '#4f7cff', padding: '10px 16px', borderRadius: 8, color: 'white', textDecoration: 'none' }}>Download .mcaddon</a>
        <Link href="#guide" style={{ background: '#222a49', padding: '10px 16px', borderRadius: 8, color: 'white', textDecoration: 'none' }}>How to add more mobs</Link>
      </div>

      <section style={{ marginTop: 40 }}>
        <h2 style={{ fontSize: 24 }}>Included Morphs</h2>
        <ul>
          <li>Creeper ? explode ability (sneak)</li>
          <li>Bee ? glide/hover ability</li>
          <li>Enderman ? short-range teleport (sneak + use)</li>
          <li>Spider ? climb walls</li>
        </ul>
      </section>

      <section id="guide" style={{ marginTop: 40 }}>
        <h2 style={{ fontSize: 24 }}>Add More Mobs</h2>
        <ol>
          <li>Create a proxy entity in <code>rp/entity/</code> to borrow the vanilla mob visuals.</li>
          <li>Create a matching behavior in <code>bp/entities/</code> with <code>minecraft:rideable</code> and <code>minecraft:input_ground_controlled</code>.</li>
          <li>Register its identifier in <code>bp/scripts/main.js</code> inside <code>MOB_DEFS</code> and <code>MENU_ITEMS</code>.</li>
          <li>Optionally add custom abilities in <code>applyMobAbility</code>.</li>
          <li>Rebuild the addon: <code>npm run build:addon</code>.</li>
        </ol>
        <p style={{ opacity: 0.8 }}>Full developer README is in <code>ADDON_GUIDE.md</code> inside the repo.</p>
      </section>
    </main>
  );
}
