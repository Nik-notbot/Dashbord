import React from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'

export default function Layout({ session }) {
  const navigate = useNavigate()
  const signOut = async () => { await supabase.auth.signOut(); navigate(0) }

  const linkStyle = ({ isActive }) => ({
    padding: '8px 12px',
    borderRadius: 10,
    textDecoration: 'none',
    color: isActive ? '#06101f' : '#e8eef9',
    background: isActive ? 'var(--accent)' : 'transparent',
    border: '1px solid #2b3a59',
    marginRight: 8
  })

  return (
    <div className="container">
      <div className="header" style={{marginBottom:16}}>
        <div style={{display:'flex', gap:8, alignItems:'center'}}>
          <NavLink to="/" style={linkStyle} end>Дашборд</NavLink>
          <NavLink to="/transactions" style={linkStyle}>Транзакции</NavLink>
        </div>
        <div style={{display:'flex', gap:8, alignItems:'center'}}>
          <span className="tag">{session?.user?.email}</span>
          <button className="ghost" onClick={signOut}>Выйти</button>
        </div>
      </div>

      <Outlet />
    </div>
  )
}
