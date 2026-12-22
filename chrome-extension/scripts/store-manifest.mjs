/**
 * `key` gives a build loaded unpacked from this repository a fixed id, so the
 * studio can find it without anyone copying an id. The store assigns its own
 * key and refuses a package that brings one, so it is left out of the zip.
 */
export function storeManifest(text) {
  const { key: _key, ...rest } = JSON.parse(text);
  return `${JSON.stringify(rest, null, 2)}\n`;
}
