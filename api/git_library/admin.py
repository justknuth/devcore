from django.contrib import admin
from .models import Repository, Script

@admin.register(Repository)
class RepositoryAdmin(admin.ModelAdmin):
    list_display = ('name', 'owner', 'created_at')
    search_fields = ('name', 'owner__username')

@admin.register(Script)
class ScriptAdmin(admin.ModelAdmin):
    list_display = ('file_path', 'repository', 'commit_hash', 'author', 'uploaded_at')
    search_fields = ('file_path', 'commit_hash')
    list_filter = ('repository',)
