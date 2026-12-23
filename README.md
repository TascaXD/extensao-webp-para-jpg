# Extensão WEBP para JPG (origem do Fotos por SKU)

Extensão simples para Chrome/Opera que converte imagens `.webp` para `.jpg` direto pelo menu de clique direito do mouse.

> **Histórico:** esta foi a **primeira versão** que deu origem ao projeto [**Fotos por SKU / Painel de Anúncios**](https://github.com/TascaXD/painel-anuncios-fotos-sku), evoluindo de uma conversão unitária no clique direito para um fluxo completo de busca, conferência e download de imagens em lote por SKU.

## Como funciona
1. Clique com o botão direito sobre qualquer imagem na página.
2. Selecione a opção para converter e baixar em `.jpg`.
3. A extensão usa `contextMenus`, `downloads` e um documento `offscreen` para realizar a conversão localmente, sem enviar imagens para servidores externos.

## Arquivos
- `manifest.json` — configuração Manifest V3 (v4.0)
- `background.js` — registra o menu de contexto e coordena a conversão
- `offscreen.html` / `offscreen.js` — realiza a conversão da imagem para JPG
