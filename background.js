const MENU_ID = 'convert-webp-to-jpg';
let creatingOffscreen;

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: MENU_ID,
    title: 'Converter imagem para JPG',
    contexts: ['image']
  });
});

chrome.runtime.onStartup.addListener(() => {
  ensureMenu();
});

async function ensureMenu() {
  try {
    await chrome.contextMenus.removeAll();
  } catch {}
  try {
    chrome.contextMenus.create({
      id: MENU_ID,
      title: 'Converter imagem para JPG',
      contexts: ['image']
    });
  } catch {}
}

chrome.contextMenus.onClicked.addListener(async (info) => {
  if (info.menuItemId !== MENU_ID || !info.srcUrl) return;

  try {
    await ensureOffscreen();

    const response = await fetch(info.srcUrl, { credentials: 'include' });
    if (!response.ok) throw new Error(`Falha ao baixar imagem (HTTP ${response.status})`);

    const arrayBuffer = await response.arrayBuffer();
    const bytes = Array.from(new Uint8Array(arrayBuffer));
    const mimeType = response.headers.get('content-type') || detectMime(bytes) || 'image/webp';
    const filename = buildFilename(info.srcUrl);

    const result = await chrome.runtime.sendMessage({
      type: 'CONVERT_IMAGE_TO_JPG',
      bytes,
      mimeType,
      filename
    });

    if (!result?.ok) {
      throw new Error(result?.error || 'Falha desconhecida na conversão');
    }

    await chrome.downloads.download({
      url: result.objectUrl,
      filename: result.filename,
      saveAs: true
    });

    setTimeout(() => {
      chrome.runtime.sendMessage({ type: 'REVOKE_URL', objectUrl: result.objectUrl }).catch(() => {});
    }, 15000);
  } catch (error) {
    console.error('Erro ao converter imagem:', error);
  }
});

function buildFilename(url) {
  try {
    const parsed = new URL(url);
    const rawName = decodeURIComponent(parsed.pathname.split('/').pop() || 'imagem');
    const clean = rawName.replace(/\.[^/.?]+$/, '').trim() || 'imagem';
    return `${clean}.jpg`;
  } catch {
    return 'imagem.jpg';
  }
}

function detectMime(bytes) {
  if (bytes.length >= 12 && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) {
    return 'image/webp';
  }
  if (bytes.length >= 4 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4E && bytes[3] === 0x47) return 'image/png';
  if (bytes.length >= 2 && bytes[0] === 0xFF && bytes[1] === 0xD8) return 'image/jpeg';
  if (bytes.length >= 3 && bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) return 'image/gif';
  return null;
}

async function ensureOffscreen() {
  const url = chrome.runtime.getURL('offscreen.html');

  if ('getContexts' in chrome.runtime) {
    const contexts = await chrome.runtime.getContexts({
      contextTypes: ['OFFSCREEN_DOCUMENT'],
      documentUrls: [url]
    });
    if (contexts.length > 0) return;
  }

  if (creatingOffscreen) {
    await creatingOffscreen;
    return;
  }

  creatingOffscreen = chrome.offscreen.createDocument({
    url: 'offscreen.html',
    reasons: ['BLOBS'],
    justification: 'Converter imagens para JPG usando canvas e gerar blob para download'
  });

  try {
    await creatingOffscreen;
  } finally {
    creatingOffscreen = null;
  }
}
