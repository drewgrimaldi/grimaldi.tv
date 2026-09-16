/**
 * Meta / Facebook Graph API Client
 * Supports Facebook Pages (100% Free via Meta Developer App & Page Access Token)
 * Feed endpoint: POST https://graph.facebook.com/v20.0/{page-id}/feed
 * Photos endpoint: POST https://graph.facebook.com/v20.0/{page-id}/photos
 */

export const FacebookApiService = {
  /**
   * Post to Facebook Page
   * @param {Object} accountConfig
   * @param {string} text
   * @param {Array<string>} mediaUrls
   */
  async postToPage(accountConfig, text, mediaUrls = []) {
    // If simulation mode or keys not set
    if (accountConfig.simulationMode || !accountConfig.pageAccessToken || !accountConfig.pageId) {
      await new Promise(resolve => setTimeout(resolve, 900));

      const mockPostId = `${accountConfig.pageId || '109283746501928'}_${Math.floor(1000000000 + Math.random() * 9000000000)}`;
      return {
        success: true,
        id: mockPostId,
        url: `https://facebook.com/${mockPostId}`,
        text: text,
        platform: 'facebook_page',
        timestamp: new Date().toISOString(),
        isSimulated: true,
      };
    }

    try {
      const pageId = accountConfig.pageId.trim();
      const token = accountConfig.pageAccessToken.trim();

      let endpoint = `https://graph.facebook.com/v20.0/${pageId}/feed`;
      const bodyParams = new URLSearchParams();
      bodyParams.append('access_token', token);
      bodyParams.append('message', text);

      // If single image URL is provided
      if (mediaUrls && mediaUrls.length > 0 && mediaUrls[0].startsWith('http')) {
        endpoint = `https://graph.facebook.com/v20.0/${pageId}/photos`;
        bodyParams.append('url', mediaUrls[0]);
        bodyParams.append('caption', text);
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        body: bodyParams,
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        throw new Error(data.error?.message || `Facebook Graph API error: ${response.statusText}`);
      }

      const postId = data.id || data.post_id;
      return {
        success: true,
        id: postId,
        url: `https://facebook.com/${postId}`,
        text: text,
        platform: 'facebook_page',
        timestamp: new Date().toISOString(),
        isSimulated: false,
      };
    } catch (error) {
      console.error('Facebook Page Post Error:', error);
      throw new Error(`Facebook Page dispatch failed: ${error.message}`);
    }
  },

  /**
   * Post to Facebook Personal Profile or open Facebook Share Dialog
   * @param {Object} accountConfig
   * @param {string} text
   * @param {Array<string>} mediaUrls
   */
  async postToProfile(accountConfig, text, mediaUrls = []) {
    if (accountConfig.simulationMode || !accountConfig.accessToken) {
      await new Promise(resolve => setTimeout(resolve, 750));
      const mockPostId = `fb_usr_${Math.floor(1000000000 + Math.random() * 9000000000)}`;
      return {
        success: true,
        id: mockPostId,
        url: `https://facebook.com/profile/posts/${mockPostId}`,
        text: text,
        platform: 'facebook_profile',
        timestamp: new Date().toISOString(),
        isSimulated: true,
      };
    }

    try {
      const response = await fetch('https://graph.facebook.com/v20.0/me/feed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          access_token: accountConfig.accessToken,
          message: text,
        }),
      });

      const data = await response.json();
      if (!response.ok || data.error) {
        throw new Error(data.error?.message || `Facebook Profile API error: ${response.statusText}`);
      }

      return {
        success: true,
        id: data.id,
        url: `https://facebook.com/${data.id}`,
        text: text,
        platform: 'facebook_profile',
        timestamp: new Date().toISOString(),
        isSimulated: false,
      };
    } catch (error) {
      console.error('Facebook Profile Post Error:', error);
      throw new Error(`Facebook Profile dispatch failed: ${error.message}`);
    }
  },

  /**
   * Test Page Access Token and fetch page info
   */
  async testPageConnection(accountConfig) {
    if (accountConfig.simulationMode || !accountConfig.pageAccessToken || !accountConfig.pageId) {
      await new Promise(resolve => setTimeout(resolve, 500));
      return { success: true, message: 'Facebook Page Simulation connected!' };
    }

    try {
      const pageId = accountConfig.pageId.trim();
      const token = accountConfig.pageAccessToken.trim();
      const res = await fetch(`https://graph.facebook.com/v20.0/${pageId}?fields=name,category,id,link&access_token=${token}`);
      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error?.message || 'Failed to authenticate Facebook Page');
      }

      return {
        success: true,
        page: data,
        message: `Connected to page "${data.name}" (ID: ${data.id})`,
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
};
