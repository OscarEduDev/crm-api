import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';

import bcrypt from 'bcryptjs';
import { QueryFailedError, Repository } from 'typeorm';

import { CreateUserDto } from './dto/create-user.dto';
import { User } from './entities/user.entity';
import { LoginResponse } from './interfaces/login-response.interface';
import { LoginUserDto } from './dto/login-user.dto';
import { RegisterUserDto } from './dto/register-user.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async register(registerUserDto: RegisterUserDto): Promise<LoginResponse> {
    const user = await this.create(registerUserDto);
    const payload = { id: user.id };
    return {
      user,
      token: this.jwtService.sign(payload),
    };
  }

  async create(createUserDto: CreateUserDto): Promise<User> {
    try {
      const { password, ...userData } = createUserDto;
      const hashedPassword = bcrypt.hashSync(password, 10);

      const createdUser = this.userRepository.create({
        ...userData,
        password: hashedPassword,
      });

      const savedUser = await this.userRepository.save(createdUser);
      const { password: _, ...user } = savedUser;

      return user;
    } catch (error) {
      if (error instanceof QueryFailedError) {
        if ((error as any).code === '23505') {
          throw new BadRequestException(`${createUserDto.email} already exists`);
        }
      }
      throw new InternalServerErrorException('Something bad');
    }
  }

  async login(loginUserDto: LoginUserDto): Promise<LoginResponse> {
    const user = await this.userRepository.findOneBy({ email: loginUserDto.email });
    if (!user)
      throw new BadRequestException('Credenciales incorrectas / email');

    const isMatch = bcrypt.compareSync(loginUserDto.password, user.password!);
    if (!isMatch)
      throw new BadRequestException('Credenciales incorrectas / password');

    const { password, ...userData } = user;

    const payload = { id: userData.id };

    return {
      user: userData,
      token: this.jwtService.sign(payload),
    };
  }

  async findUserById(id: number) {
    const user = await this.userRepository.findOne({ where: { id } });
    // const { password, ...rest } = user;
    delete user?.password;
    return user;
  }

  async findByEmail(email: string) {
    return this.userRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.email = :email',  { email })
      .getOne()
  }
}
