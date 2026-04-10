from django.db import models

class Calculation(models.Model):
    OPERATOR_CHOICES = [
        ('+', 'Add'),
        ('-', 'Subtract'),
        ('*', 'Multiply'),
        ('/', 'Divide')
    ]

    operand_a = models.FloatField()
    operator = models.CharField(max_length=1, choices=OPERATOR_CHOICES)
    operand_b = models.FloatField()
    result = models.FloatField(null=True, blank=True)
    
    class Meta:
        ordering = ['-id']

    def __str__(self):
        return_str = str(self.result) if self.result is not None else self.error
        return f"{self.operand_a} {self.operator} {self.operand_b} = {self.str}"