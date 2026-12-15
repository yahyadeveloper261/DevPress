
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import { useForm } from "react-hook-form";

import {
  createPost,
  updatePost,
  getMyDrafts,
  getMyPublisheds,
} from "../services/postApi";

import {
  ImagePlus,
  Send,
  Save,
  X,
  FileText,
} from "lucide-react";

const normalizeTags = (value) => {
  let tags = value;

  // JSON string ho to parse karein
  if (typeof tags === "string") {
    try {
      const parsed = JSON.parse(tags);
      if (Array.isArray(parsed)) {
        tags = parsed;
      }
    } catch {
      // Normal text ko spaces se separate karein
    }
  }

  if (!Array.isArray(tags)) {
    tags = String(tags || "").split(/[\s,#]+/);
  }

  return [
    ...new Set(
      tags
        .flatMap((tag) =>
          String(tag)
            .replace(/[\[\]"']/g, "")
            .split(/[\s,#]+/)
        )
        .map((tag) => tag.trim())
        .filter(Boolean)
    ),
  ];
};

export default function CreateArticle() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const editId = searchParams.get("edit");
  const isEditMode = Boolean(editId);

  const [imagePreview, setImagePreview] = useState("");
  const [tagsValue, setTagsValue] = useState("");
  const [loadingPost, setLoadingPost] = useState(isEditMode);
  const [postError, setPostError] = useState("");

  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      title: "",
      description: "",
      content: "",
      coverImage: null,
    },
  });

  const imageRegister = register("coverImage");

  // Load Existing Article
  useEffect(() => {
    if (!isEditMode) return;

    let cancelled = false;

    const loadPost = async () => {
      try {
        setLoadingPost(true);
        setPostError("");

        let post = location.state?.post;

        // Fallback: load post if page is refreshed
        if (!post || post._id !== editId) {
          const [draftData, publishedData] = await Promise.all([
            getMyDrafts(),
            getMyPublisheds(),
          ]);

          const allPosts = [
            ...(draftData.drafts || []),
            ...(publishedData.posts || []),
            ...(publishedData.publishedPosts || []),
          ];

          post = allPosts.find((item) => item._id === editId);
        }

        if (!post) {
          throw new Error("Article not found. Please open it again.");
        }

        if (cancelled) return;

        reset({
          title: post.title || "",
          description: post.description || "",
          content: post.content || "",
          coverImage: null,
        });

        // Normalize existing tags before showing in input
        setTagsValue(
          normalizeTags(post.tags).join(", ")
        );

        setImagePreview(post.coverImage || "");
      } catch (error) {
        if (!cancelled) {
          setPostError(error.message || "Failed to load article");
        }
      } finally {
        if (!cancelled) {
          setLoadingPost(false);
        }
      }
    };

    loadPost();

    return () => {
      cancelled = true;
    };
  }, [editId, isEditMode, location.state, reset]);

  // Cover Image
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setImagePreview(URL.createObjectURL(file));
    clearErrors("coverImage");
  };

  // Remove Image
  const removeImage = () => {
    setImagePreview("");
    setValue("coverImage", null);
    clearErrors("coverImage");
  };

  // Create / Update Article
  const onSubmit = async (values, status) => {
    try {
      clearErrors();

      const formData = new FormData();

      formData.append("title", values.title);
      formData.append("description", values.description);
      formData.append("content", values.content);

      // Always send clean tags array
      const tags = normalizeTags(tagsValue);

      formData.append("tags", JSON.stringify(tags));
      formData.append("status", status);

      const coverImage = values.coverImage?.[0];

      if (coverImage) {
        formData.append("coverImage", coverImage);
      }

      if (!isEditMode && !coverImage) {
        setError("coverImage", {
          type: "manual",
          message: "Please upload a cover image",
        });
        return;
      }

      if (isEditMode) {
        await updatePost(editId, formData);
      } else {
        await createPost(formData);
      }

      navigate("/author/dashboard");
    } catch (error) {
      console.error("Article Error:", error);

      if (error.errors?.length) {
        error.errors.forEach((err) => {
          const field = err.path?.[0];

          if (
            [
              "title",
              "description",
              "content",
              "tags",
              "status",
              "coverImage",
            ].includes(field)
          ) {
            setError(field, {
              type: "server",
              message: err.message,
            });
          }
        });
      } else {
        setError("root", {
          type: "server",
          message: error.message || "Failed to save article",
        });
      }
    }
  };

  if (loadingPost) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">
          Loading article details...
        </p>
      </div>
    );
  }

  if (postError) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-red-600 mb-5">{postError}</p>

        <button
          onClick={() => navigate("/author/dashboard")}
          className="bg-black text-white px-5 py-3 rounded-xl"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <FileText size={30} />

          <h1 className="text-3xl font-bold">
            {isEditMode ? "Edit Article" : "Create Article"}
          </h1>
        </div>

        <p className="text-gray-500">
          {isEditMode
            ? "Update your article details and save your changes."
            : "Share your knowledge with the community."}
        </p>
      </div>

      {/* General Error */}
      {errors.root && (
        <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl mb-6">
          {errors.root.message}
        </div>
      )}

      <form className="space-y-6">

        {/* Title */}
        <div>
          <label className="block font-semibold mb-2">
            Article Title
          </label>

          <input
            {...register("title")}
            type="text"
            placeholder="Enter article title..."
            className="w-full border border-gray-300 rounded-xl p-3 outline-none focus:ring-2 focus:ring-black"
          />

          {errors.title && (
            <p className="text-red-500 text-sm mt-1">
              {errors.title.message}
            </p>
          )}
        </div>

        {/* Description */}
        <div>
          <label className="block font-semibold mb-2">
            Short Description
          </label>

          <textarea
            {...register("description")}
            rows={3}
            maxLength={160}
            placeholder="Write a short description..."
            className="w-full border border-gray-300 rounded-xl p-3 outline-none focus:ring-2 focus:ring-black resize-none"
          />

          {errors.description && (
            <p className="text-red-500 text-sm mt-1">
              {errors.description.message}
            </p>
          )}
        </div>

        {/* Content */}
        <div>
          <label className="block font-semibold mb-2">
            Article Content
          </label>

          <textarea
            {...register("content")}
            rows={14}
            placeholder="Start writing your article..."
            className="w-full border border-gray-300 rounded-xl p-3 outline-none focus:ring-2 focus:ring-black resize-y"
          />

          {errors.content && (
            <p className="text-red-500 text-sm mt-1">
              {errors.content.message}
            </p>
          )}
        </div>

        {/* Tags */}
        <div>
          <label className="block font-semibold mb-2">
            Tags
          </label>

          <input
            type="text"
            value={tagsValue}
            onChange={(e) => setTagsValue(e.target.value)}
            placeholder="React, JavaScript, Node.js"
            className="w-full border border-gray-300 rounded-xl p-3 outline-none focus:ring-2 focus:ring-black"
          />

          <p className="text-gray-500 text-sm mt-1">
            Separate tags with commas. Example: React, Node.js, MongoDB
          </p>

          {errors.tags && (
            <p className="text-red-500 text-sm mt-1">
              {errors.tags.message}
            </p>
          )}
        </div>

        {/* Cover Image */}
        <div>
          <label className="block font-semibold mb-2">
            Cover Image
          </label>

          <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl p-8 cursor-pointer hover:bg-gray-50 transition">

            <ImagePlus size={35} className="text-gray-500" />

            <span className="mt-3 text-gray-600">
              Click to upload cover image
            </span>

            <span className="text-sm text-gray-400 mt-1">
              PNG, JPG or WEBP
            </span>

            <input
              type="file"
              accept="image/*"
              hidden
              name={imageRegister.name}
              ref={imageRegister.ref}
              onBlur={imageRegister.onBlur}
              onChange={(e) => {
                imageRegister.onChange(e);
                handleImageChange(e);
              }}
            />
          </label>

          {errors.coverImage && (
            <p className="text-red-500 text-sm mt-1">
              {errors.coverImage.message}
            </p>
          )}

          {/* Image Preview */}
          {imagePreview && (
            <div className="relative mt-4">
              <img
                src={imagePreview}
                alt="Cover preview"
                className="w-full max-h-72 object-cover rounded-xl"
              />

              <button
                type="button"
                onClick={removeImage}
                className="absolute top-3 right-3 bg-white p-2 rounded-full shadow"
              >
                <X size={18} />
              </button>
            </div>
          )}
        </div>

        {/* Buttons */}
        <div className="flex flex-wrap justify-end gap-3 pt-4 border-t">

          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleSubmit((values) =>
              onSubmit(values, "draft")
            )}
            className="flex items-center gap-2 border border-gray-300 px-5 py-3 rounded-xl hover:bg-gray-100 disabled:opacity-50"
          >
            <Save size={18} />

            {isSubmitting
              ? "Saving..."
              : isEditMode
                ? "Save Changes as Draft"
                : "Save Draft"}
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleSubmit((values) =>
              onSubmit(values, "published")
            )}
            className="flex items-center gap-2 bg-black text-white px-5 py-3 rounded-xl hover:bg-gray-800 disabled:opacity-50"
          >
            <Send size={18} />

            {isSubmitting
              ? "Saving..."
              : isEditMode
                ? "Update & Publish"
                : "Publish Article"}
          </button>

        </div>

      </form>
    </div>
  );
}
