const { _electron: electron } = require('playwright-core');
const assert = require('node:assert/strict');
const path = require('path');
const fs = require('fs');

async function run() {
  const root = path.join(__dirname, '..');
  const env = { ...process.env, NODE_ENV: 'test' };
  delete env.ELECTRON_RUN_AS_NODE;
  const application = await electron.launch({
    args: ['.', '--dev'],
    cwd: root,
    env
  });

  try {
    const window = await application.firstWindow();
    window.on('pageerror', (error) => console.error('Renderer error:', error.message));
    window.on('console', (message) => {
      if (message.type() === 'error') console.error('Renderer console:', message.text());
    });
    await window.waitForLoadState('domcontentloaded');
    await window.waitForFunction(() => {
      const image = document.getElementById('petImage');
      return image && image.complete && image.naturalWidth > 0;
    });

    assert.equal(await window.title(), '鲸小深桌宠');
    assert.equal(await window.locator('#petCharacter').isVisible(), true);
    const imageSource = await window.locator('#petImage').getAttribute('src');
    assert.ok(imageSource.includes('whale-girl-transparent.png'));

    await window.click('#petCharacter', { force: true });
    await window.waitForTimeout(120);
    assert.notEqual(await window.locator('#speechText').textContent(), '');

    await window.click('#toggleChat');
    await window.locator('#chatPanel').waitFor({ state: 'visible' });
    assert.equal(await window.locator('#chatPanel').isVisible(), true);
    await window.fill('#chatInput', '你好');
    await window.click('#sendButton');
    await window.waitForFunction(() => {
      const messages = document.querySelectorAll('.message.user');
      const assistants = document.querySelectorAll('.message.assistant');
      return messages.length === 1 && assistants.length >= 2 && !document.querySelector('.typing-dots');
    });
    const latestReply = await window.locator('.message.assistant .message-bubble').last().textContent();
    assert.ok(latestReply.includes('鲸小深'));

    await window.click('#openSettingsFromChat');
    await window.locator('#settingsPanel').waitFor({ state: 'visible' });
    assert.equal(await window.locator('#settingsPanel').isVisible(), true);
    assert.equal(await window.locator('#modelSelect option').count(), 2);
    assert.equal(await window.locator('#apiKeyInput').inputValue(), '');

    await window.click('#closeSettings');
    await window.click('#toggleTop');
    await window.waitForTimeout(500);
    assert.equal(await window.locator('#toggleTop').evaluate((node) => node.classList.contains('active')), false);
    await window.click('#toggleTop');

    const artifactDirectory = path.join(__dirname, 'artifacts');
    fs.mkdirSync(artifactDirectory, { recursive: true });
    await window.screenshot({ path: path.join(artifactDirectory, 'whale-pet-smoke.png') });
    console.log('Electron smoke test passed: image, click, chat, local reply, settings and always-on-top toggle.');
  } finally {
    await application.close();
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
