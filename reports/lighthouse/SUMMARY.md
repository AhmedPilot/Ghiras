# Lighthouse 12 results (measured 2026-12-19)

Local static server in the development container, Lighthouse mobile preset (simulated throttling, Moto G Power emulation), headless Chrome. Lab data only, not field data; numbers vary between runs and machines.

| Page | Performance | Accessibility | Best practices | SEO | FCP | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|
| / | 86 | 100 | 100 | 100 | 1.8 s | 4.0 s | 110 ms | 0 |
| /home/ | 82 | 100 | 100 | 100 | 1.1 s | 4.2 s | 210 ms | 0 |
| /quran/ | 88 | 100 | 100 | 100 | 1.2 s | 3.7 s | 160 ms | 0 |
| /garden/ | 84 | 100 | 100 | 100 | 1.4 s | 4.2 s | 170 ms | 0 |

Raw JSON reports are in this folder. The production build was measured (religious content withheld pending review), so pages are lighter than a fully verified build will be.
