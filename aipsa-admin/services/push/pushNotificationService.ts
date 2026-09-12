import { WatchAlert } from "../monitoring/contracts/watchAlert";
import { supabase } from "../extraction/repository/supabaseClient";

const EXPO_PUSH_URL =
  "https://exp.host/--/api/v2/push/send";

export class PushNotificationService {

  async sendWatchAlert(
    alert: Omit<WatchAlert, "id" | "createdAt" | "readAt">,
  ): Promise<void> {

    try {
      const { data: tokens, error: tokenError } =
        await supabase
          .from("push_device_tokens")
          .select("expo_push_token")
          .eq("user_id", alert.userId);

      if (tokenError) {
        console.error(
          "Push token lookup failed:",
          tokenError,
        );
        return;
      }

      if (!tokens || tokens.length === 0) {
        return;
      }

      const title =
        alert.alertType === "DEAL"
          ? "DealTrackr deal alert"
          : "DealTrackr stock alert";

      const body =
        alert.alertType === "DEAL"
          ? `Price dropped to ${alert.currency} ${alert.newPrice.toFixed(2)}.`
          : alert.selectedSize
            ? `Size ${alert.selectedSize} is out of stock.`
            : "Your watched product is out of stock.";

      const messages = tokens.map((token) => ({
        to: token.expo_push_token,
        sound: "default",
        title,
        body,
        data: {
          alertType: alert.alertType,
          watchId: alert.watchId,
          productUrl: alert.productUrl,
        },
      }));

      const response =
        await fetch(
          EXPO_PUSH_URL,
          {
            method: "POST",
            headers: {
              Accept: "application/json",
              "Accept-encoding": "gzip, deflate",
              "Content-Type": "application/json",
            },
            body: JSON.stringify(messages),
          },
        );

      if (!response.ok) {
        console.error(
          "Expo push request failed:",
          response.status,
        );
        return;
      }

      const result = await response.json();

      const tickets = Array.isArray(result?.data)
        ? result.data
        : [];

      const failedTickets = tickets.filter(
        (ticket: { status?: string }) =>
          ticket.status === "error",
      );

      if (failedTickets.length > 0) {
        console.error(
          "Expo push delivery returned errors:",
          failedTickets,
        );
      }

    } catch (error) {
      console.error(
        "Push notification delivery failed:",
        error,
      );
    }
  }

}
