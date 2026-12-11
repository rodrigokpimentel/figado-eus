# Fígado na EUS linear — abordagem por estações

App educacional baseado em Chavan R, Ligresti D, et al. *A station-wise approach to liver anatomy for linear EUS*. VideoGIE 2025;10(11):605–13. doi:10.1016/j.vgie.2025.06.006

- `www/` — PWA autossuficiente (offline, fontes embutidas)
- `android/` — projeto WebView nativo (sem dependências externas)
- `.github/workflows/build-apk.yml` — gera `FigadoEUS.apk` a cada push (aba Actions → Artifacts)
- `.github/workflows/pages.yml` — publica `www/` no GitHub Pages (ative Pages com origem "GitHub Actions")

As ilustrações são esquemas didáticos originais; não reproduzem as figuras do artigo.
