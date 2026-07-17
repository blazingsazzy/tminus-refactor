import * as SecureStore from "expo-secure-store";

export enum AppStoreKeys {
  ONBOARDING_COMPLETE = "isOnboardingComplete",
  AUTH_TOKEN = "authToken",
  REFRESH_TOKEN = "refreshToken",
  TWO_FA_ENABLED = "twoFaEnabled",
  RECOVERY_CODES = "recoveryCodes",
  RECOVERY_CODE_COUNT = "recoveryCodeCount",
  BIOMETRIC_IDENTIFIER = "biometricIdentifier",
  BIOMETRIC_PASSWORD = "biometricPassword",
}

export class AppStore {
  static async getItem(key: AppStoreKeys) {
    return SecureStore.getItemAsync(key);
  }

  static async setItem(key: AppStoreKeys, value: string) {
    return SecureStore.setItemAsync(key, value);
  }

  static async removeItem(key: AppStoreKeys) {
    return SecureStore.deleteItemAsync(key);
  }

  static setItems(items: { key: AppStoreKeys; value: string }[]) {
    return Promise.all(items.map((item) => this.setItem(item.key, item.value)));
  }

  static async removeItems(keys: AppStoreKeys[]) {
    return Promise.all(keys.map((key) => this.removeItem(key)));
  }
}
