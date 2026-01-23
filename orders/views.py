from django.shortcuts import render, redirect
from django.http import JsonResponse
from django.contrib import messages
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth import login
from .models import Category, Dish

def home(request):
    categories = Category.objects.all().order_by('order')
    return render(request, 'orders/home.html', {
        'categories': categories,
    })

def cart(request):
    cart = request.session.get('cart', {})
    cart_items = []
    total = 0

    for dish_id_str, item in cart.items():
        try:
            dish = Dish.objects.get(id=int(dish_id_str))
            item_total = dish.price * item['quantity']
            cart_items.append({
                'dish': dish,
                'quantity': item['quantity'],
                'item_total': item_total,
            })
            total += item_total
        except (Dish.DoesNotExist, ValueError):
            continue

    return render(request, 'orders/cart.html', {
        'cart_items': cart_items,
        'total': total,
    })

def add_to_cart(request):
    if request.method == 'POST':
        dish_id = request.POST.get('dish_id')
        quantity = int(request.POST.get('quantity', 1))

        try:
            dish = Dish.objects.get(id=dish_id)
        except Dish.DoesNotExist:
            messages.error(request, 'Plat non trouvé.')
            return redirect('home')

        cart = request.session.get('cart', {})

        dish_id_str = str(dish.id)

        if dish_id_str in cart:
            cart[dish_id_str]['quantity'] += quantity
        else:
            cart[dish_id_str] = {
                'quantity': quantity,
                'price': int(dish.price),
                'name': dish.name
            }

        request.session['cart'] = cart
        request.session.modified = True

        messages.success(request, f'{quantity} × {dish.name} ajouté(s) au panier !')
        return redirect('home')  # Retour au menu avec message

    return redirect('home')

def clear_cart(request):
    if 'cart' in request.session:
        del request.session['cart']
        request.session.modified = True

    messages.success(request, 'Panier vidé avec succès !')
    return redirect('cart')
def register(request):
    if request.user.is_authenticated:
        return redirect('home')

    if request.method == 'POST':
        form = UserCreationForm(request.POST)
        if form.is_valid():
            user = form.save()
            login(request, user)
            messages.success(request, f'Bienvenue {user.username} ! Votre compte a été créé avec succès.')
            return redirect('home')
    else:
        form = UserCreationForm()

    return render(request, 'orders/register.html', {'form': form})