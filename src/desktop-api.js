'use strict';

const path = require('node:path');
const { execFile } = require('node:child_process');

const helper = path.join(__dirname, 'pet-desktop.exe').replace(/([\\/])app\.asar([\\/])/, '$1app.asar.unpacked$2');

function listStartApps(run = execFile) {
  return new Promise(resolve => {
    try {
      run(helper, ['apps'], { timeout: 12000, maxBuffer: 8 * 1024 * 1024, encoding: 'utf8' }, (error, stdout) => {
        if (error) return resolve([]);
        try {
          const rows = JSON.parse(stdout);
          resolve(Array.isArray(rows) ? rows.filter(row =>
            row && typeof row.Name === 'string' && row.Name.trim() &&
            typeof row.AppID === 'string' && row.AppID.trim() &&
            row.AppID.length <= 512 && !/["\\\/:\x00-\x1f]/.test(row.AppID)) : []);
        } catch { resolve([]); }
      });
    } catch { resolve([]); }
  });
}

module.exports = { helper, listStartApps };
