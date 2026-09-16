import { StorageService } from './storage';
import { XApiService } from './xApi';
import { FacebookApiService } from './facebookApi';
import { BlueskyApiService } from './blueskyApi';
import { WebhookApiService } from './webhookApi';
import { generateId } from '../lib/utils';

export const DispatchManager = {
  /**
   * Dispatch a post to all selected platforms simultaneously
   * @param {Object} postData { content, media, targets }
   * @returns {Promise<Object>} Completed post record
   */
  async dispatchPost({ content, media = [], targets = [] }) {
    if (!content || !content.trim()) {
      throw new Error('Post content cannot be empty');
    }
    if (!targets || targets.length === 0) {
      throw new Error('Please select at least one platform to publish to');
    }

    const accounts = StorageService.getAccounts();
    const results = {};
    const promises = [];

    // Dispatch in parallel
    for (const target of targets) {
      const accountConfig = accounts[target];
      if (!accountConfig) continue;

      const promise = (async () => {
        try {
          let res;
          switch (target) {
            case 'twitter':
              res = await XApiService.postTweet(accountConfig, content, media);
              break;
            case 'facebook_page':
              res = await FacebookApiService.postToPage(accountConfig, content, media);
              break;
            case 'facebook_profile':
              res = await FacebookApiService.postToProfile(accountConfig, content, media);
              break;
            case 'bluesky':
              res = await BlueskyApiService.post(accountConfig, content, media);
              break;
            case 'webhook':
              res = await WebhookApiService.post(accountConfig, content, media, targets);
              break;
            default:
              throw new Error(`Unsupported platform: ${target}`);
          }
          results[target] = { status: 'success', ...res };
        } catch (err) {
          results[target] = { status: 'error', error: err.message };
        }
      })();

      promises.push(promise);
    }

    await Promise.allSettled(promises);

    // Determine overall status
    const allSuccessful = Object.values(results).every(r => r.status === 'success');
    const anySuccessful = Object.values(results).some(r => r.status === 'success');

    const historyRecord = {
      id: generateId(),
      content: content,
      media: media,
      targets: targets,
      results: results,
      timestamp: new Date().toISOString(),
      status: allSuccessful ? 'published' : anySuccessful ? 'partial' : 'failed',
    };

    // Save to history
    StorageService.addHistoryItem(historyRecord);

    return historyRecord;
  },

  /**
   * Schedule a post for future execution
   */
  schedulePost({ content, media = [], targets = [], scheduledFor }) {
    if (!content || !content.trim()) {
      throw new Error('Post content cannot be empty');
    }
    if (!targets || targets.length === 0) {
      throw new Error('Please select at least one platform');
    }
    if (!scheduledFor) {
      throw new Error('Please select a scheduled date and time');
    }

    const scheduledItem = {
      id: generateId(),
      content: content,
      media: media,
      targets: targets,
      scheduledFor: scheduledFor,
      createdAt: new Date().toISOString(),
    };

    StorageService.addScheduledItem(scheduledItem);
    return scheduledItem;
  },

  /**
   * Check and auto-dispatch due scheduled posts
   */
  async processDueScheduledPosts(onPostDispatched) {
    const scheduled = StorageService.getScheduled();
    const now = new Date();
    const duePosts = scheduled.filter(item => new Date(item.scheduledFor) <= now);

    for (const post of duePosts) {
      try {
        const historyRecord = await this.dispatchPost({
          content: post.content,
          media: post.media,
          targets: post.targets,
        });

        // Remove from scheduled queue
        StorageService.removeScheduledItem(post.id);

        if (onPostDispatched) {
          onPostDispatched(historyRecord);
        }
      } catch (e) {
        console.error('Error auto-dispatching scheduled post:', post.id, e);
      }
    }
  }
};
