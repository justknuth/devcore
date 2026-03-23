from django.contrib import admin
from .models import Author, Tag, Article

@admin.register(Author)
class AuthorAdmin(admin.ModelAdmin):
    list_display = ('user', 'website')
    search_fields = ('user__username', 'bio')

@admin.register(Tag)
class TagAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug')
    prepopulated_fields = {'slug': ('name',)}

@admin.register(Article)
class ArticleAdmin(admin.ModelAdmin):
    list_display = ('title', 'author', 'is_published', 'created_at')
    list_filter = ('is_published', 'tags')
    search_fields = ('title', 'content')
    prepopulated_fields = {'slug': ('title',)}
