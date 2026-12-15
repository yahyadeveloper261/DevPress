
import { Routes, Route } from "react-router-dom";

import { Register } from "./pages/Register";
import { Login } from "./pages/Login";

import AuthorDashboard from "./pages/AuthorDashboard";
import AuthorDrafts from "./pages/AuthorDrafts";
import AuthorPosts from "./pages/AuthorPosts";
import CreateArticle from "./pages/CreateArticle";

import Home from "./pages/Home";
import PostDetails from "./pages/PostDetail";
import Feed from "./pages/Feed";
import Bookmarks from "./pages/Bookmarks";
import Explore from "./pages/Explore";
import Following from "./pages/Following";
import PeopleToFollow from "./pages/PeopleToFollow";

// Admin Dashboard
import AdminDashboard from "./pages/AdminDashboard";
import ManageUsers from "./pages/ManageUsers";
import ManagePosts from "./pages/ManagePosts";
import ManageComments from "./pages/ManageComments";

import MainLayout from "./components/layout/MainLayout";
import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
  return (
    <Routes>

      {/* Post Details - No Navbar / Sidebar */}
      <Route path="/posts/:slug" element={<PostDetails />} />

      {/* Main Layout - Navbar + Sidebar */}
      <Route element={<MainLayout />}>

        {/* Authentication Pages */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Public Pages */}
        <Route path="/" element={<Home />} />
        <Route path="/feed" element={<Feed />} />
        <Route path="/explore" element={<Explore />} />

        {/* Logged-in Users */}
        <Route element={<ProtectedRoute />}>
          <Route path="/bookmarks" element={<Bookmarks />} />
          <Route path="/following" element={<Following />} />
          <Route path="/people-to-follow" element={<PeopleToFollow />} />
        </Route>

        {/* Author Only */}
        <Route element={<ProtectedRoute allowedRoles={["author"]} />}>
          <Route path="/author/dashboard" element={<AuthorDashboard />} />
          <Route path="/author/drafts" element={<AuthorDrafts />} />
          <Route path="/author/posts" element={<AuthorPosts />} />
          <Route path="/create-article" element={<CreateArticle />} />
        </Route>

        {/* Admin Only */}
        <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<ManageUsers />} />
          <Route path="/admin/posts" element={<ManagePosts />} />
          <Route path="/admin/comments" element={<ManageComments />} />
        </Route>

      </Route>
    </Routes>
  );
}
