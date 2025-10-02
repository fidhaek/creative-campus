from django.contrib import admin
from .models import Profile, Category, Post, Comment

# Register your models here.

@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    list_display = ['user', 'bio', 'created_at']
    search_fields = ['user__username', 'bio']

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'description']
    search_fields = ['name']

@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    list_display = ['title', 'author', 'post_type', 'created_at', 'total_likes']
    list_filter = ['post_type', 'created_at', 'categories']
    search_fields = ['title', 'content', 'author__username']
    filter_horizontal = ['categories', 'likes']
    
    def total_likes(self, obj):
        return obj.total_likes()
    total_likes.short_description = 'Likes'

@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    list_display = ['post', 'author', 'created_at']
    list_filter = ['created_at']
    search_fields = ['content', 'author__username', 'post__title']
