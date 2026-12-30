import Replicate from 'replicate';
import Busboy from 'busboy';

export const config = { api: { bodyParser: false, responseLimit: false } };

const MAX_BYTES = 10 * 1024 * 1024;
const allowed = new Set(['image/jpeg', 'image/png', 'image/webp']);

function readMultipart(req) {
  return new Promise((resolve, reject) => {
    const bb = Busboy({ headers: req.headers, limits: { files: 1, fileSize: MAX_BYTES, fields: 5 } });
    let file = null;
    let fields = {};
    let failed = false;
    bb.on('file', (name, stream, info) => {
      const chunks = [];
      let size = 0;
      stream.on('data', chunk => { size += chunk.length; chunks.push(chunk); });
      stream.on('limit', () => { failed = true; reject(Object.assign(new Error('Image is too large. Maximum size is 10 MB.'), { status: 413 })); });
      stream.on('end', () => {
        if (!failed) file = { buffer: Buffer.concat(chunks), filename: info.filename || 'photo', mimeType: info.mimeType };
      });
    });
    bb.on('field', (name, value) => { fields[name] = value; });
    bb.on('error', reject);
    bb.on('finish', () => {
      if (!failed) resolve({ file, fields });
    });
    req.pipe(bb);
  });
}

function firstOutput(output) {
  if (Array.isArray(output)) return output[0];
  return output;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', process.env.ALLOWED_ORIGIN || '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });
  if (!process.env.REPLICATE_API_TOKEN) return res.status(503).json({ error: 'AI service is not configured. Add REPLICATE_API_TOKEN in the server environment variables.' });

  try {
    const { file, fields } = await readMultipart(req);
    if (!file || !file.buffer?.length) return res.status(400).json({ error: 'Please upload a photo.' });
    if (!allowed.has(file.mimeType)) return res.status(415).json({ error: 'Use a JPG, PNG, or WebP image.' });

    const tool = String(fields.tool || 'enhance');
    const scale = Math.max(2, Math.min(4, Number(fields.scale) || 2));
    const replicate = new Replicate({ auth: process.env.REPLICATE_API_TOKEN });
    const imageFile = new File([file.buffer], file.filename, { type: file.mimeType });

    let model;
    let input;
    switch (tool) {
      case 'enhance':
      case 'upscale':
      case 'sharpen':
      case 'denoise':
        model = 'nightmareai/real-esrgan';
        input = { image: imageFile, scale, face_enhance: true };
        break;
      case 'colorize':
        model = 'piddnad/ddcolor';
        input = { image: imageFile, model_size: 'large' };
        break;
      case 'restore':
        model = 'flux-kontext-apps/restore-image';
        input = { input_image: imageFile, output_format: 'png', safety_tolerance: 2 };
        break;
      case 'background':
        model = 'cjwbw/rembg';
        input = { image: imageFile };
        break;
      default:
        return res.status(400).json({ error: 'Unknown photo tool.' });
    }

    const output = firstOutput(await replicate.run(model, { input }));
    let outputUrl = typeof output === 'string' ? output : (output?.url ? output.url() : null);
    if (!outputUrl) throw new Error('The AI model did not return an image.');
    const imageResponse = await fetch(outputUrl);
    if (!imageResponse.ok) throw new Error('Could not retrieve the processed image.');
    const contentType = imageResponse.headers.get('content-type') || 'image/png';
    if (!contentType.startsWith('image/')) throw new Error('The AI model returned an unsupported output.');
    const arrayBuffer = await imageResponse.arrayBuffer();
    res.setHeader('Content-Type', contentType);
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Length', String(arrayBuffer.byteLength));
    return res.status(200).send(Buffer.from(arrayBuffer));
  } catch (error) {
    console.error('Jemal AI Photo error:', error);
    const status = error.status || 500;
    return res.status(status).json({ error: status === 500 ? 'AI processing failed. Check the model settings and Replicate account, then try again.' : error.message });
  }
}
