import { Injectable, UnauthorizedException, Inject } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import Redis from 'ioredis';
import { User, UserRole } from '../entities/user.entity';
import { REDIS_CLIENT } from '../redis/redis.constants';

const MOCK_OTP = '123456';
const OTP_TTL_SECONDS = 300;

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @Inject(REDIS_CLIENT)
    private redis: Redis,
    private jwtService: JwtService,
  ) {}

  async sendOtp(phone: string): Promise<{ message: string }> {
    const key = `otp:${phone}`;
    await this.redis.set(key, MOCK_OTP, 'EX', OTP_TTL_SECONDS);
    console.log(`MOCK SMS SENT TO ${phone}: ${MOCK_OTP}`);
    return { message: 'OTP sent successfully' };
  }

  async verifyOtp(
    phone: string,
    otp: string,
  ): Promise<{ token: string; user: Partial<User> }> {
    const key = `otp:${phone}`;
    const storedOtp = await this.redis.get(key);

    if (!storedOtp || storedOtp !== otp) {
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    await this.redis.del(key);

    let user = await this.userRepository.findOne({ where: { phone } });
    if (!user) {
      user = this.userRepository.create({ phone, role: UserRole.GUEST });
      user = await this.userRepository.save(user);
    }

    const payload = { sub: user.id, role: user.role };
    const token = this.jwtService.sign(payload);

    return {
      token,
      user: { id: user.id, phone: user.phone, role: user.role, name: user.name },
    };
  }
}
