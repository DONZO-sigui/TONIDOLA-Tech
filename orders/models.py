from django.db import models

class Category(models.Model):
    name = models.CharField(max_length=100)
    order = models.IntegerField(default=0)  # Pour contrôler l'ordre d'affichage

    class Meta:
        ordering = ['order']
    
    def __str__(self):
        return self.name

class Dish(models.Model):
    name = models.CharField(max_length=200)
    price = models.DecimalField(max_digits=8, decimal_places=0)  # en GNF
    category = models.ForeignKey(Category, on_delete=models.CASCADE)
    image = models.ImageField(upload_to='dishes/', blank=True, null=True)
    is_popular = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.name} - {self.price} GNF"