import { NextRequest, NextResponse } from 'next/server';
import { initializeDb } from '@/lib/db/init';
import { createUser, getUserByEmail, getUserByUsername, verifyPassword, updateUserPassword } from '@/lib/db/users';
import { generateToken } from '@/lib/auth';

// Initialize database on first request
initializeDb();

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;

    if (action === 'register') {
      const { email, password, name } = body;
      if (!email || !password || !name) {
        return NextResponse.json(
          { error: 'Missing required fields' },
          { status: 400 }
        );
      }

      const result = await createUser(email, password, name, 'user');

      if (!result.success) {
        return NextResponse.json(
          { error: result.error },
          { status: 400 }
        );
      }

      return NextResponse.json({
        success: true,
        message: 'User registered successfully',
        userId: result.userId
      });
    }

    if (action === 'updatePassword') {
      const { userId, password } = body;
      if (!userId || !password) {
        return NextResponse.json(
          { error: 'User ID and password are required' },
          { status: 400 }
        );
      }

      const result = await updateUserPassword(userId, password);

      if (!result.success) {
        return NextResponse.json(
          { error: result.error },
          { status: 400 }
        );
      }

      return NextResponse.json({
        success: true,
        message: 'Password updated successfully'
      });
    }

    if (action === 'login') {
      const { email, username, password } = body;
      
      if ((!email && !username) || !password) {
        return NextResponse.json(
          { error: 'Usuario/email y contraseña requeridos' },
          { status: 400 }
        );
      }

      let user;
      if (username) {
        user = await getUserByUsername(username);
      } else {
        user = await getUserByEmail(email);
      }

      if (!user) {
        return NextResponse.json(
          { error: 'Usuario o contraseña incorrectos' },
          { status: 401 }
        );
      }

      const isPasswordValid = await verifyPassword(password, user.password);

      if (!isPasswordValid) {
        return NextResponse.json(
          { error: 'Usuario o contraseña incorrectos' },
          { status: 401 }
        );
      }

      const token = generateToken({
        userId: user.id,
        email: user.email,
        role: user.role
      });

      const response = NextResponse.json({
        success: true,
        message: 'Login successful',
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role
        }
      });

      response.cookies.set('auth_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7 // 7 days
      });

      return response;
    }

    return NextResponse.json(
      { error: 'Invalid action' },
      { status: 400 }
    );
  } catch (error: any) {
    console.error('Auth error:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
