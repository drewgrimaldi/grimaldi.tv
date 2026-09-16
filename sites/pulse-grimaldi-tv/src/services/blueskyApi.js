/**
 * Bluesky / AT Protocol Service
 * Official decentralized protocol API
 * 100% Free & Open API
 */

import { extractHashtags, extractUrls } from '../lib/utils';

export const BlueskyApiService = {
  /**
   * Post to Bluesky
   * @param {Object} accountConfig
   * @param {string} text
   * @param {Array<string>} mediaUrls
   */
  async post(accountConfig, text, mediaUrls = []) {
    if (accountConfig.simulationMode || !accountConfig.identifier || !accountConfig.appPassword) {
      await new Promise(resolve => setTimeout(resolve, 700));
      const mockPostId = `3k${Math.random().toString(36).substring(2, 8)}`;
      const cleanHandle = accountConfig.handle || 'grimalditv.bsky.social';

      return {
        success: true,
        id: `at://did:plc:mock/${mockPostId}`,
        url: `https://bsky.app/profile/${cleanHandle}/post/${mockPostId}`,
        text: text,
        platform: 'bluesky',
        timestamp: new Date().toISOString(),
        isSimulated: true,
      };
    }

    try {
      // 1. Create session
      const sessionRes = await fetch('https://bsky.social/xrpc/com.atproto.server.createSession', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: accountConfig.identifier.trim(),
          password: accountConfig.appPassword.trim(),
        }),
      });

      const session = await sessionRes.json();
      if (!sessionRes.ok) {
        throw new Error(session.message || 'Failed to authenticate with Bluesky');
      }

      // 2. Build facets for URLs and Hashtags
      const facets = [];
      const urls = extractUrls(text);
      urls.forEach(url => {
        const byteStart = new TextEncoder().encode(text.substring(0, text.indexOf(url))).length;
        const byteEnd = byteStart + new TextEncoder().encode(url).length;
        facets.push({
          index: { byteStart, byteEnd },
          features: [{ $type: 'app.bsky.richtext.facet#link', uri: url }],
        });
      });

      const hashtags = extractHashtags(text);
      hashtags.forEach(tag => {
        const tagText = tag.replace('#', '');
        const index = text.indexOf(tag);
        if (index >= 0) {
          const byteStart = new TextEncoder().encode(text.substring(0, index)).length;
          const byteEnd = byteStart + new TextEncoder().encode(tag).length;
          facets.push({
            index: { byteStart, byteEnd },
            features: [{ $type: 'app.bsky.richtext.facet#tag', tag: tagText }],
          });
        }
      });

      // 3. Create post record
      const postPayload = {
        repo: session.did,
        collection: 'app.bsky.feed.post',
        record: {
          $type: 'app.bsky.feed.post',
          text: text,
          createdAt: new Date().toISOString(),
          facets: facets.length > 0 ? facets : undefined,
        },
      };

      const recordRes = await fetch('https://bsky.social/xrpc/com.atproto.repo.createRecord', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.accessJwt}`,
        },
        body: JSON.stringify(postPayload),
      });

      const recordData = await recordRes.json();
      if (!recordRes.ok) {
        throw new Error(recordData.message || 'Failed to post on Bluesky');
      }

      const rkey = recordData.uri.split('/').pop();
      return {
        success: true,
        id: recordData.uri,
        url: `https://bsky.app/profile/${session.handle}/post/${rkey}`,
        text: text,
        platform: 'bluesky',
        timestamp: new Date().toISOString(),
        isSimulated: false,
      };
    } catch (error) {
      console.error('Bluesky Post Error:', error);
      throw new Error(`Bluesky dispatch failed: ${error.message}`);
    }
  },

  /**
   * Test connection credentials
   */
  async testConnection(accountConfig) {
    if (accountConfig.simulationMode || !accountConfig.identifier) {
      await new Promise(resolve => setTimeout(resolve, 400));
      return { success: true, message: 'Bluesky Simulation connected!' };
    }

    try {
      const res = await fetch('https://bsky.social/xrpc/com.atproto.server.createSession', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: accountConfig.identifier.trim(),
          password: accountConfig.appPassword.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Invalid Bluesky credentials');
      }

      return {
        success: true,
        handle: data.handle,
        message: `Connected to @${data.handle}`,
      };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
};
