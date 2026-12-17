
import { Routes, Route } from "react-router-dom";
import { Helmet } from "react-helmet-async";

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

import AdminDashboard from "./pages/AdminDashboard";
import ManageUsers from "./pages/ManageUsers";
import ManagePosts from "./pages/ManagePosts";
import ManageComments from "./pages/ManageComments";

import MainLayout from "./components/layout/MainLayout";
import ProtectedRoute from "./components/ProtectedRoute";

const SITE_URL = "https://devpress.balochyahya753.workers.dev/";

function HomeSEO() {
  return (
    <Helmet>
      <title>DevPress | Share Ideas. Publish Stories. Connect with Writers.</title>

      <meta
        name="description"
        content="Discover insightful articles, share your ideas, publish stories, and connect with writers on DevPress."
      />

      <meta
        name="keywords"
        content="DevPress, blog platform, articles, writers, technology blogs, publish articles"
      />

      <meta name="robots" content="index, follow" />

      <link rel="canonical" href={SITE_URL} />

      <meta property="og:title" content="DevPress | Share Ideas. Publish Stories." />
      <meta
        property="og:description"
        content="Discover insightful articles, share your ideas, publish stories, and connect with writers on DevPress."
      />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={SITE_URL} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta
        name="twitter:title"
        content="DevPress | Share Ideas. Publish Stories."
      />
      <meta
        name="twitter:description"
        content="Discover insightful articles and connect with writers on DevPress."
      />
    </Helmet>
  );
}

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
        <Route
          path="/"
          element={
            <>
              <HomeSEO />
              <Home />
            </>
          }
        />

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
