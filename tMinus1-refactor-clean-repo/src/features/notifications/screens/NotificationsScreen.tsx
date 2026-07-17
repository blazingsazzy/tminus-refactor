import { Colors } from "@shared/theme/colors";
import { formatErrorMessage } from "@shared/utils/helpers";
import { NotificationData } from "@shared/types";
import {
  HomeNotificationEmptySvg,
  Property1FilterSvg,
} from "@shared/components/icons";
import { AppText } from "@shared/components/app-text";
import { AppScreenView } from "@shared/components/app-view";
import TabHeader from "@shared/components/tab-header";
import {
  useGetNotificationsQuery,
  useMarkAllNotificationsAsReadMutation,
} from "@features/settings/api/userApi";
import { FlatList, View } from "react-native";
import Toast from "react-native-toast-message";

export default function Notification() {
  const { data, isLoading, refetch } = useGetNotificationsQuery();
  const [markAllAsRead] = useMarkAllNotificationsAsReadMutation();

  const notifications = data?.data ?? [];

  const _markAllAsRead = async () => {
    try {
      await markAllAsRead().unwrap();
      await refetch();
    } catch (e) {
      const error = formatErrorMessage(e);

      Toast.show({
        type: "error",
        text1: error.error,
        text2: error.message,
      });
    }
  };

  return (
    <AppScreenView
      hasSafeArea={false}
      useViewAsScrollView
      header={
        <View>
          <TabHeader />
          <View
            style={{
              alignItems: "center",
              paddingHorizontal: 20,
              paddingVertical: 24,
              paddingBottom: 12,
              marginBottom: 12,
              flexDirection: "row",
              borderBottomWidth: 1,
              borderColor: Colors.hairlineBorder,
              gap: 10,
            }}
          >
            <AppText
              color={Colors.onSecondary}
              size={18}
              variant="bold"
              style={{ flex: 1 }}
            >
              Notifications
            </AppText>
            <AppText onPress={_markAllAsRead} color={Colors.outlined}>Mark all as read</AppText>
            <Property1FilterSvg />
          </View>
        </View>
      }
      padding={{ horizontal: 20 }}
    >
      <FlatList
        onRefresh={refetch}
        refreshing={isLoading}
        data={notifications}
        ItemSeparatorComponent={() => (
          <View
            style={{
              height: 1,
              borderWidth: 1,
              borderColor: Colors.hairlineBorder,
              marginVertical: 16,
            }}
          />
        )}
        ListEmptyComponent={
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              height: "100%",
              gap: 12,
            }}
          >
            <HomeNotificationEmptySvg />
            <AppText color={Colors.onSecondary} variant="bold">
              You have no notifications
            </AppText>
          </View>
        }
        renderItem={({ item }) => <NotificationItem item={item} />}
      />
    </AppScreenView>
  );
}

function NotificationItem({ item }: { item: NotificationData }) {
  let color = Colors.primary;
  switch (item.type) {
    case "kyc":
      color = Colors.error;
      break;
    case "warning":
      color = "#D5BB5E";
      break;
    default:
      color = Colors.primary;
  }
  return (
    <View style={{ gap: 8 }}>
      <View style={{ gap: 8, flexDirection: "row", alignItems: "center" }}>
        <AppText color={Colors.text} variant="bold">
          {item.title}
        </AppText>
        <View
          style={{
            borderRadius: 100,
            width: 13,
            height: 13,
            backgroundColor: color,
          }}
        ></View>
      </View>
      <AppText
        color={Colors.outlined}
        numberOfLines={1}
        style={{ textOverflow: "ellipsis" }}
      >
        {item.body}
      </AppText>
    </View>
  );
}
