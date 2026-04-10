const BASE = 'http://localhost:8000/api'

export async function calculate(operand_a, operator, operand_b) {
  const res = await fetch(`${BASE}/calculate/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ operand_a, operator, operand_b })
  })
  return res.json()
}

export async function fetchHistory() {
  const res = await fetch(`${BASE}/history/`)
  return res.json()
}
