import * as Notifications from "expo-notifications";
import { useEffect, useState } from "react";
import { Platform } from "react-native";
import Constants from "expo-constants";
import { useAppSelector, useAppDispatch } from "@core/store/hooks";
import { useRegisterDeviceMutation } from "@features/settings/api/userApi";
import { setPushToken } from "@core/store/slices/sessionSlice";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export function usePushNotifications() {
  const user = useAppSelector((state) => state.session.user);
  const dispatch = useAppDispatch();
  const [registerDevice] = useRegisterDeviceMutation();
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
  const [notification, setNotification] = useState<Notifications.Notification | null>(null);

  useEffect(() => {
    if (!user) return;

    registerForPushNotificationsAsync().then(async (token) => {
      if (token) {
        setExpoPushToken(token);
        dispatch(setPushToken(token));
        try {
          await registerDevice({
            expoPushToken: token,
            platform: Platform.OS as "ios" | "android" | "web",
          }).unwrap();
          console.log("Device push token registered successfully with backend:", token);
        } catch (error) {
          console.error("Failed to register device token with backend:", error);
        }
      }
    });

    const notificationListener = Notifications.addNotificationReceivedListener(notification => {
      setNotification(notification);
    });

    const responseListener = Notifications.addNotificationResponseReceivedListener(response => {
      console.log(response);
    });

    return () => {
      notificationListener.remove();
      responseListener.remove();
    };
  }, [user, registerDevice, dispatch]);

  return { expoPushToken, notification };
}

async function registerForPushNotificationsAsync() {
  if (Platform.OS === "web") {
    return null;
  }

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C",
    });
  }

  // if (!Device.isDevice) {
  //   console.log("Must use physical device for Push Notifications");
  //   return null;
  // }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    console.log("Failed to get push token for push notification!");
    return null;
  }

  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ??
    Constants.easConfig?.projectId;

  try {
    const token = await Notifications.getExpoPushTokenAsync({
      projectId,
    });
    console.log(token);
    return token.data;
  } catch (error) {
    console.log("Error getting Expo push token:", error);
    return null;
  }
}
