import { Directory, File, Paths } from 'expo-file-system/next';
import * as FileSystem from 'expo-file-system/legacy';
import AsyncStorage from '@react-native-async-storage/async-storage';

const DOWNLOADS_METADATA_KEY = 'downloaded_videos';

interface VideoMetadata {
  videoId: string;
  title: string;
  localUri: string;
  downloadedAt: string;
  fileSize: number;
}

interface DownloadProgressData {
  totalBytesWritten: number;
  totalBytesExpectedToWrite: number;
}

export class VideoDownloadService {
  /**
   * Get the app's private downloads directory
   * This is accessible only within the app, not from device file manager
   */
  private static getDownloadsDirectory(): Directory {
    const downloadDirectory = new Directory(Paths.document, 'videos');

    return downloadDirectory;
  }

  /**
   * Get video file path in app's private storage
   */
  private static getVideoFile(videoId: string): File {
    return new File(Paths.document, `videos/${videoId}.mp4`);
  }

  /**
   * Initialize downloads directory
   */
  private static async ensureDirectoryExists(): Promise<void> {
    try {
      const dir = this.getDownloadsDirectory();
      if (!dir.exists) {
        await dir.create();
      }
    } catch (error) {
      console.error('Error creating downloads directory:', error);
      try {
        await this.getDownloadsDirectory().create();
      } catch (e) {
        console.error('Failed to create downloads directory:', e);
      }
    }
  }

  /**
   * Download a video permanently to app's private storage
   */
  static async downloadVideo(
    videoId: string,
    videoUrl: string,
    title: string,
    onProgress?: (percent: number) => void
  ): Promise<string> {
    try {
      // Check if already downloaded
      const downloaded = await this.isVideoDownloaded(videoId);
      if (downloaded) {
        const uri = await this.getLocalVideoUri(videoId);
        if (uri) {
          return uri;
        }
      }

      await this.ensureDirectoryExists();

      const file = this.getVideoFile(videoId);
      const fileUri = file.uri;

      // Use the legacy downloadResumable for progress tracking
      const callback = (downloadProgress: DownloadProgressData) => {
        const progress =
          (downloadProgress.totalBytesWritten / downloadProgress.totalBytesExpectedToWrite) * 100;
        onProgress?.(progress);
      };

      const downloadResumable = FileSystem.createDownloadResumable(videoUrl, fileUri, {}, callback);

      const result = await downloadResumable.downloadAsync();

      if (!result) {
        throw new Error('Download failed');
      }

      // Get file size
      let fileSize = 0;
      try {
        const fileInfo = await FileSystem.getInfoAsync(result.uri);
        if (fileInfo.exists && 'size' in fileInfo) {
          fileSize = fileInfo.size;
        }
      } catch (error) {
        console.warn('Could not get file size:', error);
      }

      // Save metadata
      const metadata: VideoMetadata = {
        videoId,
        title,
        localUri: result.uri,
        downloadedAt: new Date().toISOString(),
        fileSize,
      };

      await this.saveMetadata(metadata);

      return result.uri;
    } catch (error) {
      console.error('Error downloading video:', error);
      throw error;
    }
  }

  /**
   * Check if a video is downloaded
   */
  static async isVideoDownloaded(videoId: string): Promise<boolean> {
    try {
      const metadata = await this.getMetadata(videoId);
      if (!metadata) return false;

      const file = this.getVideoFile(videoId);
      if (file.exists) {
        return true;
      }

      // File doesn't exist, remove metadata
      await this.removeMetadata(videoId);
      return false;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get local video URI from app's private storage
   */
  static async getLocalVideoUri(videoId: string): Promise<string | null> {
    try {
      const metadata = await this.getMetadata(videoId);
      if (!metadata) return null;

      const file = this.getVideoFile(videoId);

      if (file.exists) {
        return file.uri;
      }

      // File doesn't exist, remove metadata
      await this.removeMetadata(videoId);
      return null;
    } catch (error) {
      return null;
    }
  }

  /**
   * Delete a downloaded video
   */
  static async deleteVideo(videoId: string): Promise<void> {
    try {
      const file = this.getVideoFile(videoId);

      if (file.exists) {
        await file.delete();
      }

      await this.removeMetadata(videoId);
    } catch (error) {
      console.error('Error deleting video:', error);
      throw error;
    }
  }

  /**
   * Get all downloaded videos
   */
  static async getAllDownloadedVideos(): Promise<VideoMetadata[]> {
    try {
      const metadataJson = await AsyncStorage.getItem(DOWNLOADS_METADATA_KEY);
      if (!metadataJson) return [];

      const allMetadata: Record<string, VideoMetadata> = JSON.parse(metadataJson);

      // Verify each video still exists
      const validVideos: VideoMetadata[] = [];

      for (const metadata of Object.values(allMetadata)) {
        try {
          const file = this.getVideoFile(metadata.videoId);
          if (file.exists) {
            validVideos.push(metadata);
          } else {
            // Remove metadata for non-existent files
            await this.removeMetadata(metadata.videoId);
          }
        } catch (error) {
          continue;
        }
      }

      return validVideos;
    } catch (error) {
      console.error('Error getting downloaded videos:', error);
      return [];
    }
  }

  /**
   * Get total storage used by downloads
   */
  static async getTotalStorageUsed(): Promise<number> {
    const videos = await this.getAllDownloadedVideos();
    return videos.reduce((total, video) => total + video.fileSize, 0);
  }

  /**
   * Format bytes to human readable format
   */
  static formatBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  }

  /**
   * Clear all downloads
   */
  static async clearAllDownloads(): Promise<void> {
    try {
      const dir = this.getDownloadsDirectory();
      if (dir.exists) {
        await dir.delete();
      }
      await AsyncStorage.removeItem(DOWNLOADS_METADATA_KEY);
    } catch (error) {
      console.error('Error clearing downloads:', error);
      throw error;
    }
  }

  /**
   * Get download info for display
   */
  static async getDownloadInfo(): Promise<{
    totalVideos: number;
    totalSize: number;
    formattedSize: string;
  }> {
    const videos = await this.getAllDownloadedVideos();
    const totalSize = videos.reduce((sum, v) => sum + v.fileSize, 0);

    return {
      totalVideos: videos.length,
      totalSize,
      formattedSize: this.formatBytes(totalSize),
    };
  }

  /**
   * Private: Save metadata
   */
  private static async saveMetadata(metadata: VideoMetadata): Promise<void> {
    const metadataJson = await AsyncStorage.getItem(DOWNLOADS_METADATA_KEY);
    const allMetadata: Record<string, VideoMetadata> = metadataJson ? JSON.parse(metadataJson) : {};

    allMetadata[metadata.videoId] = metadata;

    await AsyncStorage.setItem(DOWNLOADS_METADATA_KEY, JSON.stringify(allMetadata));
  }

  /**
   * Private: Get metadata for a specific video
   */
  private static async getMetadata(videoId: string): Promise<VideoMetadata | null> {
    const metadataJson = await AsyncStorage.getItem(DOWNLOADS_METADATA_KEY);
    if (!metadataJson) return null;

    const allMetadata: Record<string, VideoMetadata> = JSON.parse(metadataJson);
    return allMetadata[videoId] || null;
  }

  /**
   * Private: Remove metadata
   */
  private static async removeMetadata(videoId: string): Promise<void> {
    const metadataJson = await AsyncStorage.getItem(DOWNLOADS_METADATA_KEY);
    if (!metadataJson) return;

    const allMetadata: Record<string, VideoMetadata> = JSON.parse(metadataJson);
    delete allMetadata[videoId];

    await AsyncStorage.setItem(DOWNLOADS_METADATA_KEY, JSON.stringify(allMetadata));
  }
}
