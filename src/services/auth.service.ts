import type { AuthenticateUserDto } from '../dtos/auth.dto';
import CustomUnauthorizedError from '../errors/custom-unauthorized-error';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { userRepository } from '../repositories/user.repository';

const generateToken = (userId: string) => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('JWT_SECRET is not defined in environment variables');
  }

  const token = jwt.sign({ userId }, secret, { expiresIn: '24h' });

  return token;
};

export const authService = {
  async authenticateUser(
    username: string,
    password: string,
  ): Promise<AuthenticateUserDto> {
    const user = await userRepository.getByUsername(username);

    if (!user) {
      throw new CustomUnauthorizedError();
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      throw new CustomUnauthorizedError();
    }

    const token = generateToken(user.id);

    return { token };
  },
};
