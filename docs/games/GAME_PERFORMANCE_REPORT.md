# Movement games — performance (measured 2026-12-19)

Measured in this cloud container: headless Chromium with software rendering, 4 CPU cores, 390×844 viewport, static export served locally. **These are not real-device numbers.** Phones with a GPU should do better on frame rate; low-end phones may load slower over mobile networks. No Lighthouse score is claimed for the game pages.

| Game | Start to playing after «متابعة» | Frames per second (5 s, headless) | JS heap |
|---|---|---|---|
| رحلة الثلاثين جزءًا | 828 ms | 39 | 22 MB |
| متاهة المسجد | 731 ms | 33 | 30 MB |
| سباق الأخلاق | 576 ms | 48 | 21 MB |
| رحلة الصلوات الخمس | 684 ms | 59 | 28 MB |
| بطل الوضوء | 740 ms | 29 | 30 MB |

- Phaser is one lazy chunk of 1.19 MB (315 KB gzip -9), downloaded only when a game starts; other pages do not load it. It is precached by the service worker, so games work offline after the first visit.
- All art is generated in code (no image downloads for games).
- Not measured: battery, thermal throttling, real touch latency, older Android WebView. Recommended next step: a run on a mid-range Android phone with Chrome DevTools remote profiling.
