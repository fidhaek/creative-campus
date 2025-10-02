from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'users', views.UserViewSet)
router.register(r'profiles', views.ProfileViewSet)
router.register(r'categories', views.CategoryViewSet)
router.register(r'posts', views.PostViewSet)
router.register(r'comments', views.CommentViewSet)

urlpatterns = [
    path('', include(router.urls)),
    
    # Custom endpoints
    path('auth/register/', views.register_user, name='register'),
    path('auth/me/', views.current_user, name='current_user'),
    
    # User-specific endpoints
    path('users/me/', views.UserViewSet.as_view({'get': 'me'}), name='user-me'),
    path('profiles/my_profile/', views.ProfileViewSet.as_view({'get': 'my_profile', 'put': 'my_profile'}), name='my-profile'),
    path('posts/my_posts/', views.PostViewSet.as_view({'get': 'my_posts'}), name='my-posts'),
    
    # Utility endpoints
    path('health/', views.health_check, name='health-check'),
    path('stats/', views.public_stats, name='public-stats'),
]