import { View, Pressable, Alert, StyleSheet, Linking } from 'react-native';
import React, { useState, useRef, useEffect } from 'react';
import { VideoView, useVideoPlayer } from 'expo-video';
import {
  Play,
  Pause,
  Volume2,
  Maximize,
  CheckCircle2,
  Download,
  Trash2,
  ExternalLink,
} from 'lucide-react-native';
import WebView from 'react-native-webview';
import { Text } from '@/components/ui/text';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/atoms/card';
import { Progress } from '@/components/atoms/progress';
import { cn } from '@/lib/utils';
import { IContent } from '@/lib/types/course/Icontent.interface';
import { VideoType } from '@/lib/constants/video-type.enum';
import { VideoDownloadService } from '@/lib/service/video.service';

interface VideoContentProps {
  content: IContent;
  isComplete: boolean;
  onToggleComplete: () => void;
}

export const VideoContent = ({ content, isComplete, onToggleComplete }: VideoContentProps) => {
  const [youtubeError, setYoutubeError] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isDownloaded, setIsDownloaded] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [localUri, setLocalUri] = useState<string | null>(null);

  const completionTriggeredRef = useRef(false);

  // Determine video source
  const videoSource = localUri || content.videoUrl;

  // Initialize video player for uploaded videos
  const player = useVideoPlayer(
    content.videoType === VideoType.UPLOAD && videoSource ? videoSource : '',
    (player) => {
      player.loop = false;
    }
  );

  // Check if video is already downloaded
  useEffect(() => {
    checkIfDownloaded();
  }, [content._id]);

  const checkIfDownloaded = async () => {
    const downloaded = await VideoDownloadService.isVideoDownloaded(content._id);
    setIsDownloaded(downloaded);
    if (downloaded) {
      const uri = await VideoDownloadService.getLocalVideoUri(content._id);
      setLocalUri(uri);
    }
  };

  // Monitor video progress
  useEffect(() => {
    if (!player) return;

    const interval = setInterval(() => {
      const currentTime = player.currentTime;
      const totalDuration = player.duration;

      setProgress(currentTime);
      setDuration(totalDuration);

      // Auto-complete when 80% watched
      if (totalDuration > 0) {
        const watchPercentage = (currentTime / totalDuration) * 100;
        if (watchPercentage >= 80 && !completionTriggeredRef.current && !isComplete) {
          completionTriggeredRef.current = true;
          onToggleComplete();
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [player, isComplete, onToggleComplete]);

  // Update player source when localUri changes
  useEffect(() => {
    if (player && content.videoType === VideoType.UPLOAD) {
      const source = localUri || content.videoUrl;
      if (source) {
        player.replace(source);
      }
    }
  }, [localUri, content.videoUrl, player]);

  // Download handler
  const handleDownload = async () => {
    if (!content.videoUrl || content.videoType !== VideoType.UPLOAD) {
      Alert.alert('Error', 'Only uploaded videos can be downloaded');
      return;
    }

    try {
      setIsDownloading(true);
      const uri = await VideoDownloadService.downloadVideo(
        content._id,
        content.videoUrl,
        content.title,
        (progressPercent) => setDownloadProgress(progressPercent)
      );

      setLocalUri(uri);
      setIsDownloaded(true);
      Alert.alert('Success', 'Video downloaded successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to download video');
      console.error(error);
    } finally {
      setIsDownloading(false);
      setDownloadProgress(0);
    }
  };

  const handleDeleteDownload = async () => {
    Alert.alert('Delete Download', 'Are you sure you want to delete this downloaded video?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await VideoDownloadService.deleteVideo(content._id);
            setIsDownloaded(false);
            setLocalUri(null);
            Alert.alert('Success', 'Video deleted successfully');
          } catch (error) {
            Alert.alert('Error', 'Failed to delete video');
          }
        },
      },
    ]);
  };

  const handleOpenYouTube = async () => {
    if (content.videoUrl) {
      const supported = await Linking.canOpenURL(content.videoUrl);
      if (supported) {
        await Linking.openURL(content.videoUrl);
      } else {
        Alert.alert('Error', 'Cannot open YouTube app');
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getYouTubeVideoId = (url: string): string | null => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return match && match[2].length === 11 ? match[2] : null;
  };

  const renderVideoPlayer = () => {
    // YouTube Video
    if (content.videoType === VideoType.URL && content.videoUrl?.includes('youtube')) {
      const videoId = getYouTubeVideoId(content.videoUrl);
      if (!videoId) return null;

      // Show error message and "Open in YouTube" button if embedding fails
      if (youtubeError) {
        return (
          <View style={[styles.videoContainer, styles.errorContainer]}>
            <Text className="mb-4 text-center text-white">
              This video cannot be embedded. Click below to watch on YouTube.
            </Text>
            <Button onPress={handleOpenYouTube} variant="secondary">
              <View className="flex-row items-center gap-2">
                <ExternalLink size={20} />
                <Text>Open in YouTube</Text>
              </View>
            </Button>
          </View>
        );
      }

      return (
        <View style={styles.videoContainer}>
          <WebView
            style={styles.webview}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            allowsInlineMediaPlayback={true}
            mediaPlaybackRequiresUserAction={false}
            allowsFullscreenVideo={true}
            userAgent="Mozilla/5.0 (iPhone; CPU iPhone OS 14_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/14.0 Mobile/15E148 Safari/604.1"
            originWhitelist={['*']}
            source={{
              uri: `https://www.youtube.com/embed/${videoId}?playsinline=1&controls=1&rel=0&modestbranding=1&autoplay=0&enablejsapi=1&origin=https://www.youtube.com`,
            }}
            onMessage={(event) => {
              try {
                const data = JSON.parse(event.nativeEvent.data);

                if (data.type === 'progress') {
                  setProgress(data.current);
                  setDuration(data.total);

                  // Auto-complete at 80%
                  if (data.percent >= 80 && !completionTriggeredRef.current && !isComplete) {
                    completionTriggeredRef.current = true;
                    onToggleComplete();
                  }
                } else if (data.type === 'error') {
                  console.error('YouTube player error:', data.error);
                  setYoutubeError(true);
                }
              } catch (e) {
                console.error('Error parsing WebView message:', e);
              }
            }}
            onError={(syntheticEvent) => {
              const { nativeEvent } = syntheticEvent;
              console.error('WebView error:', nativeEvent);
              setYoutubeError(true);
            }}
            onHttpError={(syntheticEvent) => {
              console.error('HTTP Error:', syntheticEvent.nativeEvent);
              setYoutubeError(true);
            }}
          />
          {/* Fallback button overlay */}
          <View style={styles.youtubeButtonOverlay}>
            <Button onPress={handleOpenYouTube} variant="outline" size="sm">
              <View className="flex-row items-center gap-1">
                <ExternalLink size={16} />
                <Text className="text-xs">Open in YouTube</Text>
              </View>
            </Button>
          </View>
        </View>
      );
    }

    // S3 Uploaded Video or Local Downloaded Video
    if (!videoSource || !player) {
      return (
        <View style={[styles.videoContainer, styles.errorContainer]}>
          <Text className="text-center text-white">No video source available</Text>
        </View>
      );
    }

    return (
      <View style={styles.videoContainer}>
        <VideoView
          player={player}
          style={styles.video}
          allowsFullscreen
          allowsPictureInPicture
          contentFit="contain"
          nativeControls
        />
      </View>
    );
  };

  return (
    <View className="gap-4">
      {/* Video Player */}
      <Card className="overflow-hidden">{renderVideoPlayer()}</Card>

      {/* Download Controls (Only for uploaded videos) */}
      {content.videoType === VideoType.UPLOAD && (
        <Card>
          <CardContent className="p-4">
            <View className="gap-3">
              {!isDownloaded && !isDownloading && (
                <Button onPress={handleDownload} variant="outline">
                  <View className="flex-row items-center gap-2">
                    <Download size={20} />
                    <Text>Download for Offline</Text>
                  </View>
                </Button>
              )}

              {isDownloading && (
                <View className="gap-2">
                  <Text className="text-sm text-muted-foreground">
                    Downloading... {Math.round(downloadProgress)}%
                  </Text>
                  <Progress value={downloadProgress} className="h-2" />
                </View>
              )}

              {isDownloaded && (
                <View className="flex-row gap-2">
                  <View className="flex-1 flex-row items-center gap-2 rounded-md bg-green-50 p-3 dark:bg-green-950">
                    <CheckCircle2 size={20} className="text-green-600" />
                    <Text className="text-sm text-green-600">Downloaded</Text>
                  </View>
                  <Button onPress={handleDeleteDownload} variant="outline" size="icon">
                    <Trash2 size={20} className="text-destructive" />
                  </Button>
                </View>
              )}
            </View>
          </CardContent>
        </Card>
      )}

      {/* Video Info */}
      <Card>
        <CardContent className="p-4">
          <View className="flex-row items-start justify-between">
            <View>
              <Text className="mb-1 text-sm font-medium text-muted-foreground">Duration</Text>
              <Text className="text-2xl font-bold">{formatTime(duration)}</Text>
            </View>
            <View>
              <Text className="mb-1 text-sm font-medium text-muted-foreground">Current</Text>
              <Text className="text-2xl font-bold">{formatTime(duration)}</Text>
            </View>
            <View>
              <Text className="mb-1 text-sm font-medium text-muted-foreground">Progress</Text>
              <Text className="text-2xl font-bold">
                {((progress / duration) * 100 || 0).toFixed(0)}%
              </Text>
            </View>
          </View>
          <View className="mt-3">
            <Progress value={(progress / duration) * 100 || 0} className="h-2" />
          </View>
        </CardContent>
      </Card>

      {/* Description */}
      {content.description && (
        <Card>
          <CardContent className="p-4">
            <Text className="mb-2 font-semibold">About this video</Text>
            <Text className="leading-relaxed text-muted-foreground">{content.description}</Text>
          </CardContent>
        </Card>
      )}

      {/* Complete Button */}
      <Button
        onPress={onToggleComplete}
        className={cn('w-full', isComplete && 'bg-green-500 hover:bg-green-600')}>
        <View className="flex-row items-center gap-2">
          <CheckCircle2 size={20} className="text-primary-foreground" />
          <Text className="font-semibold text-primary-foreground">
            {isComplete ? 'Completed ✓' : 'Mark as Complete'}
          </Text>
        </View>
      </Button>
    </View>
  );
};

const styles = StyleSheet.create({
  videoContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: '#000',
  },
  video: {
    width: '100%',
    height: '100%',
  },
  webview: {
    width: '100%',
    height: '100%',
    backgroundColor: '#000',
  },
  errorContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  youtubeButtonOverlay: {
    position: 'absolute',
    top: 10,
    right: 10,
    zIndex: 10,
  },
});
