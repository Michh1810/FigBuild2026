import { createBrowserRouter } from "react-router";
import { Login } from "./pages/Login";
import { Signup } from "./pages/Signup";
import { Dashboard } from "./pages/Dashboard";
import { LocationSetup } from "./pages/LocationSetup";
import { VoiceMessages } from "./pages/VoiceMessages";
import { FamilySettings } from "./pages/FamilySettings";
import { CityBuilder } from "./pages/CityBuilder";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Login,
  },
  {
    path: "/signup",
    Component: Signup,
  },
  {
    path: "/dashboard",
    Component: Dashboard,
  },
  {
    path: "/locations",
    Component: LocationSetup,
  },
  {
    path: "/messages",
    Component: VoiceMessages,
  },
  {
    path: "/family",
    Component: FamilySettings,
  },
  {
    path: "/city-builder",
    Component: CityBuilder,
  },
]);
