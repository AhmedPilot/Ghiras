import type Phaser from "phaser";

/**
 * Original vector art drawn once into textures (no image downloads, crisp on any screen).
 * No prophets, angels or Allah are ever depicted; people are simple, friendly and modest.
 */
type G = Phaser.GameObjects.Graphics;

function tex(
  scene: Phaser.Scene,
  key: string,
  w: number,
  h: number,
  draw: (g: G) => void,
) {
  if (scene.textures.exists(key)) return;
  const g = scene.make.graphics({ x: 0, y: 0 }, false);
  draw(g);
  g.generateTexture(key, w, h);
  g.destroy();
}

export const PALETTE = {
  leaf: 0x3faf6c,
  leafDeep: 0x14462f,
  mint: 0xddf6e8,
  sun: 0xffd166,
  peach: 0xff9f68,
  sky: 0x74c9f4,
  cream: 0xfff8ec,
  lilac: 0xa78bfa,
  rose: 0xf28ca5,
  stone: 0xa7a29a,
  wood: 0x8a5a3b,
};

export function makeGardenArt(s: Phaser.Scene) {
  tex(s, "tree", 120, 150, (g) => {
    g.fillStyle(0x8a5a3b).fillRoundedRect(52, 90, 16, 56, 6);
    g.fillStyle(0x2f9a5c).fillCircle(60, 60, 44);
    g.fillStyle(0x3faf6c)
      .fillCircle(38, 68, 30)
      .fillCircle(84, 66, 30)
      .fillCircle(60, 38, 32);
    g.fillStyle(0x6fd093, 0.7).fillCircle(48, 40, 12).fillCircle(80, 52, 9);
  });
  tex(s, "bush", 80, 50, (g) => {
    g.fillStyle(0x2f9a5c).fillEllipse(40, 32, 76, 34);
    g.fillStyle(0x3faf6c)
      .fillCircle(24, 26, 16)
      .fillCircle(46, 20, 18)
      .fillCircle(62, 28, 14);
    g.fillStyle(0xf28ca5).fillCircle(30, 18, 4).fillCircle(56, 16, 4);
  });
  tex(s, "stone", 60, 60, (g) => {
    g.fillStyle(0x000000, 0.12).fillEllipse(30, 50, 50, 14);
    g.fillStyle(0x9c968d).fillRoundedRect(6, 10, 48, 40, 18);
    g.fillStyle(0xbcb6ad).fillRoundedRect(12, 14, 26, 16, 8);
  });
  tex(s, "cloud", 180, 80, (g) => {
    g.fillStyle(0xffffff, 0.95)
      .fillCircle(50, 50, 28)
      .fillCircle(90, 38, 36)
      .fillCircle(130, 50, 28)
      .fillRoundedRect(30, 46, 120, 30, 15);
  });
  tex(s, "butterfly", 48, 40, (g) => {
    g.fillStyle(0xa78bfa)
      .fillEllipse(14, 14, 22, 20)
      .fillEllipse(34, 14, 22, 20);
    g.fillStyle(0xf28ca5)
      .fillEllipse(15, 29, 16, 14)
      .fillEllipse(33, 29, 16, 14);
    g.fillStyle(0x3d2b1f).fillRoundedRect(22, 8, 4, 26, 2);
  });
  tex(s, "grass", 64, 64, (g) => {
    g.fillStyle(0x9fdcae).fillRect(0, 0, 64, 64);
    g.fillStyle(0x8fd3a0).fillRect(0, 0, 32, 32).fillRect(32, 32, 32, 32);
  });
  // A friendly caterpillar: round head with big eyes and a smile, striped body rings.
  tex(s, "cat-head", 64, 64, (g) => {
    g.fillStyle(0x2f9a5c).fillCircle(32, 32, 28);
    g.fillStyle(0x6fd093).fillCircle(32, 34, 22);
    g.fillStyle(0xffffff).fillCircle(22, 28, 8).fillCircle(42, 28, 8);
    g.fillStyle(0x14462f).fillCircle(24, 29, 4).fillCircle(44, 29, 4);
    g.lineStyle(3, 0x14462f)
      .beginPath()
      .arc(32, 38, 9, 0.2, Math.PI - 0.2)
      .strokePath();
    g.fillStyle(0xf28ca5, 0.8).fillCircle(15, 40, 4).fillCircle(49, 40, 4);
    g.lineStyle(3, 0x2f9a5c)
      .lineBetween(24, 8, 18, 0)
      .lineBetween(40, 8, 46, 0);
    g.fillStyle(0xffd166).fillCircle(18, 2, 3).fillCircle(46, 2, 3);
  });
  tex(s, "cat-body", 56, 56, (g) => {
    g.fillStyle(0x2f9a5c).fillCircle(28, 28, 25);
    g.fillStyle(0x6fd093).fillCircle(28, 28, 19);
    g.fillStyle(0xffd166).fillCircle(28, 20, 5);
  });
  // Numbered flowers: petals around a cream heart where the number sits.
  const petals: [string, number][] = [
    ["flower-a", 0xf28ca5],
    ["flower-b", 0xffb347],
    ["flower-c", 0xa78bfa],
  ];
  for (const [k, c] of petals)
    tex(s, k, 76, 76, (g) => {
      g.fillStyle(c);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        g.fillCircle(
          38 + Math.round(Math.cos(a) * 22),
          38 + Math.round(Math.sin(a) * 22),
          13,
        );
      }
      g.fillStyle(0xfff8ec).fillCircle(38, 38, 21);
    });
  tex(s, "glow", 120, 120, (g) => {
    for (let r = 60; r > 0; r -= 6)
      g.fillStyle(0xffe08a, 0.05 + (60 - r) / 600).fillCircle(60, 60, r);
  });
  tex(s, "big-butterfly", 220, 180, (g) => {
    g.fillStyle(0xa78bfa)
      .fillEllipse(60, 62, 110, 100)
      .fillEllipse(160, 62, 110, 100);
    g.fillStyle(0xf28ca5)
      .fillEllipse(68, 130, 80, 70)
      .fillEllipse(152, 130, 80, 70);
    g.fillStyle(0xffd166)
      .fillCircle(60, 60, 16)
      .fillCircle(160, 60, 16)
      .fillCircle(70, 130, 10)
      .fillCircle(150, 130, 10);
    g.fillStyle(0x2f9a5c).fillRoundedRect(102, 30, 16, 130, 8);
    g.fillStyle(0x2f9a5c).fillCircle(110, 30, 14);
  });
}

export function makeTownArt(s: Phaser.Scene) {
  makeGardenArt(s);
  tex(s, "house", 96, 96, (g) => {
    g.fillStyle(0xfff1cc).fillRoundedRect(12, 40, 72, 52, 8);
    g.fillStyle(0xff9f68).fillTriangle(4, 44, 48, 6, 92, 44);
    g.fillStyle(0x8a5a3b).fillRoundedRect(40, 62, 18, 30, 6);
    g.fillStyle(0x74c9f4)
      .fillRoundedRect(20, 54, 14, 14, 3)
      .fillRoundedRect(64, 54, 14, 14, 3);
  });
  tex(s, "hedge", 64, 64, (g) => {
    g.fillStyle(0x2f9a5c).fillRoundedRect(2, 6, 60, 54, 14);
    g.fillStyle(0x3faf6c)
      .fillCircle(18, 18, 12)
      .fillCircle(40, 16, 13)
      .fillCircle(50, 36, 11)
      .fillCircle(22, 40, 12);
  });
  tex(s, "path", 64, 64, (g) => {
    g.fillStyle(0xf3e3c3).fillRect(0, 0, 64, 64);
    g.fillStyle(0xe8d3aa)
      .fillCircle(14, 18, 4)
      .fillCircle(44, 44, 5)
      .fillCircle(50, 12, 3);
  });
  // Mosque: dome, crescent finial, minaret and arched door. Architecture only, no people.
  tex(s, "mosque", 140, 140, (g) => {
    g.fillStyle(0xfff8ec).fillRoundedRect(18, 66, 92, 68, 8);
    g.fillStyle(0x3faf6c).fillCircle(64, 66, 34);
    g.fillStyle(0xfff8ec).fillRect(28, 66, 72, 10);
    g.fillStyle(0xffd166).fillRect(62, 22, 4, 12);
    g.lineStyle(4, 0xffd166)
      .beginPath()
      .arc(64, 18, 6, 0.6, Math.PI * 2 - 0.6)
      .strokePath();
    g.fillStyle(0xfff8ec).fillRoundedRect(112, 30, 18, 104, 6);
    g.fillStyle(0x3faf6c).fillTriangle(108, 34, 121, 6, 134, 34);
    g.fillStyle(0x2f9a5c).fillRoundedRect(52, 96, 24, 38, {
      tl: 12,
      tr: 12,
      bl: 0,
      br: 0,
    });
    g.fillStyle(0x74c9f4)
      .fillRoundedRect(28, 86, 14, 18, { tl: 7, tr: 7, bl: 0, br: 0 })
      .fillRoundedRect(86, 86, 14, 18, { tl: 7, tr: 7, bl: 0, br: 0 });
  });
  tex(s, "fountain", 80, 80, (g) => {
    g.fillStyle(0xbfe7f7).fillEllipse(40, 60, 72, 26);
    g.fillStyle(0xe7f5fb).fillEllipse(40, 56, 60, 18);
    g.fillStyle(0x9c968d).fillRoundedRect(34, 22, 12, 36, 4);
    g.fillStyle(0x74c9f4)
      .fillCircle(40, 18, 9)
      .fillCircle(30, 30, 4)
      .fillCircle(50, 30, 4);
  });
  // A simple child in a long shirt, seen from the side; friendly dot eyes.
  tex(s, "kid", 64, 80, (g) => {
    g.fillStyle(0x000000, 0.12).fillEllipse(32, 74, 40, 10);
    g.fillStyle(0x74c9f4).fillRoundedRect(16, 34, 32, 38, 12);
    g.fillStyle(0xf1c7a3).fillCircle(32, 22, 16);
    g.fillStyle(0x3d2b1f).fillRoundedRect(17, 6, 30, 12, 6);
    g.fillStyle(0x14462f).fillCircle(26, 23, 2.5).fillCircle(38, 23, 2.5);
    g.lineStyle(2, 0x14462f)
      .beginPath()
      .arc(32, 27, 5, 0.3, Math.PI - 0.3)
      .strokePath();
    g.fillStyle(0x3d2b1f)
      .fillRoundedRect(20, 68, 10, 8, 3)
      .fillRoundedRect(34, 68, 10, 8, 3);
  });
  tex(s, "star", 64, 64, (g) => {
    g.fillStyle(0xffd166);
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 13 : 30;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      pts.push({
        x: 32 + Math.round(Math.cos(a) * r),
        y: 32 + Math.round(Math.sin(a) * r),
      });
    }
    g.fillPoints(pts, true);
    g.fillStyle(0xfff3c4).fillCircle(28, 26, 5);
  });
  tex(s, "star-empty", 64, 64, (g) => {
    g.lineStyle(4, 0xffffff, 0.9);
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 13 : 28;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      pts.push({
        x: 32 + Math.round(Math.cos(a) * r),
        y: 32 + Math.round(Math.sin(a) * r),
      });
    }
    g.strokePoints(pts, true);
  });
}

/** سباق الأخلاق: harmless obstacles and the kindness scenes (a branch, a thirsty cat, books, a can, a lost bag). */
export function makeRunnerArt(s: Phaser.Scene) {
  makeTownArt(s);
  tex(s, "heart", 56, 52, (g) => {
    g.fillStyle(0x000000, 0.1).fillEllipse(28, 48, 30, 6);
    g.fillStyle(0xf25c7a).fillCircle(18, 18, 13).fillCircle(38, 18, 13);
    g.fillTriangle(6, 24, 50, 24, 28, 46);
    g.fillStyle(0xffffff, 0.5).fillCircle(14, 13, 4);
  });
  tex(s, "bird", 70, 50, (g) => {
    g.fillStyle(0x7b5cf0).fillEllipse(32, 30, 40, 26);
    g.fillStyle(0x7b5cf0).fillCircle(52, 20, 12);
    g.fillStyle(0x9d86f5).fillEllipse(26, 24, 24, 12);
    g.fillStyle(0xffb347).fillTriangle(62, 18, 70, 22, 62, 25);
  });
  tex(s, "box", 80, 70, (g) => {
    g.fillStyle(0x000000, 0.12).fillEllipse(40, 64, 70, 10);
    g.fillStyle(0xd9a066).fillRoundedRect(8, 10, 64, 52, 8);
    g.lineStyle(4, 0xb07a45)
      .strokeRoundedRect(8, 10, 64, 52, 8)
      .lineBetween(40, 10, 40, 62);
  });
  tex(s, "rope", 120, 70, (g) => {
    g.fillStyle(0x8a5a3b)
      .fillRoundedRect(4, 6, 8, 62, 3)
      .fillRoundedRect(108, 6, 8, 62, 3);
    g.lineStyle(3, 0x8a5a3b)
      .beginPath()
      .arc(60, -40, 64, 0.65, Math.PI - 0.65)
      .strokePath();
    const flags = [0xf28ca5, 0xffd166, 0x74c9f4, 0x3faf6c, 0xa78bfa];
    for (let i = 0; i < 5; i++)
      g.fillStyle(flags[i]).fillTriangle(
        22 + i * 18,
        16,
        36 + i * 18,
        16,
        29 + i * 18,
        34,
      );
  });
  tex(s, "puddle", 100, 50, (g) => {
    g.fillStyle(0x74c9f4, 0.85).fillEllipse(50, 26, 92, 36);
    g.fillStyle(0xbfe7f7).fillEllipse(36, 20, 30, 10);
  });
  tex(s, "branch", 110, 50, (g) => {
    g.lineStyle(10, 0x8a5a3b).lineBetween(8, 36, 100, 22);
    g.lineStyle(6, 0x8a5a3b)
      .lineBetween(50, 30, 66, 8)
      .lineBetween(76, 26, 92, 40);
    g.fillStyle(0x3faf6c)
      .fillCircle(66, 8, 7)
      .fillCircle(92, 40, 7)
      .fillCircle(102, 20, 6);
  });
  tex(s, "cat", 70, 70, (g) => {
    g.fillStyle(0xffb347).fillEllipse(36, 50, 44, 30).fillCircle(36, 26, 18);
    g.fillTriangle(20, 18, 24, 2, 32, 12).fillTriangle(52, 18, 48, 2, 40, 12);
    g.fillStyle(0x14462f).fillCircle(30, 26, 2.5).fillCircle(42, 26, 2.5);
    g.lineStyle(2, 0x14462f)
      .beginPath()
      .arc(36, 31, 4, 0.3, Math.PI - 0.3)
      .strokePath();
    g.lineStyle(6, 0xffb347)
      .beginPath()
      .arc(62, 46, 10, -1.6, 1.2)
      .strokePath();
  });
  tex(s, "bowl", 56, 30, (g) => {
    g.fillStyle(0x74c9f4).fillRoundedRect(4, 8, 48, 18, {
      tl: 2,
      tr: 2,
      bl: 14,
      br: 14,
    });
    g.fillStyle(0xbfe7f7).fillRect(8, 8, 40, 4);
  });
  tex(s, "water", 40, 56, (g) => {
    g.fillStyle(0x74c9f4).fillRoundedRect(8, 14, 24, 38, 8);
    g.fillStyle(0xffffff).fillRoundedRect(14, 4, 12, 12, 3);
  });
  tex(s, "books", 80, 50, (g) => {
    g.fillStyle(0xf28ca5).fillRoundedRect(4, 30, 34, 12, 3);
    g.fillStyle(0x74c9f4).fillRoundedRect(42, 24, 30, 12, 3);
    g.fillStyle(0xffd166).fillRoundedRect(20, 8, 32, 12, 3);
  });
  tex(s, "can", 34, 50, (g) => {
    g.fillStyle(0xd9534f).fillRoundedRect(4, 6, 26, 40, 6);
    g.fillStyle(0xe7e7e7).fillRect(4, 18, 26, 10);
  });
  tex(s, "bin", 70, 90, (g) => {
    g.fillStyle(0x3faf6c).fillRoundedRect(8, 18, 54, 68, 8);
    g.fillStyle(0x2f9a5c).fillRoundedRect(2, 8, 66, 14, 6);
    g.lineStyle(4, 0xffffff)
      .beginPath()
      .arc(35, 52, 14, 0, Math.PI * 1.6)
      .strokePath();
  });
  tex(s, "bag", 56, 56, (g) => {
    g.lineStyle(5, 0x7b5cf0)
      .beginPath()
      .arc(28, 18, 12, Math.PI, 0)
      .strokePath();
    g.fillStyle(0xa78bfa).fillRoundedRect(6, 18, 44, 34, 10);
    g.fillStyle(0xffd166).fillRoundedRect(22, 28, 12, 8, 2);
  });
}

/** رحلة الصلوات الخمس: a striped hot-air balloon with an empty basket (no people drawn). */
export function makeSkyArt(s: Phaser.Scene) {
  makeTownArt(s);
  tex(s, "balloon", 120, 170, (g) => {
    g.fillStyle(0xf28ca5).fillCircle(60, 58, 54);
    g.fillStyle(0xffd166).fillEllipse(60, 58, 54, 108);
    g.fillStyle(0x7b5cf0).fillEllipse(60, 58, 18, 108);
    g.fillStyle(0xf28ca5).fillTriangle(22, 96, 98, 96, 60, 124);
    g.lineStyle(3, 0x8a5a3b)
      .lineBetween(40, 112, 46, 140)
      .lineBetween(80, 112, 74, 140);
    g.fillStyle(0x8a5a3b).fillRoundedRect(40, 138, 40, 26, 6);
    g.fillStyle(0xb07a45).fillRect(40, 146, 40, 4);
    g.fillStyle(0xffffff, 0.35).fillEllipse(38, 36, 16, 30);
  });
  for (const on of [false, true])
    tex(s, on ? "lantern-on" : "lantern", 48, 72, (g) => {
      if (on) g.fillStyle(0xffe38a, 0.35).fillCircle(24, 40, 24);
      g.lineStyle(3, 0x8a5a3b).lineBetween(24, 0, 24, 12);
      g.fillStyle(0x8a5a3b).fillTriangle(10, 22, 38, 22, 24, 10);
      g.fillStyle(on ? 0xffd166 : 0x5b6b8c).fillRoundedRect(12, 22, 24, 30, 6);
      g.fillStyle(0x8a5a3b).fillRect(10, 52, 28, 6);
      if (on) g.fillStyle(0xfff8ec).fillEllipse(24, 37, 8, 14);
    });
  tex(s, "crescent", 160, 160, (g) => {
    g.fillStyle(0xffe38a, 0.25).fillCircle(80, 80, 78);
    g.fillStyle(0xffd166).fillCircle(80, 80, 58);
    g.fillStyle(0x1b2450).fillCircle(104, 64, 52);
  });
}
