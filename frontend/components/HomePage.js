'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { postsAPI, categoriesAPI } from '../lib/api';

export default function HomePage() {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  useEffect(() => {
    setMounted(true);
    fetchPosts();
    fetchCategories();
  }, []);

  const fetchPosts = async (type = '') => {
    try {
      const response = await postsAPI.getPosts(1, type);
      setPosts(response.data.results || response.data);
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await categoriesAPI.getCategories();
      setCategories(response.data.results || response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const handleCategoryFilter = (category) => {
    setSelectedCategory(category);
    fetchPosts(category);
  };

  const clearFilters = () => {
    setSelectedCategory('');
    setSearchTerm('');
    fetchPosts();
  };

  const filteredPosts = posts.filter(post =>
    post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
    post.author.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Check authentication only after mount
  const isAuthenticated = () => {
    if (!mounted) return false;
    return !!localStorage.getItem('token');
  };

  if (!mounted || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-xl">Loading creative works...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-4xl font-bold text-indigo-600">Campus Creatives</h1>
              <p className="mt-2 text-gray-600 text-lg">A digital magazine for students to share thoughts and art</p>
            </div>
            <nav className="flex space-x-6">
              {isAuthenticated() ? (
                <>
                  <Link href="/dashboard" className="text-gray-600 hover:text-indigo-600 font-medium">
                    Dashboard
                  </Link>
                  <Link href="/create-post" className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 font-medium">
                    Create Post
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/login" className="text-gray-600 hover:text-indigo-600 font-medium">
                    Login
                  </Link>
                  <Link href="/register" className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 font-medium">
                    Join Now
                  </Link>
                </>
              )}
            </nav>
          </div>
        </div>
      </header>

      {/* Search and Filter Section */}
      <section className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
            {/* Search */}
            <div className="flex-1 max-w-md">
              <input
                type="text"
                placeholder="Search posts, content, or authors..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            {/* Category Filters */}
            <div className="flex flex-wrap gap-2">
              <button
                onClick={clearFilters}
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  !selectedCategory 
                    ? 'bg-indigo-600 text-white' 
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                All
              </button>
              <button
                onClick={() => handleCategoryFilter('writing')}
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  selectedCategory === 'writing'
                    ? 'bg-blue-600 text-white'
                    : 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                }`}
              >
                Writing
              </button>
              <button
                onClick={() => handleCategoryFilter('art')}
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  selectedCategory === 'art'
                    ? 'bg-green-600 text-white'
                    : 'bg-green-100 text-green-700 hover:bg-green-200'
                }`}
              >
                Art
              </button>
              <button
                onClick={() => handleCategoryFilter('photography')}
                className={`px-3 py-1 rounded-full text-sm font-medium ${
                  selectedCategory === 'photography'
                    ? 'bg-purple-600 text-white'
                    : 'bg-purple-100 text-purple-700 hover:bg-purple-200'
                }`}
              >
                Photography
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Featured Creative Works</h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Discover amazing creations from talented students across campus
          </p>
        </div>

        {selectedCategory && (
          <div className="mb-6 text-center">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-indigo-100 text-indigo-800">
              Showing: {selectedCategory}
              <button
                onClick={clearFilters}
                className="ml-2 text-indigo-600 hover:text-indigo-800"
              >
                ×
              </button>
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredPosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>

        {filteredPosts.length === 0 && (
          <div className="text-center py-16">
            <div className="text-6xl mb-6">🔍</div>
            <h2 className="text-2xl font-semibold text-gray-600 mb-4">
              No posts found
            </h2>
            <p className="text-gray-500 mb-8 text-lg">
              {searchTerm || selectedCategory 
                ? 'Try adjusting your search or filters' 
                : 'Be the first to share your creativity with the campus community!'
              }
            </p>
            {isAuthenticated() ? (
              <Link
                href="/create-post"
                className="bg-indigo-600 text-white px-8 py-4 rounded-lg hover:bg-indigo-700 font-medium text-lg"
              >
                Create Your First Post
              </Link>
            ) : (
              <Link
                href="/register"
                className="bg-indigo-600 text-white px-8 py-4 rounded-lg hover:bg-indigo-700 font-medium text-lg"
              >
                Join Campus Creatives
              </Link>
            )}
          </div>
        )}
      </main>

      <footer className="bg-white border-t mt-16">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center">
            <p className="text-gray-600">
              © 2024 Campus Creatives - Where Students Share Their Creativity
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

// PostCard component remains the same
function PostCard({ post }) {
  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
      {post.image && (
        <img
          src={`http://localhost:8000${post.image}`}
          alt={post.title}
          className="w-full h-56 object-cover"
        />
      )}
      <div className="p-6">
        <div className="flex items-center justify-between mb-3">
          <span className="inline-block bg-indigo-100 text-indigo-800 text-sm px-3 py-1 rounded-full font-medium">
            {post.post_type}
          </span>
          <span className="text-sm text-gray-500">
            {new Date(post.created_at).toLocaleDateString()}
          </span>
        </div>
        
        <h2 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2">{post.title}</h2>
        <p className="text-gray-600 text-sm mb-3">
          By <span className="font-semibold text-indigo-600">{post.author.username}</span>
        </p>
        <p className="text-gray-700 mb-4 line-clamp-3 leading-relaxed">
          {post.content}
        </p>
        
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <span className="flex items-center space-x-1">
              <span>❤️</span>
              <span>{post.total_likes}</span>
            </span>
            <span className="flex items-center space-x-1">
              <span>💬</span>
              <span>{post.comments?.length || 0}</span>
            </span>
          </div>
          <Link
            href={`/posts/${post.id}`}
            className="text-indigo-600 hover:text-indigo-800 font-semibold text-sm flex items-center space-x-1"
          >
            <span>Read More</span>
            <span>→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}