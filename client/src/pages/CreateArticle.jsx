
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams, useLocation } from "react-router-dom";
import { useForm } from "react-hook-form";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TextAlign from "@tiptap/extension-text-align";

// Apne existing API import path ko yahan same rakho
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
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Link as LinkIcon,
  Undo,
  Redo,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Minus,
} from "lucide-react";

// ================= NORMALIZE TAGS =================

const normalizeTags = (value) => {
  let tags = value;

  if (typeof tags === "string") {
    try {
      const parsed = JSON.parse(tags);
      if (Array.isArray(parsed)) tags = parsed;
    } catch {
      // Normal text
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

// ================= TOOLBAR BUTTON =================

function ToolbarButton({ active, onClick, icon, title, disabled }) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`p-2 rounded-lg transition disabled:opacity-30 ${
        active
          ? "bg-black text-white"
          : "text-gray-700 hover:bg-gray-200"
      }`}
    >
      {icon}
    </button>
  );
}

// ================= MAIN COMPONENT =================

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
    watch,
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
  const contentValue = watch("content");

  // ================= TIPTAP EDITOR =================

const editor = useEditor({
  extensions: [
    StarterKit.configure({
      link: {
        openOnClick: false,
        HTMLAttributes: {
          class: "text-blue-600 underline",
          target: "_blank",
          rel: "noopener noreferrer",
        },
      },
    }),
    TextAlign.configure({
      types: ["heading", "paragraph"],
    }),
  ],
  content: "",
});

  // ================= SYNC EDITOR WITH FORM =================

  useEffect(() => {
    if (!editor) return;

    const currentContent = editor.getHTML();

    if (contentValue !== currentContent) {
      editor.commands.setContent(contentValue || "", {
        emitUpdate: false,
      });
    }
  }, [editor, contentValue]);

  // ================= LOAD EXISTING ARTICLE =================

  useEffect(() => {
    if (!isEditMode) return;

    let cancelled = false;

    const loadPost = async () => {
      try {
        setLoadingPost(true);
        setPostError("");

        let post = location.state?.post;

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

        setTagsValue(normalizeTags(post.tags).join(", "));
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

  // ================= IMAGE HANDLING =================

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setImagePreview(URL.createObjectURL(file));
    clearErrors("coverImage");
  };

  const removeImage = () => {
    setImagePreview("");
    setValue("coverImage", null);
    clearErrors("coverImage");
  };

  // ================= LINK HANDLING =================

  const handleAddLink = () => {
    if (!editor) return;

    const previousUrl = editor.getAttributes("link").href;

    const url = window.prompt(
      "Enter URL:",
      previousUrl || "https://"
    );

    if (url === null) return;

    if (!url.trim()) {
      editor.chain().focus().unsetLink().run();
      return;
    }

    try {
      const parsedUrl = new URL(url);

      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        alert("Please enter a valid HTTP or HTTPS URL.");
        return;
      }

      editor.chain().focus().setLink({
        href: parsedUrl.href,
      }).run();
    } catch {
      alert("Please enter a valid URL.");
    }
  };

  // ================= CREATE / UPDATE ARTICLE =================

  const onSubmit = async (values, status) => {
    try {
      clearErrors();

      const formData = new FormData();

      formData.append("title", values.title);
      formData.append("description", values.description);
      formData.append("content", editor?.getHTML() || "");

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

  // ================= LOADING =================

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
          type="button"
          onClick={() => navigate("/author/dashboard")}
          className="bg-black text-white px-5 py-3 rounded-xl"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  // ================= UI =================

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">

      {/* HEADER */}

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

      {/* GENERAL ERROR */}

      {errors.root && (
        <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl mb-6">
          {errors.root.message}
        </div>
      )}

      <form className="space-y-6">

        {/* TITLE */}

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

        {/* DESCRIPTION */}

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

        {/* ARTICLE CONTENT */}

        <div>
          <label className="block font-semibold mb-2">
            Article Content
          </label>

          <div className="border border-gray-300 rounded-xl overflow-hidden bg-white">

            {/* TOOLBAR */}

            <div className="flex flex-wrap items-center gap-1 p-3 border-b bg-gray-50">

              <ToolbarButton
                active={editor?.isActive("bold")}
                onClick={() => editor?.chain().focus().toggleBold().run()}
                icon={<Bold size={18} />}
                title="Bold"
                disabled={!editor}
              />

              <ToolbarButton
                active={editor?.isActive("italic")}
                onClick={() => editor?.chain().focus().toggleItalic().run()}
                icon={<Italic size={18} />}
                title="Italic"
                disabled={!editor}
              />

              <ToolbarButton
                active={editor?.isActive("underline")}
                onClick={() => editor?.chain().focus().toggleUnderline().run()}
                icon={<UnderlineIcon size={18} />}
                title="Underline"
                disabled={!editor}
              />

              <ToolbarButton
                active={editor?.isActive("strike")}
                onClick={() => editor?.chain().focus().toggleStrike().run()}
                icon={<Strikethrough size={18} />}
                title="Strikethrough"
                disabled={!editor}
              />

              <div className="w-px h-6 bg-gray-300 mx-1" />

              <ToolbarButton
                active={editor?.isActive("heading", { level: 1 })}
                onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}
                icon={<Heading1 size={18} />}
                title="Heading 1"
                disabled={!editor}
              />

              <ToolbarButton
                active={editor?.isActive("heading", { level: 2 })}
                onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
                icon={<Heading2 size={18} />}
                title="Heading 2"
                disabled={!editor}
              />

              <ToolbarButton
                active={editor?.isActive("heading", { level: 3 })}
                onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
                icon={<Heading3 size={18} />}
                title="Heading 3"
                disabled={!editor}
              />

              <div className="w-px h-6 bg-gray-300 mx-1" />

              <ToolbarButton
                active={editor?.isActive("bulletList")}
                onClick={() => editor?.chain().focus().toggleBulletList().run()}
                icon={<List size={18} />}
                title="Bullet List"
                disabled={!editor}
              />

              <ToolbarButton
                active={editor?.isActive("orderedList")}
                onClick={() => editor?.chain().focus().toggleOrderedList().run()}
                icon={<ListOrdered size={18} />}
                title="Numbered List"
                disabled={!editor}
              />

              <ToolbarButton
                active={editor?.isActive("blockquote")}
                onClick={() => editor?.chain().focus().toggleBlockquote().run()}
                icon={<Quote size={18} />}
                title="Blockquote"
                disabled={!editor}
              />

              <ToolbarButton
                active={false}
                onClick={() => editor?.chain().focus().setHorizontalRule().run()}
                icon={<Minus size={18} />}
                title="Horizontal Line"
                disabled={!editor}
              />

              <div className="w-px h-6 bg-gray-300 mx-1" />

              <ToolbarButton
                active={editor?.isActive("link")}
                onClick={handleAddLink}
                icon={<LinkIcon size={18} />}
                title="Add Link"
                disabled={!editor}
              />

              <ToolbarButton
                active={editor?.isActive({ textAlign: "left" })}
                onClick={() => editor?.chain().focus().setTextAlign("left").run()}
                icon={<AlignLeft size={18} />}
                title="Align Left"
                disabled={!editor}
              />

              <ToolbarButton
                active={editor?.isActive({ textAlign: "center" })}
                onClick={() => editor?.chain().focus().setTextAlign("center").run()}
                icon={<AlignCenter size={18} />}
                title="Align Center"
                disabled={!editor}
              />

              <ToolbarButton
                active={editor?.isActive({ textAlign: "right" })}
                onClick={() => editor?.chain().focus().setTextAlign("right").run()}
                icon={<AlignRight size={18} />}
                title="Align Right"
                disabled={!editor}
              />

              <div className="w-px h-6 bg-gray-300 mx-1" />

              <ToolbarButton
                active={false}
                onClick={() => editor?.chain().focus().undo().run()}
                icon={<Undo size={18} />}
                title="Undo"
                disabled={!editor || !editor.can().undo()}
              />

              <ToolbarButton
                active={false}
                onClick={() => editor?.chain().focus().redo().run()}
                icon={<Redo size={18} />}
                title="Redo"
                disabled={!editor || !editor.can().redo()}
              />

            </div>

            {/* EDITOR AREA */}

            <EditorContent editor={editor} />

            <div className="border-t px-4 py-2 text-xs text-gray-400">
              Write and format your article here.
            </div>

          </div>

          {errors.content && (
            <p className="text-red-500 text-sm mt-1">
              {errors.content.message}
            </p>
          )}
        </div>

        {/* TAGS */}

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

        {/* COVER IMAGE */}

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

        {/* ACTION BUTTONS */}

        <div className="flex flex-wrap justify-end gap-3 pt-4 border-t">

          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleSubmit((values) => onSubmit(values, "draft"))}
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
            onClick={handleSubmit((values) => onSubmit(values, "published"))}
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
