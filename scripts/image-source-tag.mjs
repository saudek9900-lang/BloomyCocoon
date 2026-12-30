// Google Merchant Center requires the IPTC DigitalSourceType tag inside the
// picture files the feed points to (support.google.com/merchants/answer/14743464).
// The tag is XMP metadata only: the picture itself is copied byte for byte.
//
// Tag every feed picture: node scripts/image-source-tag.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE_TYPE = 'http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia';
const XMP_HEADER = 'http://ns.adobe.com/xap/1.0/\0';

// File names (for example 'rose-bouquet-feed.jpg') of feed pictures that are
// camera photos. They must never carry the tag.
export const CAMERA_PHOTOS = new Set([]);

const XMP = `<?xpacket begin="﻿" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/"><Iptc4xmpExt:DigitalSourceType>${SOURCE_TYPE}</Iptc4xmpExt:DigitalSourceType></rdf:Description></rdf:RDF></x:xmpmeta>
<?xpacket end="w"?>`;

export function hasSourceTag(jpeg) {
  return jpeg.includes(`<Iptc4xmpExt:DigitalSourceType>${SOURCE_TYPE}<`);
}

export function addSourceTag(jpeg) {
  if (jpeg[0] !== 0xff || jpeg[1] !== 0xd8) throw new Error('Not a JPEG file');
  if (hasSourceTag(jpeg)) return jpeg;
  if (jpeg.includes(XMP_HEADER)) throw new Error('JPEG already has other XMP metadata');
  const payload = Buffer.from(XMP_HEADER + XMP, 'utf8');
  const head = Buffer.from([0xff, 0xe1, 0, 0]);
  head.writeUInt16BE(payload.length + 2, 2);
  // After the JFIF (APP0) segment when there is one, otherwise right after SOI.
  const at = jpeg[2] === 0xff && jpeg[3] === 0xe0 ? 4 + jpeg.readUInt16BE(4) : 2;
  return Buffer.concat([jpeg.subarray(0, at), head, payload, jpeg.subarray(at)]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const catalog = JSON.parse(readFileSync(path.join(ROOT, 'src/catalog.json'), 'utf8'));
  for (const product of catalog.filter((p) => p.fixedPrice === true)) {
    const file = path.join(ROOT, 'public', product.image.replace(/\.png$/i, '-feed.jpg'));
    const name = path.basename(file);
    if (CAMERA_PHOTOS.has(name)) { console.log(`skipped ${name} (camera photo)`); continue; }
    if (!existsSync(file)) { console.error(`missing ${name}`); process.exitCode = 1; continue; }
    writeFileSync(file, addSourceTag(readFileSync(file)));
    console.log(`tagged ${name}`);
  }
}
