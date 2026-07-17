import { AuthTabView } from "../components/AuthTabView";
import { AppScreenView } from "@shared/components/app-view";

export default function Index() {
  return (
    <AppScreenView useViewAsScrollView hasScroll={false} padding={{horizontal: 23}}>
      <AuthTabView />
    </AppScreenView>
  );
}
