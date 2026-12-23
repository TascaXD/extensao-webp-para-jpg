chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === 'CONVERT_IMAGE_TO_JPG') {
    convertToJpg(message)
      .then((result) => sendResponse({ ok: true, ...result }))
      .catch((error) => sendResponse({ ok: false, error: error.message || String(error) }));
    return true;
  }

  if (message?.type === 'REVOKE_URL') {
    try {
      URL.revokeObjectURL(message.objectUrl);
    } catch {}
    sendResponse({ ok: true });
  }
});

async function convertToJpg({ bytes, mimeType, filename }) {
  const blob = new Blob([new Uint8Array(bytes)], { type: mimeType || 'image/webp' });
  const bitmap = await createImageBitmap(blob);

  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
  const ctx = canvas.getContext('2d', { alpha: false });

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0);

  const jpgBlob = await canvas.convertToBlob({
    type: 'image/jpeg',
    quality: 0.92
  });

  const objectUrl = URL.createObjectURL(jpgBlob);
  const finalName = (filename || 'imagem.jpg').replace(/\.(webp|png|gif|jpeg|jpg|avif|bmp|svg)$/i, '') + '.jpg';

  return {
    objectUrl,
    filename: finalName
  };
}
