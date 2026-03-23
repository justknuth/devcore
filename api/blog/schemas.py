from ninja import ModelSchema
from typing import List, Optional
from .models import Article, Author, Tag

class TagSchema(ModelSchema):
    class Meta:
        model = Tag
        fields = ['id', 'name', 'slug']

class AuthorSchema(ModelSchema):
    username: str

    @staticmethod
    def resolve_username(obj):
        return obj.user.username

    class Meta:
        model = Author
        fields = ['id', 'bio', 'website']

class ArticleSchema(ModelSchema):
    author: AuthorSchema
    tags: List[TagSchema]

    class Meta:
        model = Article
        fields = ['id', 'title', 'slug', 'content', 'is_published', 'created_at', 'updated_at']

class ArticleCreateUpdateSchema(ModelSchema):
    tags: List[int] = []  # Accepts a list of Tag IDs

    class Meta:
        model = Article
        fields = ['title', 'slug', 'content', 'is_published']
