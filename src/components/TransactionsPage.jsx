import React, { useEffect, useState } from 'react'
import dayjs from 'dayjs'
import { supabase } from '../supabaseClient'

const monthFrom = () => dayjs().startOf('month').format('YYYY-MM-DD')
const monthTo   = () => dayjs().endOf('month').format('YYYY-MM-DD')

export default function TransactionsPage() {
  const [start, setStart] = useState(monthFrom())
  const [end, setEnd]     = useState(monthTo())
  const [list, setList]   = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => { refresh() }, []) // первый рендер

  async function refresh() {
    setLoading(true)
    const { data, error } = await supabase
      .from('transactions')
      .select('id, occurred_on, income, expense, note, created_by_email')
      .gte('occurred_on', start)
      .lte('occurred_on', end)
      .order('occurred_on', { ascending: false })
      .order('created_at', { ascending: false })
    setLoading(false)
    if (error) return alert(error.message)
    setList(data ?? [])
  }

  async function delRow(id) {
    if (!confirm('Удалить запись?')) return
    const { error } = await supabase.from('transactions').delete().eq('id', id)
    if (error) return alert(error.message)
    refresh()
  }

  return (
    <>
      <div className="card">
        <div className="row">
          <div className="col">
            <label>С даты</label>
            <input type="date" value={start} onChange={e=>setStart(e.target.value)} />
          </div>
          <div className="col">
            <label>По дату</label>
            <input type="date" value={end} onChange={e=>setEnd(e.target.value)} />
          </div>
          <div className="col" style={{alignSelf:'end'}}>
            <button className="primary" onClick={refresh}>Обновить</button>
          </div>
        </div>
      </div>

      <div className="card" style={{marginTop:12}}>
        <table>
          <thead>
            <tr>
              <th>Дата</th>
              <th>Доход</th>
              <th>Расход</th>
              <th>Комментарий</th>
              <th>Пользователь</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="6">Загрузка…</td></tr>
            ) : list.length ? list.map(r => (
              <tr key={r.id}>
                <td>{r.occurred_on}</td>
                <td>{Number(r.income).toFixed(2)}</td>
                <td>{Number(r.expense).toFixed(2)}</td>
                <td>{r.note || ''}</td>
                <td>{r.created_by_email || '—'}</td>
                <td style={{textAlign:'right'}}>
                  <button className="ghost" onClick={()=>delRow(r.id)}>Удалить</button>
                </td>
              </tr>
            )) : (
              <tr><td colSpan="6" style={{color:'var(--muted)'}}>Нет записей за период</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  )
}
