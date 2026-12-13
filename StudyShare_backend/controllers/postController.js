const Post = require("../models/Post");
const User = require("../models/User");
const path = require("path");
const { canModerate } = require("../services/permissions");
const { notify, removeNotifications } = require("../services/notifications");

const recountComments = (postId) =>
  Post.updateOne({ _id: postId }, [
    {
      $set: {
        commentsCount: {
          $add: [
            { $size: "$comments" },
            {
              $sum: {
                $map: {
                  input: "$comments",
                  as: "comment",
                  in: { $size: { $ifNull: ["$$comment.replies", []] } },
                },
              },
            },
          ],
        },
      },
    },
  ], { updatePipeline: true });

const downloadPostFile = async (req, res) => {
  try {
    const postId = req.params.id;

    const post = await Post.findById(postId);

    if (!post || !post.file || !post.file.fileName) {
      return res.status(404).json({
        message: "File not found",
      });
    }

    const filePath = path.join(__dirname, "..", "uploads", post.file.fileName);

    return res.download(filePath, post.file.originalName);
  } catch (error) {
    return res.status(500).json({
      message: "Server error while downloading file",
      error: error.message,
    });
  }
};

const TITLE_MAX_LENGTH = 200;
const CONTENT_MAX_LENGTH = 240;

const createPost = async (req, res) => {
  try {
    const { title, content, category, tags } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        message: "Title and content are required",
      });
    }

    if (title.trim().length > TITLE_MAX_LENGTH || content.trim().length > CONTENT_MAX_LENGTH) {
      return res.status(400).json({
        message: `Title can be up to ${TITLE_MAX_LENGTH} characters and content up to ${CONTENT_MAX_LENGTH}`,
      });
    }

    let parsedTags = [];

    if (tags) {
      try {
        parsedTags = JSON.parse(tags);
      } catch {
        parsedTags = tags
          .split(",")
          .map((tag) => tag.trim())
          .filter((tag) => tag.length > 0);
      }
    }

    const fileData = req.file
      ? {
          originalName: req.file.originalname,
          fileName: req.file.filename,
          filePath: `/uploads/${req.file.filename}`,
          fileType: req.file.mimetype,
          fileSize: req.file.size,
        }
      : {
          originalName: "",
          fileName: "",
          filePath: "",
          fileType: "",
          fileSize: 0,
        };

    const post = await Post.create({
      author: req.user._id,
      title,
      content,
      category,
      tags: parsedTags,
      file: fileData,
    });

    const populatedPost = await Post.findById(post._id).populate(
      "author",
      "fullName university fieldOfStudy studyLevel studyYear studySemester professorYears avatar",
    );

    return res.status(201).json({
      message: "Post created successfully",
      post: populatedPost,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error during post creation",
      error: error.message,
    });
  }
};

const getPosts = async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("author", "fullName university fieldOfStudy studyLevel studyYear studySemester professorYears avatar")
      .populate("comments.author", "fullName avatar")
      .populate("comments.replies.author", "fullName avatar")
      .sort({ createdAt: -1 });

    return res.status(200).json(posts);
  } catch (error) {
    return res.status(500).json({
      message: "Server error while loading posts",
      error: error.message,
    });
  }
};

const toggleLikePost = async (req, res) => {
  try {
    const postId = req.params.id;

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    const userId = req.user._id.toString();

    const alreadyLiked = post.likedBy.some((id) => id.toString() === userId);

    if (alreadyLiked) {
      post.likedBy = post.likedBy.filter((id) => id.toString() !== userId);
    } else {
      post.likedBy.push(req.user._id);
    }

    post.likes = post.likedBy.length;

    const updatedPost = await post.save();

    return res.status(200).json({
      message: alreadyLiked ? "Like removed" : "Post liked",
      post: updatedPost,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while liking post",
      error: error.message,
    });
  }
};

const addComment = async (req, res) => {
  try {
    const postId = req.params.id;
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        message: "Comment text is required",
      });
    }

    if (text.length > 300) {
      return res.status(400).json({
        message: "Comment must be maximum 340 characters",
      });
    }

    const fileData = req.file
      ? {
          originalName: req.file.originalname,
          fileName: req.file.filename,
          filePath: `/uploads/${req.file.filename}`,
          fileType: req.file.mimetype,
          fileSize: req.file.size,
        }
      : {
          originalName: "",
          fileName: "",
          filePath: "",
          fileType: "",
          fileSize: 0,
        };

    const newComment = {
      author: req.user._id,
      text,
      file: fileData,
      replies: [],
      createdAt: new Date(),
    };

    const updatedPostRaw = await Post.findByIdAndUpdate(
      postId,
      {
        $push: {
          comments: newComment,
        },
      },
      {
        new: true,
      },
    );

    if (!updatedPostRaw) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    await recountComments(postId);

    await notify([{ recipient: updatedPostRaw.author, type: "post_comment" }], {
      actor: req.user._id,
      post: updatedPostRaw._id,
      commentId: updatedPostRaw.comments.at(-1)?._id,
      text,
    });

    const updatedPost = await Post.findById(postId)
      .populate("author", "fullName university fieldOfStudy studyLevel studyYear studySemester professorYears avatar")
      .populate("comments.author", "fullName avatar")
      .populate("comments.replies.author", "fullName avatar");

    return res.status(201).json({
      message: "Comment added successfully",
      post: updatedPost,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while adding comment",
      error: error.message,
    });
  }
};

const addReply = async (req, res) => {
  try {
    const { id, commentId } = req.params;
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        message: "Reply text is required",
      });
    }

    if (text.length > 300) {
      return res.status(400).json({
        message: "Reply must be maximum 340 characters",
      });
    }

    const fileData = req.file
      ? {
          originalName: req.file.originalname,
          fileName: req.file.filename,
          filePath: `/uploads/${req.file.filename}`,
          fileType: req.file.mimetype,
          fileSize: req.file.size,
        }
      : {
          originalName: "",
          fileName: "",
          filePath: "",
          fileType: "",
          fileSize: 0,
        };

    const newReply = {
      author: req.user._id,
      text,
      file: fileData,
      createdAt: new Date(),
    };

    const updatedPostRaw = await Post.findOneAndUpdate(
      {
        _id: id,
        "comments._id": commentId,
      },
      {
        $push: {
          "comments.$.replies": newReply,
        },
      },
      {
        new: true,
      },
    );

    if (!updatedPostRaw) {
      return res.status(404).json({
        message: "Post or comment not found",
      });
    }

    await recountComments(id);

    const repliedComment = updatedPostRaw.comments.id(commentId);

    await notify(
      [
        { recipient: repliedComment?.author, type: "comment_reply" },
        { recipient: updatedPostRaw.author, type: "post_reply" },
      ],
      {
        actor: req.user._id,
        post: updatedPostRaw._id,
        commentId,
        replyId: repliedComment?.replies.at(-1)?._id,
        text,
      },
    );

    const updatedPost = await Post.findById(id)
      .populate("author", "fullName university fieldOfStudy studyLevel studyYear studySemester professorYears avatar")
      .populate("comments.author", "fullName avatar")
      .populate("comments.replies.author", "fullName avatar");

    return res.status(201).json({
      message: "Reply added successfully",
      post: updatedPost,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while adding reply",
      error: error.message,
    });
  }
};

const toggleSavePost = async (req, res) => {
  try {
    const postId = req.params.id;

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    const user = await User.findById(req.user._id);

    const isAlreadySaved = user.savedPosts.some(
      (savedPostId) => savedPostId.toString() === postId,
    );

    if (isAlreadySaved) {
      user.savedPosts = user.savedPosts.filter(
        (savedPostId) => savedPostId.toString() !== postId,
      );
    } else {
      user.savedPosts.push(postId);
    }

    await user.save();

    return res.status(200).json({
      message: isAlreadySaved
        ? "Post removed from saved"
        : "Post added to saved",
      savedPosts: user.savedPosts,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while saving post",
      error: error.message,
    });
  }
};

const deletePost = async (req, res) => {
  try {
    const postId = req.params.id;

    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({
        message: "Post not found",
      });
    }

    if (!canModerate(req.user, post.author)) {
      return res.status(403).json({
        message: "You can delete only your own posts",
      });
    }

    await Post.findByIdAndDelete(postId);
    await removeNotifications({ post: postId });

    return res.status(200).json({
      message: "Post deleted successfully",
      postId,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while deleting post",
      error: error.message,
    });
  }
};

const deleteComment = async (req, res) => {
  try {
    const { id, commentId } = req.params;

    const post = await Post.findOne({
      _id: id,
      "comments._id": commentId,
    });

    if (!post) {
      return res.status(404).json({
        message: "Post or comment not found",
      });
    }

    const comment = post.comments.id(commentId);

    if (!comment) {
      return res.status(404).json({
        message: "Comment not found",
      });
    }

    if (!canModerate(req.user, comment.author)) {
      return res.status(403).json({
        message: "You can delete only your own comments",
      });
    }

    await Post.findByIdAndUpdate(id, {
      $pull: {
        comments: {
          _id: commentId,
        },
      },
    });

    await recountComments(id);
    await removeNotifications({ post: id, commentId });

    const updatedPost = await Post.findById(id)
      .populate("author", "fullName university fieldOfStudy studyLevel studyYear studySemester professorYears avatar")
      .populate("comments.author", "fullName avatar")
      .populate("comments.replies.author", "fullName avatar");

    return res.status(200).json({
      message: "Comment deleted successfully",
      post: updatedPost,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while deleting comment",
      error: error.message,
    });
  }
};

const deleteReply = async (req, res) => {
  try {
    const { id, commentId, replyId } = req.params;

    const post = await Post.findOne({
      _id: id,
      "comments._id": commentId,
      "comments.replies._id": replyId,
    });

    if (!post) {
      return res.status(404).json({
        message: "Post, comment or reply not found",
      });
    }

    const comment = post.comments.id(commentId);

    if (!comment) {
      return res.status(404).json({
        message: "Comment not found",
      });
    }

    const reply = comment.replies.id(replyId);

    if (!reply) {
      return res.status(404).json({
        message: "Reply not found",
      });
    }

    if (!canModerate(req.user, reply.author)) {
      return res.status(403).json({
        message: "You can delete only your own replies",
      });
    }

    await Post.findOneAndUpdate(
      {
        _id: id,
        "comments._id": commentId,
      },
      {
        $pull: {
          "comments.$.replies": {
            _id: replyId,
          },
        },
      },
    );

    await recountComments(id);
    await removeNotifications({ post: id, replyId });

    const updatedPost = await Post.findById(id)
      .populate("author", "fullName university fieldOfStudy studyLevel studyYear studySemester professorYears avatar")
      .populate("comments.author", "fullName avatar")
      .populate("comments.replies.author", "fullName avatar");

    return res.status(200).json({
      message: "Reply deleted successfully",
      post: updatedPost,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error while deleting reply",
      error: error.message,
    });
  }
};

module.exports = {
  createPost,
  getPosts,
  toggleSavePost,
  toggleLikePost,
  addComment,
  downloadPostFile,
  addReply,
  deletePost,
  deleteComment,
  deleteReply,
};
