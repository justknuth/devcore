from ninja import Schema, ModelSchema
from typing import List
from .models import Post, Comment

class UserSchema(Schema):
    id: int
    username: str

class CommentSchema(ModelSchema):
    author: UserSchema
    replies: List['CommentSchema'] = []

    class Meta:
        model = Comment
        fields = ['id', 'content', 'created_at']

# Resolve forward references for recursive comment replies
CommentSchema.model_rebuild()

class PostSchema(ModelSchema):
    author: UserSchema
    upvotes_count: int

    class Meta:
        model = Post
        fields = ['id', 'title', 'content', 'created_at']

class PostDetailSchema(PostSchema):
    comments: List[CommentSchema] = []

    @staticmethod
    def resolve_comments(obj):
        # Only fetch top-level comments; replies are handled recursively by the ORM/Schema
        return obj.comments.filter(parent__isnull=True)
