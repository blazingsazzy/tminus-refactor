import { BrandsProperty1FacebookSvg, BrandsProperty1GoogleSvg } from "@shared/components/icons";
import { AppButton } from "@shared/components/app-button";

export function SocialAuthButton({ type }: { type: 'Facebook' | 'Google' }) {
  let icon;

  if (type === 'Facebook') {
    icon = BrandsProperty1FacebookSvg;
  } else {
    icon = BrandsProperty1GoogleSvg;
  }

  return (
    <AppButton variant="plain" style={{flex: 1}} icon={icon}>{type}</AppButton>
  );
}
