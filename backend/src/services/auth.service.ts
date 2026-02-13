import { AppError } from '../middleware/error.middleware'
import { prisma } from '../config/database'
import { hashPassword, comparePassword } from '../utils/bcrypt.util'
import { generateAccessToken, generateRefreshToken, TokenPayload } from '../utils/jwt.util'
import { LoginDTO, RegisterDTO, AuthResponse } from '../types'

export class AuthService {
  async login(credentials: LoginDTO): Promise<AuthResponse> {
    const user = await prisma.user.findUnique({
      where: { email: credentials.email }
    })

    if (!user) {
      throw new AppError('Invalid credentials', 401)
    }

    if (user.deletedAt) {
      throw new AppError('Account has been deactivated', 401)
    }

    const isValidPassword = await comparePassword(credentials.password, user.password)
    if (!isValidPassword) {
      throw new AppError('Invalid credentials', 401)
    }

    const payload: TokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role
    }

    const accessToken = generateAccessToken(payload)
    const refreshToken = generateRefreshToken(payload)

    const { password, ...userWithoutPassword } = user

    return {
      user: userWithoutPassword,
      accessToken,
      refreshToken
    }
  }

  async register(data: RegisterDTO): Promise<AuthResponse> {
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email }
    })

    if (existingUser) {
      throw new AppError('Email already registered', 409)
    }

    const hashedPassword = await hashPassword(data.password)

    const user = await prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        name: data.name,
        role: data.role || 'OPERATIONS'
      }
    })

    const payload: TokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role
    }

    const accessToken = generateAccessToken(payload)
    const refreshToken = generateRefreshToken(payload)

    const { password, ...userWithoutPassword } = user

    return {
      user: userWithoutPassword,
      accessToken,
      refreshToken
    }
  }

  // async refreshToken(refreshToken: string): Promise<{ accessToken: string }> {
  //   // Implementation for token refresh would go here
  //   throw new AppError('Not implemented', 501)
  // }

  async getCurrentUser(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true,
        updatedAt: true
      }
    })

    if (!user) {
      throw new AppError('User not found', 404)
    }

    return user
  }
}

export const authService = new AuthService()