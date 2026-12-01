import { Platform } from 'react-native';

interface CourierRequest {
  id: string;
  location: {
    latitude: number;
    longitude: number;
  };
  courierType: string;
  userId: string;
}

interface Courier {
  id: string;
  location: {
    latitude: number;
    longitude: number;
  };
  types: string[];
  isActive: boolean;
  lastNotificationTime?: number;
}

class NotificationService {
  private static instance: NotificationService;
  private notificationTimeouts: Map<string, NodeJS.Timeout> = new Map();

  static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  // Calculate distance between two points
  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  // Get eligible couriers sorted by distance
  private getEligibleCouriers(request: CourierRequest, allCouriers: Courier[]): Courier[] {
    const now = Date.now();
    
    return allCouriers
      .filter(courier => 
        courier.isActive && 
        courier.types.includes(request.courierType) &&
        (!courier.lastNotificationTime || now - courier.lastNotificationTime > 30 * 60 * 1000) // 30 minutes cooldown
      )
      .map(courier => ({
        ...courier,
        distance: this.calculateDistance(
          request.location.latitude,
          request.location.longitude,
          courier.location.latitude,
          courier.location.longitude
        )
      }))
      .sort((a, b) => a.distance - b.distance);
  }

  // Send notification to courier
  private async sendNotificationToCourier(courier: Courier, request: CourierRequest): Promise<boolean> {
    try {
      // Play custom notification sound
      this.playCustomNotificationSound();
      
      // Send push notification
      const notificationData = {
        title: 'Yeni Kurye Talebi! 🚀',
        body: `${request.courierType} talebi - ${courier.distance?.toFixed(1)}km uzaklıkta`,
        data: {
          requestId: request.id,
          courierType: request.courierType,
          distance: courier.distance,
          sound: 'fastbird_notification.mp3' // Custom sound file
        }
      };

      // Here you would integrate with your push notification service
      console.log('Sending notification to courier:', courier.id, notificationData);
      
      return true;
    } catch (error) {
      console.error('Failed to send notification:', error);
      return false;
    }
  }

  // Play custom notification sound
  private playCustomNotificationSound() {
    if (Platform.OS !== 'web') {
      // This would play our custom "mutlu haber gelmiş" melody
      // Implementation would use expo-av or react-native-sound
      console.log('🎵 Playing FastBird notification melody');
    }
  }

  // Main method to handle courier request notifications
  async sendCourierRequestNotifications(request: CourierRequest, allCouriers: Courier[]): Promise<void> {
    const eligibleCouriers = this.getEligibleCouriers(request, allCouriers);
    
    if (eligibleCouriers.length === 0) {
      console.log('No eligible couriers found for request:', request.id);
      return;
    }

    let currentCourierIndex = 0;
    const maxAttempts = Math.min(eligibleCouriers.length, 10); // Max 10 attempts

    const sendToNextCourier = async () => {
      if (currentCourierIndex >= maxAttempts) {
        console.log('No couriers accepted the request:', request.id);
        return;
      }

      const courier = eligibleCouriers[currentCourierIndex];
      console.log(`Sending notification to courier ${currentCourierIndex + 1}/${maxAttempts}:`, courier.id);

      // Update courier's last notification time
      courier.lastNotificationTime = Date.now();

      // Send notification
      const sent = await this.sendNotificationToCourier(courier, request);
      
      if (sent) {
        // Set 20-second timeout for response
        const timeoutId = setTimeout(() => {
          console.log('Courier did not respond in 20 seconds, trying next courier');
          currentCourierIndex++;
          sendToNextCourier();
        }, 20000); // 20 seconds

        // Store timeout ID for potential cancellation
        this.notificationTimeouts.set(`${request.id}-${courier.id}`, timeoutId);
      } else {
        // If notification failed, try next courier immediately
        currentCourierIndex++;
        sendToNextCourier();
      }
    };

    // Start the notification chain
    await sendToNextCourier();
  }

  // Cancel notification chain when courier accepts
  cancelNotificationChain(requestId: string, acceptedCourierId: string): void {
    // Clear all timeouts for this request
    for (const [key, timeoutId] of this.notificationTimeouts.entries()) {
      if (key.startsWith(requestId)) {
        clearTimeout(timeoutId);
        this.notificationTimeouts.delete(key);
      }
    }

    console.log(`Request ${requestId} accepted by courier ${acceptedCourierId}`);
  }

  // Mark courier as unavailable for a specific time
  blockCourierTemporarily(courierId: string, minutes: number = 30): void {
    // This would update the courier's status in your database
    console.log(`Courier ${courierId} blocked for ${minutes} minutes`);
  }
}

export default NotificationService;