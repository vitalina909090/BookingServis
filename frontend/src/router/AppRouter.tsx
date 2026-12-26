import { createBrowserRouter, Navigate } from "react-router";
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import { AuthCallbackPage } from "@/features/auth/pages/AuthCallbackPage";
import { LoginPage } from "@/features/auth/pages/LoginPage";
import { ProfilePage } from "@/features/auth/pages/ProfilePage";
import { FavoritesPage } from "@/features/favorites/pages/FavoritesPage";
import { WishlistPage } from "@/features/favorites/pages/WishlistPage";
import { RegisterPage } from "@/features/auth/pages/RegisterPage";
import { ErrorPage } from "@/pages/ErrorPage";
import { HomePage } from "@/pages/HomePage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { MainLayout } from "@/shared/layouts/MainLayout";
import { MyAccommodationsPage } from "@/features/accommodations/pages/MyAccommodationsPage";
import { NewAccommodationPage } from "@/features/accommodations/pages/NewAccommodationPage";
import { AddressStepPage } from "@/features/accommodations/wizard/steps/AddressStepPage";
import { WizardLayout } from "@/features/accommodations/wizard/WizardLayout";
import { RoomsStepPage } from "@/features/accommodations/wizard/steps/RoomsStepPage";
import { AmenitiesStepPage } from "@/features/accommodations/wizard/steps/AmenitiesStepPage";
import { PhotosStepPage } from "@/features/accommodations/wizard/steps/PhotosStepPage";
import { DescriptionStepPage } from "@/features/accommodations/wizard/steps/DescriptionStepPage";
import { RulesStepPage } from "@/features/accommodations/wizard/steps/RulesStepPage";
import { BookingStepPage } from "@/features/accommodations/wizard/steps/BookingStepPage";
import { ReviewStepPage } from "@/features/accommodations/wizard/steps/ReviewStepPage";
import { TypeStepPage } from "@/features/accommodations/wizard/steps/TypeStepPage";
import { StayDetailPage } from "@/features/stays/pages/StayDetailPage";
import { SearchPage } from "@/features/search/pages/SearchPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    errorElement: <ErrorPage />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: "stays",
        element: <SearchPage />
      },
      {
        path: "stays/:id",
        element: <StayDetailPage />
      },
      {
        path: "login",
        element: <LoginPage />,
      },
      {
        path: "register",
        element: <RegisterPage />,
      },
      {
        path: "auth/callback",
        element: <AuthCallbackPage />,
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: "profile",
            element: <ProfilePage />,
          },
          {
            path: "favorites",
            element: <FavoritesPage />,
          },
          {
            path: "favorites/:id",
            element: <WishlistPage />,
          },
        ],
      },
      {
        element: <ProtectedRoute role="Owner" />,
        children: [
          {
            path: "owner/accommodations",
            element: <MyAccommodationsPage />,
          },
          {
            path: "owner/accommodations/new",
            element: <NewAccommodationPage />,
          },
          {
            path: "owner/accommodations/:id",
            element: <WizardLayout />,
            children: [
              { index: true, element: <Navigate to="address" replace /> },
              { path: "address", element: <AddressStepPage /> },
              { path: "rooms", element: <RoomsStepPage /> },
              { path: "amenities", element: <AmenitiesStepPage /> },
              { path: "photos", element: <PhotosStepPage /> },
              { path: "description", element: <DescriptionStepPage /> },
              { path: "rules", element: <RulesStepPage /> },
              { path: "booking", element: <BookingStepPage /> },
              { path: "review", element: <ReviewStepPage /> },
              { path: "type", element: <TypeStepPage /> },
            ],
          },
        ],
      },
      {
        path: "*",
        element: <NotFoundPage />,
      },
    ],
  },
]);
