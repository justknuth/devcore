from django.db import models
from django.conf import settings

class Repository(models.Model):
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='repositories')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name_plural = "Repositories"
        unique_together = ('name', 'owner')

    def __str__(self):
        return f'{self.owner.username}/{self.name}'

class Script(models.Model):
    repository = models.ForeignKey(Repository, on_delete=models.CASCADE, related_name='scripts')
    file_path = models.CharField(max_length=512)
    commit_hash = models.CharField(max_length=40)
    author = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='uploaded_scripts')
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('repository', 'file_path', 'commit_hash')

    def __str__(self):
        return f'{self.file_path} @ {self.commit_hash[:7]}'
