from django.contrib import admin
from django.urls import path
from ninja import NinjaAPI
from community.api import router as community_router
from blog.api import router as blog_router

# Initialize Django Ninja API
api = NinjaAPI(
    title="DevCore API", 
    version="1.0.0",
    description="Modern API layer for the DevCore portal optimized for TypeScript frontends."
)

# Register routers
api.add_router("/community/", community_router)
api.add_router("/blog/", blog_router)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', api.urls),
]
