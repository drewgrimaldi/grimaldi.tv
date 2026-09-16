/**
 * Custom Webhook & Serverless Worker Dispatcher
 * Trigger external automation pipelines or Cloudflare Workers
 */

export const WebhookApiService = {
  /**
   * Post to webhook
   * @param {Object} accountConfig
   * @param {string} text
   * @param {Array<string>} mediaUrls
   * @param {Array<string>} targetPlatforms
   */
  async post(accountConfig, text, mediaUrls = [], targetPlatforms = []) {
    if (accountConfig.simulationMode || !accountConfig.url) {
      await new Promise(resolve => setTimeout(resolve, 500));
      return {
        success: true,
        id: `wh_${Date.now()}`,
        url: '#',
        text: text,
        platform: 'webhook',
        timestamp: new Date().toISOString(),
        isSimulated: true,
      };
    }

    try {
      const payload = {
        event: 'pulse_post_dispatch',
        timestamp: new Date().toISOString(),
        content: text,
        media: mediaUrls,
        targets: targetPlatforms,
        source: 'pulse.grimaldi.tv',
      };

      const response = await fetch(accountConfig.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Pulse-Grimaldi-TV/1.0',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Webhook responded with HTTP ${response.status}`);
      }

      return {
        success: true,
        id: `wh_${Date.now()}`,
        url: accountConfig.url,
        text: text,
        platform: 'webhook',
        timestamp: new Date().toISOString(),
        isSimulated: false,
      };
    } catch (error) {
      console.error('Webhook Post Error:', error);
      throw new Error(`Webhook dispatch failed: ${error.message}`);
    }
  },

  async testConnection(accountConfig) {
    if (accountConfig.simulationMode || !accountConfig.url) {
      await new Promise(resolve => setTimeout(resolve, 300));
      return { success: true, message: 'Webhook simulation mode active' };
    }

    try {
      const res = await fetch(accountConfig.url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: 'ping', app: 'pulse.grimaldi.tv' }),
      });
      return {
        success: res.ok,
        message: res.ok ? 'Webhook ping succeeded!' : `Failed with HTTP ${res.status}`,
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
};
