const postsModel = require("../../models/posts.model");

// GET All Posts
const getPosts = async (req, res) => {
  try {
    const post = await postsModel.find();

    return res.status(200).json({
      message: "Posts fetched successfully",
      data: post,
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

// GET Specific Posts by ID
const getPostById = async (req, res) => {
  try {
    const { id } = req.params;
    const post = await postsModel.findById(id);

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid post id",
      });
    }

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "The Posts doesn't exist",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Posts fetched successfully",
      data: post,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// CREATE Posts
const createPost = async (req, res) => {
  try {
    const { title, description, images } = req.body;

    if (!title) {
      return res.status(400).json({
        success: false,
        message: "Title is required",
      });
    }

    const post = await postsModel.create({
      title,
      description,
      images,
    });

    return res.status(201).json({
      success: true,
      message: "Post created successfully",
      data: post,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// PATCH Posts
const updatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, images } = req.body;

    const post = await postsModel.findByIdAndUpdate(
      id,
      {
        title,
        description,
        images,
      },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Post not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Post updated successfully",
      data: post,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE Posts
const deletePost = async (req, res) => {
  try {
    const { id } = req.params;
    const post = await postsModel.findByIdAndDelete(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: "Invalid post id",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Post deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = { getPosts, getPostById, createPost, updatePost, deletePost };
