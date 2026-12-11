
import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API = "http://localhost:3001/blogs";

function App() {
  const [blogs, setBlogs] = useState([]);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await axios.get(API);
      setBlogs(response.data);
    } catch {
      setError("Unable to load blogs. Please start JSON Server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const wordCount = content.trim()
    ? content.trim().split(/\s+/).length
    : 0;

  const saveBlog = async (e) => {
    e.preventDefault();

    if (!title.trim() || !author.trim() || !content.trim()) {
      alert("Please fill in all fields.");
      return;
    }

    if (wordCount > 1000) {
      alert("Blog content cannot exceed 1000 words.");
      return;
    }

    const blogData = { title, author, content };

    try {
      if (editingId !== null) {
        await axios.put(`${API}/${editingId}`, blogData);
      } else {
        await axios.post(API, blogData);
      }

      setTitle("");
      setAuthor("");
      setContent("");
      setEditingId(null);
      fetchBlogs();
    } catch {
      alert("Unable to save blog. Check JSON Server.");
    }
  };

  const editBlog = (blog) => {
    setTitle(blog.title);
    setAuthor(blog.author);
    setContent(blog.content);
    setEditingId(blog.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteBlog = async (id) => {
    if (!window.confirm("Are you sure you want to delete this blog?")) {
      return;
    }

    try {
      await axios.delete(`${API}/${id}`);
      fetchBlogs();
    } catch {
      alert("Unable to delete blog.");
    }
  };

  const cancelEdit = () => {
    setTitle("");
    setAuthor("");
    setContent("");
    setEditingId(null);
  };

  const filteredBlogs = blogs.filter((blog) =>
    `${blog.title} ${blog.author} ${blog.content}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="app">
      <header>
        <h1>My Blog Application</h1>
        <p>Create, manage and explore your blogs</p>
      </header>

      <main>
        <section className="form-box">
          <h2>{editingId !== null ? "Edit Blog" : "Create New Blog"}</h2>

          <form onSubmit={saveBlog}>
            <label>Blog Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter blog title"
            />

            <label>Author Name</label>
            <input
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="Enter author name"
            />

            <label>Blog Content</label>
            <textarea
              rows="6"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your blog here..."
            />

            <p className={wordCount > 1000 ? "limit-error" : "word-count"}>
              {wordCount}/1000 words
            </p>

            <button type="submit">
              {editingId !== null ? "Update Blog" : "Add Blog"}
            </button>

            {editingId !== null && (
              <button type="button" className="cancel" onClick={cancelEdit}>
                Cancel
              </button>
            )}
          </form>
        </section>

        <section className="blog-section">
          <h2>All Blog Posts ({filteredBlogs.length})</h2>

          <input
            className="search"
            placeholder="Search blogs by title, author or content..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {loading && <p>Loading blogs...</p>}
          {error && <p className="limit-error">{error}</p>}

          {!loading && !error && filteredBlogs.length === 0 && (
            <p>No blogs found.</p>
          )}

          <div className="blog-grid">
            {filteredBlogs.map((blog) => (
              <article className="blog-card" key={blog.id}>
                <h3>{blog.title}</h3>
                <p className="author">By {blog.author}</p>
                <p className="content">{blog.content}</p>

                <div className="actions">
                  <button onClick={() => editBlog(blog)}>Edit</button>
                  <button
                    className="delete"
                    onClick={() => deleteBlog(blog.id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
