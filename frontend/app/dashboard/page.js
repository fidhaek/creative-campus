'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { postsAPI, usersAPI, checkAuth } from '../../lib/api';
import { logout } from '../../lib/utils';

export default function Dashboard() {
  const [posts, setPosts] = useState([]);
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    totalPosts: 0,
    totalLikes: 0,
    totalComments: 0
  });
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
    checkAuthentication();
  }, [router]);

  const checkAuthentication = async () => {
    const isAuthenticated = await checkAuth();
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    setAuthChecked(true);
    fetchUserData();
    fetchUserPosts();
  };

  const fetchUserData = async () => {
    try {
      const userResponse = await usersAPI.getCurrentUser();
      setUser(userResponse.data);
    } catch (error) {
      console.error('Error fetching user data:', error);
    }
  };

  const fetchUserPosts = async () => {
    try {
      const response = await postsAPI.getMyPosts();
      const userPosts = response.data.results || response.data;
      setPosts(userPosts);
      
      // Calculate stats
      const totalLikes = userPosts.reduce((sum, post) => sum + post.total_likes, 0);
      const totalComments = userPosts.reduce((sum, post) => sum + (post.comments?.length || 0), 0);
      
      setStats({
        totalPosts: userPosts.length,
        totalLikes: totalLikes,
        totalComments: totalComments
      });
    } catch (error) {
      console.error('Error fetching posts:', error);
      if (error.response?.status === 401) {
        router.push('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDeletePost = async (postId) => {
    if (window.confirm('Are you sure you want to delete this post? This action cannot be undone.')) {
      try {
        await postsAPI.deletePost(postId);
        setPosts(posts.filter(post => post.id !== postId));
        
        // Update stats
        setStats(prev => ({
          ...prev,
          totalPosts: prev.totalPosts - 1
        }));
      } catch (error) {
        console.error('Error deleting post:', error);
        alert('Failed to delete post. Please try again.');
      }
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  if (!mounted || !authChecked || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <div className="text-xl text-gray-600">Loading your creative space...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-4">
              <Link href="/" className="text-2xl font-bold text-indigo-600 hover:text-indigo-700 transition-colors">
                Campus Creatives
              </Link>
              <span className="text-gray-400">|</span>
              <span className="text-gray-700 font-medium">My Dashboard</span>
            </div>
            <nav className="flex items-center space-x-4">
              <Link
                href="/"
                className="text-gray-600 hover:text-indigo-600 font-medium transition-colors"
              >
                Home
              </Link>
              <Link
                href="/profile"
                className="text-gray-600 hover:text-indigo-600 font-medium transition-colors"
              >
                Profile
              </Link>
              <Link
                href="/create-post"
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 font-medium transition-colors shadow-sm"
              >
                Create New Post
              </Link>
              <button
                onClick={logout}
                className="text-gray-600 hover:text-indigo-600 font-medium transition-colors"
              >
                Logout
              </button>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {getGreeting()}, {user?.username || 'Creator'}! 👋
          </h1>
          <p className="text-gray-600 text-lg">
            Welcome to your creative space. Manage your works and connect with the campus community.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-blue-50 mr-4">
                <span className="text-2xl">📝</span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Total Posts</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalPosts}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-red-50 mr-4">
                <span className="text-2xl">❤️</span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Total Likes</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalLikes}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-lg bg-green-50 mr-4">
                <span className="text-2xl">💬</span>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Total Comments</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalComments}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/create-post"
              className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
            >
              <span className="mr-2">+</span>
              Create New Post
            </Link>
            <Link
              href="/profile"
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              ✏️ Edit Profile
            </Link>
            <Link
              href="/"
              className="inline-flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
            >
              🌟 Browse Posts
            </Link>
          </div>
        </div>

        {/* Your Posts Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Your Creative Works</h2>
            <p className="text-gray-600 text-sm mt-1">
              Manage and view all your published creative works
            </p>
          </div>

          {posts.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {posts.map((post) => (
                <div key={post.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex-1">
                      <div className="flex items-start space-x-4">
                        {post.image && (
                          <img
                            src={`http://localhost:8000${post.image}`}
                            alt={post.title}
                            className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-2">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              post.post_type === 'writing' ? 'bg-blue-100 text-blue-800' :
                              post.post_type === 'art' ? 'bg-green-100 text-green-800' :
                              post.post_type === 'photography' ? 'bg-purple-100 text-purple-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {post.post_type}
                            </span>
                            <span className="text-sm text-gray-500">
                              {new Date(post.created_at).toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric'
                              })}
                            </span>
                          </div>
                          
                          <h3 className="text-lg font-semibold text-gray-900 mb-1 truncate">
                            {post.title}
                          </h3>
                          
                          <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                            {post.content}
                          </p>
                          
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <span className="flex items-center space-x-1">
                              <span>❤️</span>
                              <span>{post.total_likes} likes</span>
                            </span>
                            <span className="flex items-center space-x-1">
                              <span>💬</span>
                              <span>{post.comments?.length || 0} comments</span>
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2 mt-4 lg:mt-0 lg:ml-4">
                      <Link
                        href={`/posts/${post.id}`}
                        className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm font-medium rounded-lg text-gray-700 bg-white hover:bg-gray-50 transition-colors"
                      >
                        👁️ View
                      </Link>
                      <Link
                        href={`/posts/${post.id}`}
                        className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm font-medium rounded-lg text-blue-700 bg-white hover:bg-blue-50 transition-colors"
                      >
                        ✏️ Edit
                      </Link>
                      <button
                        onClick={() => handleDeletePost(post.id)}
                        className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm font-medium rounded-lg text-red-700 bg-white hover:bg-red-50 transition-colors"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">✨</div>
              <h3 className="text-xl font-semibold text-gray-600 mb-2">
                No posts yet
              </h3>
              <p className="text-gray-500 mb-6 max-w-md mx-auto">
                Start sharing your creativity with the campus community! Your first post could inspire others.
              </p>
              <Link
                href="/create-post"
                className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium shadow-sm"
              >
                <span className="mr-2">+</span>
                Create Your First Post
              </Link>
            </div>
          )}
        </div>

        {/* Recent Activity Section */}
        {posts.length > 0 && (
          <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Activity</h2>
            <div className="space-y-3">
              {posts.slice(0, 3).map((post) => (
                <div key={post.id} className="flex items-center space-x-3 p-3 rounded-lg bg-gray-50">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                      <span className="text-indigo-600 text-sm font-semibold">
                        {post.post_type.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-900 truncate">
                      <span className="font-medium">"{post.title}"</span>
                      <span className="text-gray-500"> received {post.total_likes} likes</span>
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(post.updated_at).toLocaleDateString()} at{' '}
                      {new Date(post.updated_at).toLocaleTimeString()}
                    </p>
                  </div>
                  <Link
                    href={`/posts/${post.id}`}
                    className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                  >
                    View →
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <p className="text-gray-600">
              © 2024 Campus Creatives - Your Creative Journey Starts Here
            </p>
            <p className="text-gray-500 text-sm mt-2">
              Made with ❤️ for the creative campus community
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}