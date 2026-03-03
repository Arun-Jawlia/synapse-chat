import { Routes, Route } from "react-router-dom";
import AuthPage from "../pages/AuthPage";
import ProtectedRoute from "./ProtectedRoutes";
import ChatPage from "../pages/ChatPage";
import SearchPage from "../pages/SearchPage";
import FriendsPage from "../pages/FriendsPage";
import GroupsPage from "../pages/GroupsPage";
import NotificationsPage from "../pages/NotificationsPage";
import NotFound from "../pages/NotFound";
import FriendRequestsPage from "@/pages/FriendRequest";
import ProfilePage from "@/pages/ProfilePage";
import RestoreIdentityPage from "@/pages/RestoreIdentityPage";


export const AllRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<AuthPage />} />

      <Route
        path="/chat"
        element={
          <ProtectedRoute>
            <ChatPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/search"
        element={
          <ProtectedRoute>
            <SearchPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/friends"
        element={
          <ProtectedRoute>
            <FriendsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/friends/requests"
        element={
          <ProtectedRoute>
            <FriendRequestsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/groups"
        element={
          <ProtectedRoute>
            <GroupsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/notifications"
        element={
          <ProtectedRoute>
            <NotificationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/restore-identity"
        element={
          <ProtectedRoute>
            <RestoreIdentityPage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};