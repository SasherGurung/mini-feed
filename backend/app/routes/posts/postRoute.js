const {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
} = require("../../controller/posts/postsController");

const router = require("express").Router();
// GET All Posts
router.route("/posts").get(getPosts);
// GET Specific Posts by ID
router.route("/posts/:id").get(getPostById);
// CREATE Posts
router.route("/createPosts").post(createPost);
// PATCH Posts
router.route("/posts/:id").patch(updatePost);
// DELETE Posts
router.route("/posts/:id").delete(deletePost);

module.exports = router;
