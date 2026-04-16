import { readJson } from '../helpers/jsonStore.js'
import { USERS_FILE } from '../helpers/paths.js'
import { signToken } from '../helpers/jwt.js'
import { verifyPassword } from '../helpers/password.js'
import { ROLE_TABS } from '../helpers/roles.js'

function publicUser(u) {
  const role = String(u.role ?? '').trim().toLowerCase()
  const tabs = ROLE_TABS[role] ?? []
  return {
    id: u.id,
    username: u.username,
    role: tabs.length ? role : u.role,
    displayName: u.displayName,
    tabs,
  }
}

export async function login(req, res) {
  const { username, password } = req.body ?? {}
  if (!username || !password) {
    return res.status(400).json({ error: 'Вкажіть логін і пароль' })
  }

  const users = await readJson(USERS_FILE, [])
  const user = users.find((u) => u.username === String(username).trim())
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Невірний логін або пароль' })
  }

  const token = signToken({
    sub: user.id,
    username: user.username,
    role: user.role,
  })

  return res.json({ token, user: publicUser(user) })
}

export async function me(req, res) {
  const users = await readJson(USERS_FILE, [])
  const user = users.find((u) => u.id === req.user.sub)
  if (!user) {
    return res.status(404).json({ error: 'Користувача не знайдено' })
  }
  return res.json({ user: publicUser(user) })
}
