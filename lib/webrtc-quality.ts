export type NetworkQuality = 'excellent' | 'good' | 'fair' | 'poor' | 'critical';

export interface QualityMetrics {
  packetLoss: number;
  rtt: number;
  jitter: number;
  bitrate: number;
  quality: NetworkQuality;
}

export interface AdaptiveSettings {
  width: number;
  height: number;
  frameRate: number;
  bitrate: number;
}

const QUALITY_PROFILES: Record<NetworkQuality, AdaptiveSettings> = {
  excellent: { width: 1920, height: 1080, frameRate: 30, bitrate: 4000000 },
  good: { width: 1280, height: 720, frameRate: 30, bitrate: 2500000 },
  fair: { width: 1280, height: 720, frameRate: 25, bitrate: 1500000 },
  poor: { width: 854, height: 480, frameRate: 25, bitrate: 800000 },
  critical: { width: 640, height: 360, frameRate: 20, bitrate: 500000 },
};

export class NetworkQualityMonitor {
  private pc: RTCPeerConnection;
  private onQualityChange: (quality: NetworkQuality, metrics: QualityMetrics) => void;
  private intervalId: NodeJS.Timeout | null = null;
  private lastQuality: NetworkQuality = 'excellent';
  private previousStats: RTCStatsReport | null = null;
  private previousTimestamp: number = 0;

  constructor(
    peerConnection: RTCPeerConnection,
    onQualityChange: (quality: NetworkQuality, metrics: QualityMetrics) => void
  ) {
    this.pc = peerConnection;
    this.onQualityChange = onQualityChange;
  }

  start(intervalMs: number = 2000): void {
    this.intervalId = setInterval(async () => {
      await this.checkQuality();
    }, intervalMs);
  }

  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  private async checkQuality(): Promise<void> {
    try {
      const stats = await this.pc.getStats();
      const currentTimestamp = Date.now();

      let packetLoss = 0;
      let rtt = 0;
      let jitter = 0;
      let bitrate = 0;

      stats.forEach((report) => {
        if (report.type === 'outbound-rtp' && report.kind === 'video') {
          if (report.packetsLost !== undefined && report.packetsSent !== undefined) {
            packetLoss = report.packetsSent > 0
              ? (report.packetsLost / (report.packetsSent + report.packetsLost)) * 100
              : 0;
          }

          if (this.previousStats && this.previousTimestamp) {
            const prevReport = Array.from(this.previousStats.values()).find(
              (r: any) => r.type === 'outbound-rtp' && r.kind === 'video' && r.ssrc === report.ssrc
            );

            if (prevReport) {
              const timeDiff = (currentTimestamp - this.previousTimestamp) / 1000;
              const bytesDiff = (report.bytesSent || 0) - (prevReport.bytesSent || 0);
              bitrate = (bytesDiff * 8) / timeDiff;
            }
          }
        }

        if (report.type === 'remote-inbound-rtp' && report.kind === 'video') {
          rtt = report.roundTripTime ? report.roundTripTime * 1000 : 0;
          jitter = report.jitter || 0;
        }

        if (report.type === 'candidate-pair' && report.state === 'succeeded') {
          if (report.currentRoundTripTime !== undefined) {
            rtt = report.currentRoundTripTime * 1000;
          }
        }
      });

      this.previousStats = stats;
      this.previousTimestamp = currentTimestamp;

      const quality = this.calculateQuality(packetLoss, rtt, jitter, bitrate);

      const metrics: QualityMetrics = {
        packetLoss,
        rtt,
        jitter,
        bitrate,
        quality,
      };

      if (quality !== this.lastQuality) {
        this.lastQuality = quality;
        this.onQualityChange(quality, metrics);
      }
    } catch (error) {
      console.error('Error checking quality:', error);
    }
  }

  private calculateQuality(
    packetLoss: number,
    rtt: number,
    jitter: number,
    bitrate: number
  ): NetworkQuality {
    let score = 100;

    if (packetLoss > 10) score -= 40;
    else if (packetLoss > 5) score -= 30;
    else if (packetLoss > 2) score -= 15;
    else if (packetLoss > 0.5) score -= 5;

    if (rtt > 500) score -= 30;
    else if (rtt > 300) score -= 20;
    else if (rtt > 150) score -= 10;
    else if (rtt > 80) score -= 5;

    if (jitter > 50) score -= 20;
    else if (jitter > 30) score -= 10;
    else if (jitter > 15) score -= 5;

    if (score >= 85) return 'excellent';
    if (score >= 70) return 'good';
    if (score >= 50) return 'fair';
    if (score >= 30) return 'poor';
    return 'critical';
  }

  getRecommendedSettings(quality: NetworkQuality): AdaptiveSettings {
    return QUALITY_PROFILES[quality];
  }

  async applyAdaptiveSettings(stream: MediaStream, quality: NetworkQuality): Promise<void> {
    const settings = this.getRecommendedSettings(quality);
    const videoTrack = stream.getVideoTracks()[0];

    if (!videoTrack) return;

    try {
      await videoTrack.applyConstraints({
        width: { ideal: settings.width },
        height: { ideal: settings.height },
        frameRate: { ideal: settings.frameRate },
      });

      const sender = this.pc.getSenders().find((s) => s.track?.kind === 'video');
      if (sender) {
        const parameters = sender.getParameters();
        if (parameters.encodings && parameters.encodings.length > 0) {
          parameters.encodings[0].maxBitrate = settings.bitrate;
          await sender.setParameters(parameters);
        }
      }
    } catch (error) {
      console.error('Error applying adaptive settings:', error);
    }
  }
}

export function getQualityLabel(quality: NetworkQuality): string {
  const labels: Record<NetworkQuality, string> = {
    excellent: 'Excellent',
    good: 'Good',
    fair: 'Fair',
    poor: 'Poor',
    critical: 'Critical',
  };
  return labels[quality];
}

export function getQualityColor(quality: NetworkQuality): string {
  const colors: Record<NetworkQuality, string> = {
    excellent: 'text-green-600',
    good: 'text-green-500',
    fair: 'text-yellow-500',
    poor: 'text-orange-500',
    critical: 'text-red-600',
  };
  return colors[quality];
}
