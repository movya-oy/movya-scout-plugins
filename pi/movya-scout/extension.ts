import type { ExtensionAPI } from '@earendil-works/pi-coding-agent';

/** Use Pi's native MCP connection, OAuth storage and tool discovery. */
export default function (pi: ExtensionAPI) {
  pi.registerMcpServer('movya-scout', {
    url: 'https://scout.movya.net/mcp',
    exposure: 'codemode',
  });
}
