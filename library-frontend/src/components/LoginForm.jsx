import React from 'react'
import { useState } from 'react'
import { useMutation } from '@apollo/client/react'
import { LOGIN } from '../queries'

const LoginForm = ({ show, setError, setToken }) => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const [ login ] = useMutation(LOGIN, {
    onCompleted: (data) => {
      console.log('Login successful')
      const token = data.login.value
      setToken(token)
      localStorage.setItem('library-user-token', token)
    },
    onError: (error) => {
      console.log('Login failed')
      setError(error.message)
    }
  })

  if (!show) {
    return null
  }

  const submit = (event) => {
    event.preventDefault()

    login({variables: { username, password }})
  }

  return (
    <div>
      <form onSubmit={submit}>
        <label>
          username
          <input 
            value={username}
            onChange={({ target }) => setUsername(target.value)}
          />
        </label>
        <label>
          password
          <input 
            value={password}
            onChange={({ target }) => setPassword(target.value)}/>
          <button type='submit'>login</button>
        </label>
      </form>
    </div>
  )
}

export default LoginForm
