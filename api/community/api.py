from ninja import Router
from ninja.pagination import paginate
from django.shortcuts import get_object_or_404
from django.db.models import Count
from django.contrib.contenttypes.models import ContentType
from .models import Post, Comment, Upvote
from .schemas import PostSchema, PostDetailSchema
from portal.auth import JWTAuth

router = Router(auth=JWTAuth())

@router.get("/feed", response=list[PostSchema])
@paginate
def get_feed(request):
    """Fetch a paginated community feed annotated with total upvotes."""
    return Post.objects.annotate(upvotes_count=Count('upvotes')).order_by('-created_at')

@router.get("/posts/{post_id}", response=PostDetailSchema)
def get_post(request, post_id: int):
    """Fetch a single post with its entire nested comment tree."""
    post = get_object_or_404(Post.objects.annotate(upvotes_count=Count('upvotes')), id=post_id)
    return post

@router.post("/posts/{post_id}/vote")
def vote_post(request, post_id: int):
    """Toggle an upvote on a post."""
    post = get_object_or_404(Post, id=post_id)
    content_type = ContentType.objects.get_for_model(Post)
    
    upvote, created = Upvote.objects.get_or_create(
        user=request.auth,
        content_type=content_type,
        object_id=post.id
    )
    
    if not created:
        upvote.delete()
        return {"message": "Upvote removed"}
    return {"message": "Upvote added"}

@router.post("/comments/{comment_id}/vote")
def vote_comment(request, comment_id: int):
    """Toggle an upvote on a comment."""
    comment = get_object_or_404(Comment, id=comment_id)
    content_type = ContentType.objects.get_for_model(Comment)
    
    upvote, created = Upvote.objects.get_or_create(
        user=request.auth,
        content_type=content_type,
        object_id=comment.id
    )
    
    if not created:
        upvote.delete()
        return {"message": "Upvote removed"}
    return {"message": "Upvote added"}
