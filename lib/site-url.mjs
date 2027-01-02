export const apexDomain = "metadata-reader.com";
const wwwDomain = `www.${apexDomain}`;
export const productionOrigin = `https://${wwwDomain}`;

/** @param {string | undefined} configuredUrl */
export function siteOrigin(configuredUrl) {
  const url = new URL(configuredUrl || productionOrigin);
  // Older deployments may still set NEXT_PUBLIC_SITE_URL to the bare domain.
  return url.hostname === apexDomain || url.hostname === wwwDomain
    ? productionOrigin
    : url.origin;
}
