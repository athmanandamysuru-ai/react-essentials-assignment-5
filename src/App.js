import React, { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [newPost, setNewPost] = useState({
    title: "",
    body: "",
    userId: 1,
  });

  const [submitting, setSubmitting] = useState(false);

  const [editingPost, setEditingPost] = useState(null);
  const [editForm, setEditForm] = useState({
    title: "",
    body: "",
  });

  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(
        "https://jsonplaceholder.typicode.com/posts",
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setPosts(data);
    } catch (err) {
      setError(err.message);
      console.error("Error fetching posts:", err);
    } finally {
      setLoading(false);
    }
  };

  const createPost = async (postData) => {
    try {
      setSubmitting(true);
      setError(null);
      const response = await fetch(
        "https://jsonplaceholder.typicode.com/posts",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(postData),
        },
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const createdPost = await response.json();
      setPosts((prevPosts) => [createdPost, ...prevPosts]);
      setNewPost({
        title: "",
        body: "",
        userId: 1,
      });
      setShowForm(false);

      console.log("Post created successfully:", createdPost);
    } catch (err) {
      setError(err.message);
      console.error("Error creating post:", err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!newPost.title.trim() || !newPost.body.trim()) {
      setError("Title and body are required to create a post.");
      return;
    }
    setError(null);
    createPost(newPost);
  };

  const handleInputChange = (field, value) => {
    setNewPost((prevPost) => ({
      ...prevPost,
      [field]: value,
    }));
  };

  const deletePost = async (postId) => {
    try {
      setError(null);
      const response = await fetch(
        `https://jsonplaceholder.typicode.com/posts/${postId}`,
        {
          method: "DELETE",
        },
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      setPosts((prevPosts) => prevPosts.filter((post) => post.id !== postId));
      console.log(`Post with ID ${postId} deleted successfully.`);
    } catch (err) {
      setError(err.message);
      console.error("Error deleting post:", err);
    }
  };

  const handleDelete = (postId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this post?",
    );
    if (confirmDelete) {
      deletePost(postId);
    }
  };

  const updatePost = async (postId, updatedData) => {
    try {
      setUpdating(true);
      setError(null);
      const response = await fetch(
        `https://jsonplaceholder.typicode.com/posts/${postId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            id: postId,
            userId: 1,
            ...updatedData,
          }),
        },
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const updatedPost = await response.json();
      setPosts((prevPosts) =>
        prevPosts.map((post) =>
          post.id === postId ? { ...post, ...updatedPost } : post,
        ),
      );
      setEditingPost(null);
      console.log("Post updated successfully:", updatedPost);
    } catch (err) {
      setError(err.message);
      console.error("Error updating post:", err);
    } finally {
      setUpdating(false);
    }
  };

  const handleEdit = (post) => {
    setEditingPost(post);
    setEditForm({
      title: post.title,
      body: post.body,
    });
  };

  const cancelEdit = () => {
    setEditingPost(null);
    setEditForm({
      title: "",
      body: "",
    });
  };

  const submitEdit = (e) => {
    e.preventDefault();

    if (!editForm.title.trim() || !editForm.body.trim()) {
      setError("Title and body are required to update a post.");
      return;
    }
    setError(null);
    updatePost(editingPost.id, editForm);
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Posts manager</h1>
        <p>Manage your blog posts with full CRUD operations</p>
      </header>

      <div className="add-post-section">
        <button
          onClick={() => setShowForm((show) => !show)}
          className="toggle-form-btn"
        >
          {showForm ? "Cancel" : "Add New Post"}
        </button>
        {showForm && (
          <form onSubmit={handleSubmit} className="post-form">
            <h3>Create a New Post</h3>
            <div className="form-group">
              <label htmlFor="title">Post Title:</label>
              <input
                type="text"
                id="title"
                placeholder="Enter Post title"
                value={newPost.title}
                onChange={(e) => handleInputChange("title", e.target.value)}
                disabled={submitting}
              />
            </div>
            <div className="form-group">
              <label htmlFor="body">Post Content:</label>
              <textarea
                id="body"
                placeholder="Enter Post content"
                value={newPost.body}
                onChange={(e) => handleInputChange("body", e.target.value)}
                rows="6"
                disabled={submitting}
              />
            </div>
            <div className="form-actions">
              <button
                type="submit"
                className="submit-btn"
                disabled={
                  submitting || !newPost.title.trim() || !newPost.body.trim()
                }
              >
                {submitting ? "Creating..." : "Create Post"}
              </button>
              <button
                type="button"
                className="cancel-btn"
                onClick={() => setShowForm(false)}
                disabled={submitting}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      {loading && (
        <div className="laoding">
          <h2>Loading posts... </h2>
          <p>Please wait while we fetch your data</p>
        </div>
      )}

      {error && (
        <div className="error">
          <h2>Error occurred while fetching posts</h2>
          <p>{error}</p>
          <button onClick={fetchPosts}>Retry</button>
        </div>
      )}

      {!loading && !error && (
        <div className="posts-container">
          <h2>All posts ({posts.length})</h2>
          {posts.length === 0 ? (
            <p>No posts found.</p>
          ) : (
            <div className="posts-grid">
              {posts.map((post) => (
                <div key={post.id} className="post-card">
                  {editingPost && editingPost.id === post.id ? (
                    <div className="edit-form">
                      <input
                        type="text"
                        value={editForm.title}
                        onChange={(e) =>
                          setEditForm((prev) => ({
                            ...prev,
                            title: e.target.value,
                          }))
                        }
                        disabled={updating}
                        className="edit-input"
                      />
                      <textarea
                        value={editForm.body}
                        onChange={(e) =>
                          setEditForm((prev) => ({
                            ...prev,
                            body: e.target.value,
                          }))
                        }
                        rows="6"
                        disabled={updating}
                        className="edit-textarea"
                      />
                      <div className="edit-form-actions">
                        <button
                          onClick={submitEdit}
                          className="save-btn"
                          disabled={
                            updating ||
                            !editForm.title.trim() ||
                            !editForm.body.trim()
                          }
                          title="Save changes to this post"
                        >
                          {updating ? "Saving..." : "Save"}
                        </button>
                        <button
                          onClick={cancelEdit}
                          className="cancel-edit-btn"
                          disabled={updating}
                          title="Cancel editing"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="post-header">
                        <h3>{post.title}</h3>
                        <div className="post-actions">
                          <button
                            onClick={() => handleEdit(post)}
                            className="edit-btn"
                            disabled={submitting || updating}
                            title="Edit this post"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(post.id)}
                            className="delete-btn"
                            disabled={submitting}
                            title="Delete this post"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                      <p>{post.body}</p>
                      <small>
                        Post ID: {post.id} | User ID: {post.userId}
                      </small>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
