from rest_framework.views import APIView
from rest_framework.response import Response
from .models import Calculation
from .serializers import CalculationSerializer

# Create your views here.

class CalculateView(APIView):
    def post(self, request):
        a = request.data['operand_a']
        op = request.data['operator']
        b = request.data['operand_b']

        if op == '+':
            result = a + b
        elif op == '-':
            result = a - b
        elif op == '*':
            result = a * b
        elif op == '/':
            result = a / b

        calc = Calculation.objects.create(operand_a = a, operand_b = b, result = result, operator = op)
        return Response(CalculationSerializer(calc).data, status=201)
    

class HistoryView(APIView):
    def get(self, request):
        calcs = Calculation.objects.all()
        return Response(CalculationSerializer(calcs, many=True).data)