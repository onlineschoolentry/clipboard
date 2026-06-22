import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { net, protocol } from 'electron';
import { getImageDir } from './db/database';

const scheme = 'clip-image';

export function registerImageProtocolScheme() {
  protocol.registerSchemesAsPrivileged([
    {
      scheme,
      privileges: {
        standard: true,
        secure: true,
        supportFetchAPI: true,
        stream: true
      }
    }
  ]);
}

export function registerImageProtocolHandler() {
  protocol.handle(scheme, (request) => {
    const url = new URL(request.url);
    const encodedPath = url.pathname.replace(/^\//, '');
    const requestedPath = path.resolve(decodeURIComponent(encodedPath));
    const imageRoot = path.resolve(getImageDir());

    if (!requestedPath.startsWith(imageRoot + path.sep) || !fs.existsSync(requestedPath)) {
      return new Response(null, { status: 404 });
    }

    return net.fetch(pathToFileURL(requestedPath).toString());
  });
}
