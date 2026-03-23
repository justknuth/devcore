from ninja import Router
from django.shortcuts import get_object_or_404
from .models import Article, Author
from .schemas import ArticleSchema, ArticleCreateUpdateSchema
from portal.auth import JWTAuth

router = Router(auth=JWTAuth())

@router.get("/articles", response=list[ArticleSchema])
def list_articles(request):
    """List all published articles."""
    return Article.objects.filter(is_published=True).select_related('author__user').prefetch_related('tags')

@router.get("/articles/{article_id}", response=ArticleSchema)
def get_article(request, article_id: int):
    """Get a single article by ID."""
    return get_object_or_404(Article, id=article_id)

@router.post("/articles", response=ArticleSchema)
def create_article(request, payload: ArticleCreateUpdateSchema):
    """Create a new article."""
    author = get_object_or_404(Author, user=request.auth)
    data = payload.dict(exclude={'tags'})
    
    article = Article.objects.create(author=author, **data)
    if payload.tags:
        article.tags.set(payload.tags)
        
    return article

@router.put("/articles/{article_id}", response=ArticleSchema)
def update_article(request, article_id: int, payload: ArticleCreateUpdateSchema):
    """Update an existing article (must be the author)."""
    article = get_object_or_404(Article, id=article_id, author__user=request.auth)
    
    for attr, value in payload.dict(exclude={'tags'}).items():
        setattr(article, attr, value)
    article.save()
    
    if payload.tags is not None:
        article.tags.set(payload.tags)
        
    return article

@router.delete("/articles/{article_id}")
def delete_article(request, article_id: int):
    """Delete an article (must be the author)."""
    article = get_object_or_404(Article, id=article_id, author__user=request.auth)
    article.delete()
    return {"success": True, "message": "Article deleted successfully"}
