import { AppText } from "@shared/components/app-text";
import { Alert, Dimensions, Pressable, ScrollView, View } from "react-native";
import { useEffect, useRef, useState } from "react";
import { Colors } from "@shared/theme/colors";
import { AppButton } from "@shared/components/app-button";
import { AppTextInput } from "@shared/components/app-text-input";
import {
  useSubmitKycMutation,
  useUploadKycFileMutation,
} from "@features/auth/api/authApi";
import Toast from "react-native-toast-message";
import { formatErrorMessage } from "@shared/utils/helpers";
import { Control, useForm, UseFormSetValue, useWatch } from "react-hook-form";
import { KycFormData, KycScmema } from "@shared/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { AppDropdown } from "@shared/components/app-dropdown";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { router } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { Image } from "expo-image";
import { useAppSelector } from "@core/store/hooks";

export type KycStage =
  | "identity"
  | "documentUpload"
  | "selfieUpload"
  | "review"
  | "resultSuccess"
  | "resultFailed"
  | "resultPending";

export type KYCVerificationViewProps = {
  initialStage?: KycStage;
};

const { width } = Dimensions.get("window");

const flow: KycStage[] = [
  "identity",
  "documentUpload",
  "selfieUpload",
  "review",
];

const stageMap: Record<KycStage, number> = {
  identity: 0,
  documentUpload: 1,
  selfieUpload: 2,
  review: 3,
  resultSuccess: 4,
  resultFailed: 4,
  resultPending: 4,
};

const indicatorMap: Record<KycStage, number> = {
  identity: 0,

  documentUpload: 1,
  selfieUpload: 1,

  review: 2,

  resultSuccess: 2,
  resultFailed: 2,
  resultPending: 2,
};

const stageTitleMap: Record<KycStage, string> = {
  identity: "Verify to unlock limits",
  documentUpload: "Upload your document",
  selfieUpload: "Upload your selfie",
  review: "Review submission",
  resultSuccess: "Verification approved",
  resultFailed: "Review needs attention",
  resultPending: "Review in progress",
};

const stageSubtitleMap: Record<KycStage, string> = {
  identity:
    "Complete identity verification from inside the app before high-value trading or withdrawals.",
  documentUpload:
    "Use a clear photo. All corners should be visible and text readable.",
  selfieUpload:
    "Take a clear selfie so compliance can compare your face with your document.",
  review: "Check the details and files before sending them for admin review.",
  resultSuccess: "Your account limits have been upgraded.",
  resultFailed: "Compliance could not approve your submission yet.",
  resultPending: "Your identity submission has been sent for manual review.",
};

const stageButtonMap: Record<KycStage, string> = {
  identity: "Continue",
  documentUpload: "Continue",
  selfieUpload: "Continue",
  review: "Submit for review",
  resultSuccess: "Start a trade",
  resultFailed: "Resubmit documents",
  resultPending: "Back to Home",
};

const documentTypeMap: Record<string, string> = {
  drivers_license: "Driver License",
  national_id: "National ID",
  passport: "Passport",
};

export default function KYCVerificationView({
  initialStage = "identity",
}: KYCVerificationViewProps) {
  const scrollRef = useRef<ScrollView>(null);
  const [stage, setStage] = useState<KycStage>(initialStage);
  const [submit, { isLoading: isSubmitting }] = useSubmitKycMutation();
  const [uploadFile] = useUploadKycFileMutation();
  const [isUploading, setIsUploading] = useState(false);

  const { control, getValues, setValue } = useForm<KycFormData>({
    resolver: zodResolver(KycScmema),
    defaultValues: {
      legalName: "",
      country: "Nigeria",
      documentNumber: "",
      documentImageUrl: "",
      documentBackImageUrl: "",
      selfieImageUrl: "",
    },
  });

  const values = useWatch({ control });

  useEffect(() => {
    const index = stageMap[stage] ?? 0;

    scrollRef.current?.scrollTo({
      x: index * width,
      animated: true,
    });
  }, [stage]);

  const uploadImage = async (
    uri: string,
    kind: "document_front" | "document_back" | "selfie",
  ): Promise<string> => {
    const formData = new FormData();
    formData.append("documentKind", kind);
    formData.append("file", {
      uri: uri,
      name: `kyc-${kind}.jpg`,
      type: "image/jpeg",
    } as any);

    const response = await uploadFile(formData).unwrap();

    if (response.data && response.data.publicUrl) {
      return response.data.publicUrl;
    }

    throw new Error("Upload response missing public URL");
  };

  const onButtonPress = async () => {
    const currentIndex = flow.indexOf(stage);

    if (stage === "resultPending" || stage === "resultSuccess") {
      router.dismissTo("/(tab)/home");
      return;
    }

    if (currentIndex < flow.length - 1) {
      if (stage === "identity") {
        if (
          !values.legalName ||
          !values.country ||
          !values.documentNumber ||
          !values.documentType
        ) {
          Toast.show({
            type: "error",
            text1: "Validation Error",
            text2: "Please fill all identity fields",
          });
          return;
        }
      }
      if (stage === "documentUpload") {
        if (!values.documentImageUrl || !values.documentBackImageUrl) {
          Toast.show({
            type: "error",
            text1: "Validation Error",
            text2: "Please upload both front and back of your document",
          });
          return;
        }
      }
      if (stage === "selfieUpload") {
        if (!values.selfieImageUrl) {
          Toast.show({
            type: "error",
            text1: "Validation Error",
            text2: "Please upload your selfie",
          });
          return;
        }
      }
      setStage(flow[currentIndex + 1]);
      return;
    }

    try {
      setIsUploading(true);
      const formValues = getValues();

      const [frontUrl, backUrl, selfieUrl] = await Promise.all([
        uploadImage(formValues.documentImageUrl!, "document_front"),
        uploadImage(formValues.documentBackImageUrl!, "document_back"),
        uploadImage(formValues.selfieImageUrl!, "selfie"),
      ]);

      await submit({
        country: formValues.country,
        selfieImageUrl: selfieUrl,
        documentImageUrl: frontUrl,
        documentBackImageUrl: backUrl,
        documentNumber: formValues.documentNumber,
        legalName: formValues.legalName,
        documentType: formValues.documentType,
      }).unwrap();
      setStage("resultPending");
    } catch (e) {
      const error = formatErrorMessage(e);
      Toast.show({ type: "error", text1: error.error, text2: error.message });
    } finally {
      setIsUploading(false);
    }
  };

  const progressIndex = indicatorMap[stage] ?? 0;

  return (
    <View>
      <View style={{ paddingHorizontal: 20 }}>
        <StageHeader
          title={stageTitleMap[stage]}
          subtitle={stageSubtitleMap[stage]}
        />
        <StageIndicator index={progressIndex} />
      </View>

      <View style={{ flex: 1 }}>
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          scrollEnabled={false}
          showsHorizontalScrollIndicator={false}
        >
          <View style={{ width }}>
            <IdentityStage control={control as any} />
          </View>

          <View style={{ width }}>
            <UploadDocumentStage
              control={control as any}
              setValue={setValue as any}
            />
          </View>

          <View style={{ width }}>
            <SelfieUploadStage
              control={control as any}
              setValue={setValue as any}
            />
          </View>

          <View style={{ width }}>
            <ReviewStage control={control as any} />
          </View>

          <View style={{ width }}>
            <ResultStage stage={stage} />
          </View>
        </ScrollView>
      </View>
      <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
        <AppButton
          disabled={isSubmitting || isUploading}
          onPress={onButtonPress}
          variant={stage === "resultFailed" ? "error" : "default"}
          loading={isSubmitting || isUploading}
        >
          {stageButtonMap[stage]}
        </AppButton>
      </View>
    </View>
  );
}

function IdentityStage({ control }: { control: Control }) {
  return (
    <View style={{ flex: 1, gap: 16, marginHorizontal: 20 }}>
      <AppTextInput
        placeholder="Legal Name"
        control={control}
        name="legalName"
      />
      <AppDropdown
        options={[{ label: "Nigeria", value: "nigeria" }]}
        placeholder="Document type"
        control={control}
        name="country"
      />
      <AppDropdown
        options={[
          { label: "Passport", value: "passport" },
          { label: "Driver's License", value: "drivers_license" },
          { label: "National ID Card", value: "national_id" },
        ]}
        placeholder="Document type"
        control={control}
        name="documentType"
      />
      <AppTextInput
        placeholder="Document number"
        control={control}
        name="documentNumber"
      />
      <View
        style={{
          marginTop: 56,
          marginBottom: 96,
        }}
      >
        <InfoCard
          withIcon={
            <View
              style={{
                alignItems: "center",
                justifyContent: "center",
                width: 24,
                height: 24,
                borderRadius: 12,
                backgroundColor: Colors.withOp("#DB9E38", 0.35),
              }}
            >
              <AppText color="#DB9E38" size={16}>
                !
              </AppText>
            </View>
          }
          body="Mismatched details can delay approval or require resubmission."
        />
      </View>
    </View>
  );
}

function UploadDocumentStage({
  control,
  setValue,
}: {
  control: Control<KycFormData>;
  setValue: UseFormSetValue<KycFormData>;
}) {
  const [view, setView] = useState<"front" | "back">("front");
  const documentImageUrl = useWatch({
    control,
    name: "documentImageUrl",
  });
  const documentBackImageUrl = useWatch({
    control,
    name: "documentBackImageUrl",
  });

  const currentImage =
    view === "front" ? documentImageUrl : documentBackImageUrl;

  const handleImageSelection = async (source: "camera" | "gallery") => {
    const options: ImagePicker.ImagePickerOptions = {
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
      base64: true,
    };

    let result: ImagePicker.ImagePickerResult;

    if (source === "camera") {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission Denied",
          "Camera permission is required to take photos.",
        );
        return;
      }
      result = await ImagePicker.launchCameraAsync(options);
    } else {
      result = await ImagePicker.launchImageLibraryAsync(options);
    }

    if (!result.canceled && result.assets[0].uri) {
      const uri = result.assets[0].uri;
      if (view === "front") {
        setValue("documentImageUrl", uri);
      } else {
        setValue("documentBackImageUrl", uri);
      }
    }
  };

  const pickImage = () => {
    Alert.alert(
      "Select Image Source",
      "Choose how you want to upload your document",
      [
        { text: "Camera", onPress: () => handleImageSelection("camera") },
        { text: "Gallery", onPress: () => handleImageSelection("gallery") },
        { text: "Cancel", style: "cancel" },
      ],
    );
  };

  return (
    <View style={{ gap: 16, marginHorizontal: 20 }}>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          backgroundColor: Colors.secondary,
          borderRadius: 8,
          padding: 4,
        }}
      >
        <TabButton
          label="Front"
          active={view === "front"}
          onPress={() => setView("front")}
        />
        <TabButton
          label="Back"
          active={view === "back"}
          onPress={() => setView("back")}
        />
      </View>

      <Pressable
        onPress={pickImage}
        style={{
          height: 220,
          borderRadius: 12,
          backgroundColor: Colors.background,
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
        }}
      >
        {currentImage ? (
          <>
            <Image
              source={{ uri: currentImage }}
              style={{ width: "100%", height: "100%" }}
            />
            <View
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                backgroundColor: "rgba(0,0,0,0.5)",
                paddingVertical: 8,
                alignItems: "center",
              }}
            >
              <AppText size={12} color={Colors.onSecondary} variant="bold">
                Tap to change {view} photo
              </AppText>
            </View>
          </>
        ) : (
          <>
            <AppText variant="bold">
              Tap to upload {view === "front" ? "front" : "back"} of document
            </AppText>
            <AppText style={{ marginTop: 6 }} color={Colors.onSecondary}>
              Take a clear photo or upload from gallery
            </AppText>
          </>
        )}
      </Pressable>

      <View
        style={{
          padding: 20,
          paddingHorizontal: 16,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          borderRadius: 10,
          backgroundColor: Colors.background,
        }}
      >
        <AppText variant="bold">Accepted formats</AppText>
        <AppText style={{ marginTop: 4 }} color={Colors.onSurface}>
          JPG, PNG
        </AppText>
      </View>
    </View>
  );
}

function SelfieUploadStage({
  control,
  setValue,
}: {
  control: Control<KycFormData>;
  setValue: UseFormSetValue<KycFormData>;
}) {
  const selfieImageUrl = useWatch({ control, name: "selfieImageUrl" });

  const handleImageSelection = async (source: "camera" | "gallery") => {
    const options: ImagePicker.ImagePickerOptions = {
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
      base64: true,
    };

    let result: ImagePicker.ImagePickerResult;

    if (source === "camera") {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== "granted") {
        Alert.alert(
          "Permission Denied",
          "Camera permission is required to take photos.",
        );
        return;
      }
      result = await ImagePicker.launchCameraAsync(options);
    } else {
      result = await ImagePicker.launchImageLibraryAsync(options);
    }

    if (!result.canceled && result.assets[0].uri) {
      setValue("selfieImageUrl", result.assets[0].uri);
    }
  };

  const pickImage = () => {
    Alert.alert(
      "Select Image Source",
      "Choose how you want to upload your selfie",
      [
        { text: "Camera", onPress: () => handleImageSelection("camera") },
        { text: "Gallery", onPress: () => handleImageSelection("gallery") },
        { text: "Cancel", style: "cancel" },
      ],
    );
  };

  return (
    <View style={{ marginHorizontal: 20, gap: 24 }}>
      <Pressable
        onPress={pickImage}
        style={{
          height: 220,
          borderRadius: 12,
          backgroundColor: Colors.background,
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
        }}
      >
        {selfieImageUrl ? (
          <>
            <Image
              source={{ uri: selfieImageUrl }}
              style={{ width: "100%", height: "100%" }}
            />
            <View
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                backgroundColor: "rgba(0,0,0,0.5)",
                paddingVertical: 8,
                alignItems: "center",
              }}
            >
              <AppText size={12} color={Colors.onPrimary} variant="bold">
                Tap to change selfie
              </AppText>
            </View>
          </>
        ) : (
          <>
            <FontAwesome6
              name="camera"
              size={40}
              color={Colors.onSurface}
              style={{ marginBottom: 12 }}
            />
            <AppText variant="bold">Tap to take or upload a selfie</AppText>
          </>
        )}
      </Pressable>

      <View style={{ gap: 12 }}>
        {[
          "Good Lighting",
          "No sunglasses or masks",
          "Use your own document",
        ].map((item, index) => (
          <SelfiePreparationCard key={index} content={item} />
        ))}
      </View>
    </View>
  );
}

function ReviewStage({ control }: { control: Control<KycFormData> }) {
  const values = useWatch({ control });
  return (
    <View style={{ marginHorizontal: 20, gap: 32 }}>
      <View style={{ gap: 12 }}>
        <ReviewInfoCard title="Legal name" subtitle={values.legalName || ""} />
        <ReviewInfoCard title="Country" subtitle={values.country || ""} />
        <ReviewInfoCard
          title="Document"
          subtitle={documentTypeMap[values.documentType ?? ""] || ""}
        />
        <ReviewInfoCard
          title="Document (Front)"
          subtitle={values.documentImageUrl ? "Uploaded" : "Not uploaded"}
        />
        <ReviewInfoCard
          title="Document (Back)"
          subtitle={values.documentBackImageUrl ? "Uploaded" : "Not uploaded"}
        />
        <ReviewInfoCard
          title="Selfie image"
          subtitle={values.selfieImageUrl ? "Uploaded" : "Not uploaded"}
        />
      </View>
      <InfoCard body="After submission your status changes to pending and trade/withdraw remain locked until approved." />
    </View>
  );
}

function ResultStage({ stage }: { stage: KycStage }) {
  const user = useAppSelector((s) => s.session.user);

  console.log(user);
  const isSuccess = stage === "resultSuccess";
  const isFailed = stage === "resultFailed";

  const config = {
    icon: "ellipsis",
    color: "#DB9E38",
    bgColor: "#DB9E382E",
    title: "Pending Review",
    subtitle:
      "You can browse markets while we review your documents. Trading and withdrawals stay locked.",
  };

  if (isSuccess) {
    config.icon = "check";
    config.color = Colors.success;
    config.bgColor = Colors.withOp(Colors.success, 0.2);
    config.title = "Verification Approved";
    config.subtitle =
      "Congratulations! Your identity has been verified. You can now start trading and withdrawing.";
  } else if (isFailed) {
    config.icon = "exclamation";
    config.color = Colors.error;
    config.bgColor = Colors.withOp(Colors.error, 0.2);
    config.title = "Verification Failed";
    config.subtitle =
      "Your request was rejected. Make sure document provided are valid";
  }

  return (
    <View style={{ paddingHorizontal: 20 }}>
      <View
        style={{
          alignItems: "center",
          gap: 12,
          paddingHorizontal: 20,
          paddingBottom: 80,
        }}
      >
        <View
          style={{
            backgroundColor: config.bgColor,
            width: 150,
            height: 150,
            borderRadius: 100,
            padding: 28,
          }}
        >
          <View
            style={{
              justifyContent: "center",
              alignItems: "center",
              backgroundColor: Colors.background,
              height: "100%",
              width: "100%",
              borderRadius: 100,
            }}
          >
            <FontAwesome6
              name={config.icon as any}
              size={32}
              color={config.color}
            />
          </View>
        </View>
        <AppText size={24} variant="bold" color={Colors.onSecondary}>
          {config.title}
        </AppText>
        <AppText
          size={14}
          variant="regular"
          style={{ textAlign: "center" }}
          color={Colors.outlined}
        >
          {config.subtitle}
        </AppText>
      </View>
      <View style={{ gap: 16 }}>
        <ReviewInfoCard
          title="Current level"
          subtitle={isSuccess ? "Verified" : isFailed ? "Level 0" : "Review"}
        />
        <ReviewInfoCard
          title="Sandbox Deposit"
          subtitle={isSuccess ? "Unlimited" : "$250 max"}
        />
      </View>
    </View>
  );
}

function StageHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <View style={{ gap: 8 }}>
      <AppText size={20} variant="bold" color={Colors.onSecondary}>
        {title}
      </AppText>
      <AppText>{subtitle}</AppText>
    </View>
  );
}

function StageIndicator({ index }: { index: number }) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 20,
        paddingVertical: 16,
        paddingBottom: 36,
      }}
    >
      {Array.from({ length: 3 }, (_, i) => {
        const isActive = i <= index;

        return (
          <View
            key={i}
            style={{ flex: 1, flexDirection: "row", alignItems: "center" }}
          >
            {i !== 0 && (
              <View
                style={{
                  flex: 1,
                  height: 2,
                  backgroundColor:
                    i <= index ? Colors.primary : Colors.background,
                }}
              />
            )}

            <View
              style={{
                width: 32,
                height: 32,
                borderRadius: 100,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: isActive ? Colors.primary : Colors.background,
              }}
            >
              <AppText
                size={16}
                variant="bold"
                color={isActive ? Colors.onPrimary : undefined}
              >
                {i + 1}
              </AppText>
            </View>

            {i !== 2 && (
              <View
                style={{
                  flex: 1,
                  height: 2,
                  backgroundColor:
                    i < index ? Colors.primary : Colors.background,
                }}
              />
            )}
          </View>
        );
      })}
    </View>
  );
}

function InfoCard({
  withIcon,
  body,
}: {
  withIcon?: React.ReactNode;
  body: string;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        borderRadius: 16,
        padding: 20,
        backgroundColor: Colors.background,
      }}
    >
      {withIcon && <View>{withIcon}</View>}
      <AppText size={14}>{body}</AppText>
    </View>
  );
}

function TabButton({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        flex: 1,
        paddingVertical: 10,
        borderRadius: 6,
        backgroundColor: active ? Colors.primary : "transparent",
        alignItems: "center",
      }}
    >
      <AppText
        variant="bold"
        color={active ? Colors.onPrimary : Colors.onSurface}
      >
        {label}
      </AppText>
    </Pressable>
  );
}

function SelfiePreparationCard({ content }: { content: string }) {
  return (
    <View
      style={{
        padding: 16,
        backgroundColor: Colors.background,
        borderRadius: 16,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
      }}
    >
      <View
        style={{
          backgroundColor: Colors.primary,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 100,
          height: 22,
          width: 22,
        }}
      >
        <AppText size={14} color={Colors.onPrimary}>
          ✓
        </AppText>
      </View>
      <AppText size={14} color={Colors.onSecondary}>
        {content}
      </AppText>
    </View>
  );
}

function ReviewInfoCard({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  return (
    <View
      style={{
        padding: 20,
        backgroundColor: Colors.background,
        borderRadius: 16,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <AppText size={14}>{title}</AppText>
      <AppText size={14} color={Colors.onSecondary} variant="bold">
        {subtitle}
      </AppText>
    </View>
  );
}
