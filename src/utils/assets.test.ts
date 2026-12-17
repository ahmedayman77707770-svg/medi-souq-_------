import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveAssetUrl } from './assets';

test('resolveAssetUrl joins WordPress runtime base URL cleanly without double slashes', () => {
  assert.equal(
    resolveAssetUrl('/src/assets/images/test.jpg', 'https://example.com/wp-content/themes/med/assets'),
    'https://example.com/wp-content/themes/med/assets/src/assets/images/test.jpg',
  );
  assert.equal(
    resolveAssetUrl('src/assets/images/test.jpg', 'https://example.com/wp-content/themes/med/assets/'),
    'https://example.com/wp-content/themes/med/assets/src/assets/images/test.jpg',
  );
});

test('resolveAssetUrl falls back to relative path when no runtime base is provided', () => {
  const url = resolveAssetUrl('/src/assets/images/test.jpg');
  assert.ok(
    url === './src/assets/images/test.jpg' || url === '/src/assets/images/test.jpg',
  );
});
