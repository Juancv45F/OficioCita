import { router } from "expo-router";
import type { SetActiveNavigate } from "@clerk/shared/types";

export const navigateAfterAuth: SetActiveNavigate = ({ session }) => {
  router.replace(session?.currentTask ? "/completar-acceso" : "/continuar-acceso");
};
