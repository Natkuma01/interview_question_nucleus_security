from django.urls import path
from .views import CalculateView, HistoryView


urlpatterns = [
    
    path('calculate/', CalculateView.as_view()),
    path('history/', HistoryView.as_view()),
]
