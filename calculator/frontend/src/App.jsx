import { useState, useEffect } from 'react'
import { calculate, fetchHistory } from './api'

export default function App() {
  const [a, setA] = useState('')
  const [op, setOp] = useState('+')
  const [b, setB] = useState('')
  const [result, setResult] = useState(null)
  const [history, setHistory] = useState([])

  useEffect(() => { fetchHistory().then(setHistory) }, [])

  async function handleCalculate() {
    const data = await calculate(Number(a), op, Number(b))
    setResult(data.result)
    setHistory(prev => [data, ...prev])
  }

  return (
    <div>
      <input value={a} onChange={e => setA(e.target.value)} type="number" />
      <select value={op} onChange={e => setOp(e.target.value)}>
        <option>+</option>
        <option>-</option>
        <option>*</option>
        <option>/</option>
      </select>
      <input value={b} onChange={e => setB(e.target.value)} type="number" />
      <button onClick={handleCalculate}>Calculate</button>

      {result !== null && <p>Result: {result}</p>}

      <h3>History</h3>
      <ul>
        {history.map(h => (
          <li key={h.id}>{h.operand_a} {h.operator} {h.operand_b} = {h.result}</li>
        ))}
      </ul>
    </div>
  )
}
