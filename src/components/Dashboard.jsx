import React, { useEffect, useMemo, useState } from 'react'
import { supabase } from '../supabaseClient'
import dayjs from 'dayjs'
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
  Tooltip, Legend, CartesianGrid
} from 'recharts'

const monthFrom = () => dayjs().startOf('month').format('YYYY-MM-DD')
const monthTo   = () => dayjs().endOf('month').format('YYYY-MM-DD')
const today     = () => dayjs().format('YYYY-MM-DD')
const money     = (n) => Number(n || 0).toLocaleString('ru-RU')

export default function Dashboard() {
  // период
  const [start, setStart] = useState(monthFrom())
  const [end, setEnd]     = useState(monthTo())
  // список для итогов/графика
  const [list, setList]   = useState([])
  const [loading, setLoading] = useState(false)

  // форма добавления
  const [occurredOn, setOccurredOn] = useState(today())
  const [income, setIncome]   = useState('')
  const [expense, setExpense] = useState('')
  const [note, setNote]       = useState('')

  const [chartMode, setChartMode] = useState('day') // 'day' | 'month'

  useEffect(() => { refresh() }, [])

  async function refresh() {
    setLoading(true)
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .gte('occurred_on', start)
      .lte('occurred_on', end)
      .order('occurred_on', { ascending: false })
      .order('created_at', { ascending: false })
    setLoading(false)
    if (error) return alert(error.message)
    setList(data ?? [])
  }

  async function addRow(e) {
    e.preventDefault()
    const payload = {
      occurred_on: occurredOn,
      income: Number(income || 0),
      expense: Number(expense || 0),
      note: note || null
    }
    if (payload.income <= 0 && payload.expense <= 0) {
      return alert('Заполните доход или расход (> 0)')
    }
    const { error } = await supabase.from('transactions').insert(payload)
    if (error) return alert(error.message)
    setIncome(''); setExpense(''); setNote('')
    refresh()
  }

  const totals = useMemo(() => {
    let inc = 0, exp = 0
    for (const r of list) { inc += Number(r.income); exp += Number(r.expense) }
    return { inc, exp, net: inc - exp }
  }, [list])

  const chartData = useMemo(() => {
    const map = new Map()
    for (const r of list) {
      const key = chartMode === 'day'
        ? r.occurred_on
        : dayjs(r.occurred_on).format('YYYY-MM')
      const row = map.get(key) || { period: key, income: 0, expense: 0 }
      row.income  += Number(r.income || 0)
      row.expense += Number(r.expense || 0)
      map.set(key, row)
    }
    return Array.from(map.values()).sort((a,b)=>a.period.localeCompare(b.period))
  }, [list, chartMode])

  const exportCsv = () => {
    const header = ['date','income','expense','note']
    const rows = list.slice().reverse().map(r => [
      r.occurred_on, Number(r.income).toFixed(2), Number(r.expense).toFixed(2),
      (r.note || '').replaceAll('"','""')
    ])
    const csv = [header.join(','), ...rows.map(r => r.map(x=>`"${x}"`).join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url
    a.download = `report_${start}_${end}.csv`; a.click()
    URL.revokeObjectURL(url)
  }

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload || !payload.length) return null
    const inc = payload.find(p => p.dataKey === 'income')?.value || 0
    const exp = payload.find(p => p.dataKey === 'expense')?.value || 0
    return (
      <div className="chart-tooltip">
        <div className="chart-tooltip__label">{label}</div>
        <div className="chart-tooltip__row"><span className="pill pill--inc">Доход</span><b>{money(inc)}</b></div>
        <div className="chart-tooltip__row"><span className="pill pill--exp">Расход</span><b>{money(exp)}</b></div>
        <div className="chart-tooltip__row chart-tooltip__row--net">
          <span className="pill">Итог</span>
          <b style={{color: inc-exp >= 0 ? 'var(--success)' : 'var(--danger)'}}>{money(inc-exp)}</b>
        </div>
      </div>
    )
  }

  return (
    <>
      <h1>Доходы/Расходы · MVP</h1>

      {/* Фильтры */}
      <div className="card" style={{marginTop:12}}>
        <div className="row">
          <div className="col">
            <label>С даты</label>
            <input type="date" value={start} onChange={e=>setStart(e.target.value)} />
          </div>
          <div className="col">
            <label>По дату</label>
            <input type="date" value={end} onChange={e=>setEnd(e.target.value)} />
          </div>
          <div className="col" style={{alignSelf:'end', display:'flex', gap:8}}>
            <button className="primary" onClick={refresh}>Обновить</button>
            <button onClick={exportCsv}>Скачать CSV</button>
          </div>
        </div>
      </div>

      {/* Форма */}
      <div className="card" style={{marginTop:12}}>
        <div className="row">
          <div className="col">
            <label>Дата</label>
            <input type="date" value={occurredOn} onChange={e=>setOccurredOn(e.target.value)} />
          </div>
          <div className="col">
            <label>Доход</label>
            <input type="number" step="0.01" min="0" value={income} onChange={e=>setIncome(e.target.value)} placeholder="0.00" />
          </div>
          <div className="col">
            <label>Расход</label>
            <input type="number" step="0.01" min="0" value={expense} onChange={e=>setExpense(e.target.value)} placeholder="0.00" />
          </div>
          <div className="col">
            <label>Комментарий</label>
            <input value={note} onChange={e=>setNote(e.target.value)} placeholder="необязательно" />
          </div>
          <div className="col" style={{alignSelf:'end'}}>
            <button className="primary" onClick={addRow}>Добавить</button>
          </div>
        </div>
      </div>

      {/* Итоги */}
      <div className="card" style={{marginTop:12}}>
        <div className="row">
          <div className="col"><b>Доходы:</b> {totals.inc.toFixed(2)}</div>
          <div className="col"><b>Расходы:</b> {totals.exp.toFixed(2)}</div>
          <div className="col"><b>Итог:</b> <span style={{color: totals.net>=0 ? 'var(--success)' : 'var(--danger)'}}>{totals.net.toFixed(2)}</span></div>
        </div>
      </div>

      {/* График */}
      <div className="card" style={{marginTop:12}}>
        <div className="row">
          <div className="col" style={{maxWidth:260}}>
            <label>Группировка графика</label>
            <select value={chartMode} onChange={e=>setChartMode(e.target.value)}>
              <option value="day">По дням</option>
              <option value="month">По месяцам</option>
            </select>
          </div>
        </div>

        <div style={{height:360, marginTop:12}}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barGap={0} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" stroke="#223250" />
              <XAxis dataKey="period" />
              <YAxis />
              <Tooltip
                content={<CustomTooltip />}
                cursor={{ fill: 'rgba(110,168,254,0.12)' }}
                wrapperStyle={{ outline: 'none' }}
              />
              <Legend />
              <Bar dataKey="income"  name="Доход"  fill="#51cf66" stackId="stack"
                   radius={[4,4,0,0]} activeBar={{ stroke:'#6ea8fe', strokeWidth:2, fillOpacity:.9 }}/>
              <Bar dataKey="expense" name="Расход" fill="#ff6b6b" stackId="stack"
                   radius={[4,4,0,0]} activeBar={{ stroke:'#6ea8fe', strokeWidth:2, fillOpacity:.9 }}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </>
  )
}





