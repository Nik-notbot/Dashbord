import React, { useEffect, useState } from 'react'
import { supabase } from '../supabaseClient'

export default function Auth() {
  const [mode, setMode] = useState('login') // 'login' | 'reset' | 'update'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  // если пришли по ссылке восстановления пароля
  useEffect(() => {
    const h = window.location.hash || ''
    if (h.includes('type=recovery')) setMode('update')
  }, [])

  const signInPwd = async (e) => {
    e.preventDefault()
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setLoading(false)
    if (error) alert(error.message)
  }

  const sendReset = async (e) => {
    e.preventDefault()
    setLoading(true)
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin
    })
    setLoading(false)
    if (error) alert(error.message)
    else {
      alert('Письмо для восстановления отправлено.')
      setMode('login')
    }
  }

  const updatePassword = async (e) => {
    e.preventDefault()
    if (!password) return alert('Введите новый пароль')
    setLoading(true)
    const { error } = await supabase.auth.updateUser({ password })
    setLoading(false)
    if (error) alert(error.message)
    else {
      alert('Пароль обновлён. Войдите заново.')
      setPassword('')
      setMode('login')
    }
  }

  return (
    <div className="container" style={{minHeight:'100vh', display:'grid', placeItems:'center'}}>
      <div className="card" style={{maxWidth:420, width:'100%'}}>
        <div style={{display:'flex', gap:8, marginBottom:12}}>
          <button className={mode==='login' ? 'primary' : ''} onClick={()=>setMode('login')}>Вход</button>
          <button className={mode==='reset' ? 'primary' : ''} onClick={()=>setMode('reset')}>Забыли пароль</button>
        </div>

        {mode === 'login' && (
          <>
            <h1>Вход</h1>
            <form onSubmit={signInPwd}>
              <label>Email</label>
              <input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="user@company.com" />
              <label>Пароль</label>
              <input required type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="••••••••" />
              <div style={{height:12}}/>
              <button className="primary" disabled={loading}>{loading ? 'Входим…' : 'Войти'}</button>
            </form>
          </>
        )}

        {mode === 'reset' && (
          <>
            <h1>Восстановление пароля</h1>
            <form onSubmit={sendReset}>
              <label>Email</label>
              <input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="user@company.com" />
              <div style={{height:12}}/>
              <button className="primary" disabled={loading}>{loading ? 'Отправляем…' : 'Отправить письмо'}</button>
            </form>
          </>
        )}

        {mode === 'update' && (
          <>
            <h1>Смена пароля</h1>
            <form onSubmit={updatePassword}>
              <label>Новый пароль</label>
              <input required type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Новый пароль" />
              <div style={{height:12}}/>
              <button className="primary" disabled={loading}>{loading ? 'Сохраняем…' : 'Обновить пароль'}</button>
            </form>
          </>
        )}
      </div>
    </div>
  )
}
