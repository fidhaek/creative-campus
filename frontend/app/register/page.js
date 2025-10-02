'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function Register() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    password2: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Frontend validation
    if (formData.password !== formData.password2) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long');
      setLoading(false);
      return;
    }

    if (formData.username.length < 3) {
      setError('Username must be at least 3 characters long');
      setLoading(false);
      return;
    }

    try {
      console.log('Starting registration process...');
      
      // Test if backend is accessible
      try {
        const healthCheck = await fetch('http://localhost:8000/api/health/');
        console.log('Backend health check:', healthCheck.status);
      } catch (healthError) {
        console.error('Backend is not accessible:', healthError);
        throw new Error('Backend server is not running. Please make sure the Django server is started on localhost:8000');
      }

      // Register the user
      const registerResponse = await fetch('http://localhost:8000/api/auth/register/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: formData.username.trim(),
          email: formData.email.trim(),
          password: formData.password,
        }),
      });

      console.log('Registration response status:', registerResponse.status);

      let registerData;
      try {
        registerData = await registerResponse.json();
        console.log('Registration response data:', registerData);
      } catch (parseError) {
        console.error('Failed to parse registration response:', parseError);
        throw new Error('Invalid response from server');
      }

      if (registerResponse.ok) {
        console.log('Registration successful, attempting auto-login...');

        // Auto-login after successful registration
        try {
          const loginResponse = await fetch('http://localhost:8000/api/token/', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              username: formData.username.trim(),
              password: formData.password,
            }),
          });

          const loginData = await loginResponse.json();
          console.log('Login response:', loginResponse.status, loginData);

          if (loginResponse.ok && loginData.access) {
            localStorage.setItem('token', loginData.access);
            console.log('Auto-login successful, redirecting to dashboard...');
            router.push('/dashboard');
          } else {
            throw new Error(loginData.detail || 'Auto-login failed');
          }
          
        } catch (loginError) {
          console.log('Auto-login failed:', loginError);
          // Registration was successful but login failed - redirect to login page
          setError('Registration successful! Please log in with your new account.');
          setTimeout(() => {
            router.push('/login');
          }, 3000);
        }
      } else {
        // Handle registration errors
        const errorMessage = registerData.error || registerData.detail || `Registration failed (Status: ${registerResponse.status})`;
        console.error('Registration failed:', errorMessage);
        throw new Error(errorMessage);
      }
      
    } catch (error) {
      console.error('Registration process error:', error);
      setError(error.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 flex items-center justify-center py-12 px-4">
        <div className="max-w-md w-full space-y-8 bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center">
            <h2 className="mt-6 text-3xl font-bold text-gray-900">Join Campus Creatives</h2>
          </div>
          <div className="flex justify-center">
            <div className="text-lg">Loading...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full space-y-8 bg-white rounded-2xl shadow-xl p-8">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-bold text-gray-900">Join Campus Creatives</h2>
          <p className="mt-2 text-sm text-gray-600">
            Create your account and start sharing your creativity
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className={`p-4 rounded-lg text-sm ${
              error.includes('successful') || error.includes('Backend server is not running')
                ? 'bg-yellow-50 border border-yellow-200 text-yellow-600' 
                : 'bg-red-50 border border-red-200 text-red-600'
            }`}>
              <div className="font-medium">{error}</div>
              {error.includes('successful') && (
                <div className="mt-1 text-sm">Redirecting to login page...</div>
              )}
              {error.includes('Backend server is not running') && (
                <div className="mt-2 text-xs">
                  <p>To start the backend server:</p>
                  <code className="block mt-1 p-2 bg-gray-100 rounded">
                    cd backend<br/>
                    python manage.py runserver
                  </code>
                </div>
              )}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                Username *
              </label>
              <input
                id="username"
                name="username"
                type="text"
                required
                value={formData.username}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Choose a username (min. 3 characters)"
                minLength="3"
                disabled={loading}
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email Address *
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Enter your email"
                disabled={loading}
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Password *
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={formData.password}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Create a password (min. 6 characters)"
                minLength="6"
                disabled={loading}
              />
            </div>

            <div>
              <label htmlFor="password2" className="block text-sm font-medium text-gray-700 mb-1">
                Confirm Password *
              </label>
              <input
                id="password2"
                name="password2"
                type="password"
                required
                value={formData.password2}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="Confirm your password"
                minLength="6"
                disabled={loading}
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Creating account...
                </span>
              ) : (
                'Create your account'
              )}
            </button>
          </div>

          <div className="text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{' '}
              <Link href="/login" className="font-medium text-indigo-600 hover:text-indigo-500">
                Sign in here
              </Link>
            </p>
          </div>
        </form>

        <div className="text-center">
          <p className="text-xs text-gray-500">
            By creating an account, you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>
    </div>
  );
}