/**
 * X (Twitter) API v2 Client
 * Supports free write endpoints: POST https://api.twitter.com/2/tweets
 * Free Tier allows up to 1,500 posts/month per developer app!
 */

export const XApiService = {
  /**
   * Publish a tweet
   * @param {Object} accountConfig
   * @param {string} text
   * @param {Array<string>} mediaUrls
   */
  async postTweet(accountConfig, text, mediaUrls = []) {
    // If simulation mode or keys not provided, simulate realistic API response
    if (accountConfig.simulationMode || !accountConfig.bearerToken && !accountConfig.apiKey) {
      // Simulate network latency
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const mockId = Math.floor(1800000000000000000 + Math.random() * 90000000000000000).toString();
      const cleanHandle = accountConfig.handle ? accountConfig.handle.replace('@', '') : 'GrimaldiTV';
      
      return {
        success: true,
        id: mockId,
        url: `https://x.com/${cleanHandle}/status/${mockId}`,
        text: text,
        platform: 'twitter',
        timestamp: new Date().toISOString(),
        isSimulated: true,
      };
    }

    try {
      // Direct API Call with Bearer or OAuth 2.0 User Access Token
      const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accountConfig.bearerToken || accountConfig.accessToken}`,
      };

      const payload = {
        text: text,
      };

      // Direct call to X API v2
      const response = await fetch('https://api.twitter.com/2/tweets', {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || errData.title || `Twitter API error: ${response.statusText}`);
      }

      const data = await response.json();
      const tweetId = data.data?.id;
      const cleanHandle = accountConfig.handle ? accountConfig.handle.replace('@', '') : 'i';

      return {
        success: true,
        id: tweetId,
        url: `https://x.com/${cleanHandle}/status/${tweetId}`,
        text: text,
        platform: 'twitter',
        timestamp: new Date().toISOString(),
        isSimulated: false,
      };
    } catch (error) {
      console.error('X Post Error:', error);
      throw new Error(`X (Twitter) dispatch failed: ${error.message}`);
    }
  },

  /**
   * Test connection credentials
   */
  async testConnection(accountConfig) {
    if (accountConfig.simulationMode || !accountConfig.bearerToken) {
      await new Promise(resolve => setTimeout(resolve, 600));
      return { success: true, message: 'Simulation mode connected successfully!' };
    }

    try {
      const response = await fetch('https://api.twitter.com/2/users/me', {
        headers: {
          'Authorization': `Bearer ${accountConfig.bearerToken || accountConfig.accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error(`Auth failed (${response.status}): ${response.statusText}`);
      }

      const data = await response.json();
      return {
        success: true,
        user: data.data,
        message: `Connected as @${data.data?.username}`,
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
};
